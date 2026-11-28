"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import { UserRole } from "@/types/domain";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Lock,
  Wrench,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Store,
  AlertCircle,
  LogOut,
  ShieldCheck,
} from "lucide-react";

export default function AccesoPage() {
  const router = useRouter();
  const {
    loginAsDemo,
    loginWithCredentials,
    registerAccount,
    logout,
    currentUser,
  } = useAuthStore();

  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerRole, setRegisterRole] = useState<UserRole>("BUYER");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectByRole = (role: UserRole, workshopId?: string) => {
    if (role === "ADMIN") {
      router.push("/admin");
    } else if (role === "TECHNICIAN") {
      router.push(workshopId ? "/panel-taller" : "/registrar-taller");
    } else {
      router.push("/marketplace");
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setError(null);
    setIsSubmitting(true);
    const user = await loginAsDemo(role);
    setIsSubmitting(false);
    if (!user) {
      setError("No se pudo iniciar la sesión demo. Intenta de nuevo.");
      return;
    }
    trackEvent("login", { method: "demo", role: user.role });
    redirectByRole(user.role, user.workshopId);
  };

  const handleGoogleDemoLogin = async () => {
    setError(null);
    setIsSubmitting(true);
    const user = await loginAsDemo("BUYER");
    setIsSubmitting(false);
    if (!user) {
      setError("No se pudo iniciar sesión con Google Sandbox.");
      return;
    }
    trackEvent("login", { method: "google_oauth_sandbox", role: user.role });
    router.push("/marketplace");
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const result = await loginWithCredentials(loginEmail, loginPassword);
    setIsSubmitting(false);

    if (!result.user) {
      setError(result.error || "Correo o contraseña incorrectos.");
      return;
    }

    trackEvent("login", { method: "credentials", role: result.user.role });
    redirectByRole(result.user.role, result.user.workshopId);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!registerName.trim()) {
      setError("Por favor ingresa tu nombre completo.");
      return;
    }
    if (!registerEmail.trim() || !registerEmail.includes("@")) {
      setError("Por favor ingresa un correo electrónico válido.");
      return;
    }
    if (registerPassword.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (!acceptedTerms) {
      setError(
        "Debes aceptar la Política de Protección de Datos (Ley 1581 de 2012) y los Términos de Uso."
      );
      return;
    }

    setIsSubmitting(true);
    const result = await registerAccount({
      name: registerName.trim(),
      email: registerEmail.trim(),
      password: registerPassword,
      role: registerRole,
      acceptedTerms,
    });
    setIsSubmitting(false);

    if (!result.user) {
      setError(result.error || "No se pudo crear la cuenta.");
      return;
    }

    trackEvent("sign_up", { role: result.user.role });
    redirectByRole(result.user.role, result.user.workshopId);
  };

  return (
    <div className="relative min-h-[85vh] py-12 flex items-center justify-center">
      <div className="grid-bg opacity-30" />
      <div className="glow-primary -top-20 -left-20 opacity-20" />
      <div className="glow-accent bottom-0 -right-20 opacity-20" />

      <div className="w-full max-w-xl mx-auto px-4 relative z-10 space-y-6">
        {/* Quick Demo Selector Card */}
        <div className="p-4 rounded-xl bg-bg-card border-2 border-primary/40 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-xs font-heading font-bold text-text uppercase tracking-wider">
                Accesos Rápidos por Rol (Demo)
              </span>
            </div>
            <Badge variant="escrow" className="text-[10px] px-2 py-0.5">
              Sesión Segura HttpOnly
            </Badge>
          </div>
          <p className="text-xs text-text-dim">
            Inicia sesión con un clic para probar cada rol o usa tus propias credenciales (contraseña de cuentas demo:{" "}
            <code className="font-mono text-primary">TechRelife2026!</code>).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleDemoLogin("BUYER")}
              className="p-3 rounded-lg bg-surface border border-border hover:border-primary text-left transition-all group"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-text group-hover:text-primary">
                <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                <span>Comprador</span>
              </div>
              <p className="text-[10px] text-text-muted mt-1 truncate">
                comprador@techrelife.co
              </p>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleDemoLogin("TECHNICIAN")}
              className="p-3 rounded-lg bg-surface border border-border hover:border-accent text-left transition-all group"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-text group-hover:text-accent">
                <Wrench className="w-3.5 h-3.5 text-accent" />
                <span>Técnico Taller</span>
              </div>
              <p className="text-[10px] text-text-muted mt-1 truncate">
                alvaro.rangel@rangeltech.co
              </p>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleDemoLogin("ADMIN")}
              className="p-3 rounded-lg bg-surface border border-border hover:border-[#FF5A6A] text-left transition-all group"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-text group-hover:text-[#FF5A6A]">
                <ShieldAlert className="w-3.5 h-3.5 text-[#FF5A6A]" />
                <span>Admin Plataforma</span>
              </div>
              <p className="text-[10px] text-text-muted mt-1 truncate">
                admin@techrelife.co
              </p>
            </button>
          </div>
        </div>

        {/* Auth Tabs Form */}
        <div className="p-6 rounded-xl bg-bg-card border border-border shadow-xl space-y-5">
          <div className="flex rounded-lg bg-surface p-1 border border-border">
            <button
              type="button"
              onClick={() => {
                setActiveTab("login");
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${
                activeTab === "login"
                  ? "bg-primary text-bg shadow"
                  : "text-text-dim hover:text-text"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("register");
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${
                activeTab === "register"
                  ? "bg-primary text-bg shadow"
                  : "text-text-dim hover:text-text"
              }`}
            >
              Crear Cuenta
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === "login" ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Correo electrónico registrado
                </label>
                <Input
                  type="email"
                  placeholder="ej. comprador@techrelife.co"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Contraseña
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 font-bold text-xs gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isSubmitting ? "Validando..." : "Ingresar a TechRelife"}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-bg-card px-2 text-text-muted">o continúa con</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handleGoogleDemoLogin}
                className="w-full h-10 text-xs font-semibold border-border bg-surface hover:border-primary/50"
              >
                Continuar con Google (Sandbox Comprador)
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Nombre completo o del taller *
                </label>
                <Input
                  type="text"
                  placeholder="Ej. María Gómez / Laboratorio Caribe Fix"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Correo electrónico *
                </label>
                <Input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Contraseña segura (mínimo 6 caracteres) *
                </label>
                <Input
                  type="password"
                  placeholder="Mínimo 6 caracteres (cifrada con scrypt)"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  minLength={6}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="text-xs font-medium text-text-dim block">
                  Tipo de perfil en la plataforma:
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setRegisterRole("BUYER")}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                      registerRole === "BUYER"
                        ? "bg-primary-soft border-primary"
                        : "bg-surface border-border hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-text">
                      <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                      <span>Comprador</span>
                    </div>
                    <p className="text-[10px] text-text-muted mt-0.5">
                      Adquirir hardware testeado y servicios
                    </p>
                  </div>

                  <div
                    onClick={() => setRegisterRole("TECHNICIAN")}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                      registerRole === "TECHNICIAN"
                        ? "bg-accent-soft border-accent"
                        : "bg-surface border-border hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-text">
                      <Store className="w-3.5 h-3.5 text-accent" />
                      <span>Taller / Técnico</span>
                    </div>
                    <p className="text-[10px] text-text-muted mt-0.5">
                      Verificar taller y publicar componentes
                    </p>
                  </div>
                </div>
              </div>

              {/* Ley 1581 de 2012 Consent Checkbox */}
              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-surface border border-border cursor-pointer text-[11px] text-text-dim">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 accent-[#00E5A0] rounded"
                  required
                />
                <span className="leading-relaxed">
                  Autorizo el tratamiento de mis datos personales conforme a la{" "}
                  <Link href="/legal/privacidad" className="text-primary underline">
                    Política de Protección de Datos (Ley 1581 de 2012)
                  </Link>{" "}
                  y acepto los{" "}
                  <Link href="/legal/terminos" className="text-primary underline">
                    Términos y Condiciones
                  </Link>{" "}
                  y{" "}
                  <Link href="/legal/garantias" className="text-primary underline">
                    Garantías Escrow
                  </Link>
                  .
                </span>
              </label>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 font-bold text-xs gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isSubmitting ? "Registrando en Supabase..." : "Crear Cuenta y Continuar"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          )}

          {currentUser && (
            <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-text-dim">
              <div>
                <span>Sesión activa: </span>
                <span className="font-semibold text-text">
                  {currentUser.name} ({currentUser.role})
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                className="h-7 px-2 text-xs text-danger hover:bg-danger/10 gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cerrar sesión
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
