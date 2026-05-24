"use client";
// ============================================================
// Composant — Formulaire d'inscription
// ============================================================
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Shield, User, Mail, Phone, Lock, Building2 } from "lucide-react";
import { registerWithEmail } from "@/lib/firebase/auth";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const registerSchema = z.object({
  firstName: z.string().min(2, "Prénom requis"),
  lastName: z.string().min(2, "Nom requis"),
  email: z.string().email("Email invalide"),
  phone: z
    .string()
    .regex(/^\+237[0-9]{9}$/, "Format requis : +237XXXXXXXXX"),
  password: z.string().min(8, "8 caractères minimum"),
  isONG: z.boolean().default(false),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const isONG = watch("isONG");

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    const role: UserRole = data.isONG ? "ong" : "citoyen";
    const displayName = `${data.firstName} ${data.lastName}`;

    const { error } = await registerWithEmail(
      data.email,
      data.password,
      displayName,
      data.phone,
      role
    );

    if (error) {
      setServerError(
        error.message.includes("email-already-in-use")
          ? "Cet email est déjà utilisé"
          : "Erreur lors de l'inscription. Réessayez."
      );
      return;
    }

    router.push(data.isONG ? "/dashboard" : "/map");
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Logo */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "#0D2B6B" }}>
          <Shield className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#0D2B6B" }}>CommunityShield</h1>
          <p className="text-sm text-gray-500">Protéger ensemble</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Créer un compte</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {/* Prénom + Nom */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1.5">Prénom</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="firstName"
                  {...register("firstName")}
                  className={cn(
                    "w-full pl-9 pr-3 py-3 rounded-xl border text-sm outline-none transition-colors",
                    "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                    errors.firstName ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                  )}
                  placeholder="Jean"
                />
              </div>
              {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName.message}</p>}
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
              <input
                id="lastName"
                {...register("lastName")}
                className={cn(
                  "w-full px-3 py-3 rounded-xl border text-sm outline-none transition-colors",
                  "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                  errors.lastName ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                )}
                placeholder="Dupont"
              />
              {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName.message}</p>}
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                className={cn(
                  "w-full pl-10 pr-4 py-3 rounded-xl border text-sm outline-none transition-colors",
                  "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                  errors.email ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                )}
                placeholder="votre@email.com"
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          {/* Téléphone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="phone"
                type="tel"
                {...register("phone")}
                className={cn(
                  "w-full pl-10 pr-4 py-3 rounded-xl border text-sm outline-none transition-colors",
                  "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                  errors.phone ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                )}
                placeholder="+237 6XX XXX XXX"
              />
            </div>
            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
          </div>

          {/* Mot de passe */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("password")}
                className={cn(
                  "w-full pl-10 pr-10 py-3 rounded-xl border text-sm outline-none transition-colors",
                  "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                  errors.password ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                )}
                placeholder="8 caractères minimum"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label={showPassword ? "Masquer" : "Afficher"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          {/* Option ONG */}
          <label className={cn(
            "flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors",
            isONG ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
          )}>
            <input type="checkbox" {...register("isONG")} className="mt-0.5 w-4 h-4 rounded" />
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Compte ONG / Autorité</span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Accès au tableau de bord de supervision</p>
            </div>
          </label>

          {/* Erreur serveur */}
          {serverError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
              {serverError}
            </div>
          )}

          {/* Bouton inscription */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              "w-full py-3 rounded-xl font-semibold text-white text-sm transition-all cursor-pointer",
              isSubmitting ? "opacity-60 cursor-not-allowed" : "hover:opacity-90 active:scale-[0.98]"
            )}
            style={{ background: "#0D2B6B" }}
          >
            {isSubmitting ? "Création du compte..." : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Déjà un compte ?{" "}
          <Link href="/login" className="font-semibold hover:underline cursor-pointer" style={{ color: "#0D2B6B" }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
