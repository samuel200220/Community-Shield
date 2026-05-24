"use client";
// ============================================================
// Composant — Formulaire de connexion
// ============================================================
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Shield, Phone, Mail, Lock } from "lucide-react";
import { loginWithEmail } from "@/lib/firebase/auth";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Mot de passe trop court (6 caractères min.)"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    const { error } = await loginWithEmail(data.email, data.password);
    if (error) {
      setServerError(
        error.message.includes("invalid-credential")
          ? "Email ou mot de passe incorrect"
          : "Erreur de connexion. Réessayez."
      );
      return;
    }
    router.push("/map");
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
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Connexion</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                className={cn(
                  "w-full pl-10 pr-4 py-3 rounded-xl border text-sm transition-colors outline-none",
                  "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                  errors.email ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                )}
                placeholder="votre@email.com"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Mot de passe */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                {...register("password")}
                className={cn(
                  "w-full pl-10 pr-10 py-3 rounded-xl border text-sm transition-colors outline-none",
                  "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500",
                  errors.password ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                )}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          {/* Erreur serveur */}
          {serverError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
              {serverError}
            </div>
          )}

          {/* Bouton connexion */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              "w-full py-3 rounded-xl font-semibold text-white text-sm transition-all cursor-pointer",
              "focus:outline-none focus:ring-2 focus:ring-offset-2",
              isSubmitting
                ? "opacity-60 cursor-not-allowed"
                : "hover:opacity-90 active:scale-[0.98]"
            )}
            style={{ background: "#0D2B6B", focusRingColor: "#0D2B6B" }}
          >
            {isSubmitting ? "Connexion..." : "Se connecter"}
          </button>

          {/* Séparateur */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs text-gray-400 bg-white px-2">ou</div>
          </div>

          {/* Connexion téléphone */}
          <Link
            href="/login?method=phone"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <Phone className="w-4 h-4" />
            Connexion avec téléphone
          </Link>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Pas encore de compte ?{" "}
          <Link href="/register" className="font-semibold hover:underline cursor-pointer" style={{ color: "#0D2B6B" }}>
            S&apos;inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}
