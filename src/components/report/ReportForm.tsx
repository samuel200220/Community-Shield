"use client";
// ============================================================
// Composant — Formulaire de signalement multi-étapes
// ============================================================
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Send, Eye, EyeOff } from "lucide-react";
import { IncidentTypeSelect } from "./IncidentTypeSelect";
import { PhotoUpload } from "./PhotoUpload";
import { createReport } from "@/lib/firebase/firestore";
import { useAuthStore } from "@/stores/authStore";
import { useMapStore } from "@/stores/mapStore";
import { useGeolocation } from "@/hooks/useGeolocation";
import { generateId } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { IncidentType, Report } from "@/types";

// Import dynamique de la mini-carte pour la localisation
const MiniMap = dynamic(() => import("./MiniMap"), { ssr: false });

const reportSchema = z.object({
  type: z.enum([
    "danger_immediat",
    "zone_dangereuse",
    "enfant_disparu",
    "harcelement_agression",
    "trafic_suspect",
  ] as const),
  description: z.string().min(10, "Description trop courte").max(280, "280 caractères maximum"),
  anonymous: z.boolean().default(false),
  photoURL: z.string().nullable().default(null),
  lat: z.number(),
  lng: z.number(),
});

type ReportFormData = z.infer<typeof reportSchema>;

const STEPS = ["Type", "Description", "Localisation", "Photo"];

export function ReportForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const { user } = useAuthStore();
  const { addOptimisticReport, removeOptimisticReport } = useMapStore();
  const { position } = useGeolocation();

  const {
    handleSubmit,
    watch,
    setValue,
    register,
    formState: { errors, isSubmitting },
  } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      anonymous: false,
      photoURL: null,
      lat: position?.lat ?? 4.0511,
      lng: position?.lng ?? 9.7679,
    },
  });

  const selectedType = watch("type");
  const description = watch("description") ?? "";
  const anonymous = watch("anonymous");

  const canNext = () => {
    if (step === 0) return !!selectedType;
    if (step === 1) return description.length >= 10;
    return true;
  };

  const onSubmit = async (data: ReportFormData) => {
    const optimisticId = `optimistic-${generateId()}`;

    // Mise à jour optimiste
    const optimisticReport: Report = {
      id: optimisticId,
      type: data.type,
      description: data.description,
      location: { lat: data.lat, lng: data.lng },
      photoURL: data.photoURL,
      isSOS: false,
      authorUid: anonymous ? null : (user?.uid ?? null),
      anonymous: data.anonymous,
      status: "actif",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    addOptimisticReport(optimisticReport);

    try {
      const { id, error } = await createReport({
        type: data.type,
        description: data.description,
        location: { lat: data.lat, lng: data.lng },
        photoURL: data.photoURL,
        isSOS: false,
        authorUid: anonymous ? null : (user?.uid ?? null),
        anonymous: data.anonymous,
        status: "actif",
      });

      removeOptimisticReport(optimisticId);

      if (error) throw error;

      toast.success("Signalement envoyé !", {
        description: "Votre signalement est visible sur la carte.",
        action: { label: "Voir", onClick: () => router.push(`/map`) },
      });

      router.push("/map");
    } catch {
      removeOptimisticReport(optimisticId);
      toast.error("Erreur lors de l'envoi du signalement");
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Indicateur d'étapes */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all",
              i < step ? "text-white" : i === step ? "text-white" : "bg-gray-100 text-gray-400"
            )}
            style={i <= step ? { background: "#0D2B6B" } : {}}
            >
              {i < step ? "✓" : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn("flex-1 h-0.5 transition-all", i < step ? "" : "bg-gray-200")}
                style={i < step ? { background: "#0D2B6B" } : {}}
              />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Étape 1 : Type */}
        {step === 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quel type d&apos;incident ?</h2>
            <IncidentTypeSelect
              value={selectedType ?? null}
              onChange={(t) => setValue("type", t)}
            />
            {errors.type && <p className="mt-2 text-sm text-red-500">{errors.type.message}</p>}
          </div>
        )}

        {/* Étape 2 : Description */}
        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Décrivez l&apos;incident</h2>
            <div className="relative">
              <textarea
                {...register("description")}
                rows={5}
                maxLength={280}
                className={cn(
                  "w-full p-4 rounded-2xl border-2 text-sm resize-none outline-none transition-colors",
                  "focus:border-blue-500",
                  errors.description ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                )}
                placeholder="Décrivez ce que vous avez observé (lieu précis, personnes impliquées, heure...)&#10;&#10;Soyez précis pour aider les secours."
              />
              <span className={cn(
                "absolute bottom-3 right-3 text-xs",
                description.length > 250 ? "text-orange-500" : "text-gray-400"
              )}>
                {description.length}/280
              </span>
            </div>
            {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}

            {/* Toggle anonyme */}
            <button
              type="button"
              onClick={() => setValue("anonymous", !anonymous)}
              className={cn(
                "mt-4 w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer",
                anonymous ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
              )}
            >
              {anonymous ? <EyeOff className="w-5 h-5 text-blue-600" /> : <Eye className="w-5 h-5 text-gray-400" />}
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">
                  {anonymous ? "Signalement anonyme activé" : "Signalement anonyme"}
                </p>
                <p className="text-xs text-gray-500">
                  {anonymous
                    ? "Votre identité ne sera pas visible"
                    : "Votre nom sera visible des modérateurs uniquement"}
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Étape 3 : Localisation */}
        {step === 2 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Où s&apos;est passé l&apos;incident ?</h2>
            <div className="h-64 rounded-2xl overflow-hidden border-2 border-gray-200">
              <MiniMap
                lat={watch("lat")}
                lng={watch("lng")}
                onPositionChange={(lat, lng) => {
                  setValue("lat", lat);
                  setValue("lng", lng);
                }}
              />
            </div>
            <p className="mt-2 text-xs text-gray-500 text-center">
              Déplacez le marqueur pour ajuster la position
            </p>
          </div>
        )}

        {/* Étape 4 : Photo */}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Ajouter une photo (optionnel)</h2>
            <PhotoUpload
              value={watch("photoURL")}
              onChange={(url) => setValue("photoURL", url)}
            />
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl border-2 border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Retour
            </button>
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              disabled={!canNext()}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold text-white transition-all cursor-pointer",
                !canNext() ? "opacity-40 cursor-not-allowed" : "hover:opacity-90"
              )}
              style={{ background: "#0D2B6B" }}
            >
              Suivant
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold text-white transition-all cursor-pointer",
                isSubmitting ? "opacity-60 cursor-not-allowed" : "hover:opacity-90"
              )}
              style={{ background: "#27AE60" }}
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? "Envoi..." : "Envoyer le signalement"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
