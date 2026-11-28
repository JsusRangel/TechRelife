"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { CartagenaNeighborhood } from "@/types/domain";
import { registerWorkshop } from "@/services/catalog.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Store,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  MapPin,
  Wrench,
} from "lucide-react";

const AVAILABLE_SPECIALTIES = [
  "Microsoldadura SMD",
  "Reballing VRAM/GPU",
  "Validación de sockets AM4/AM5",
  "Diagnóstico térmico y osciloscopio",
  "Mantenimiento ultrasónico anti-salinidad",
  "Reparación de fuentes 80 Plus",
  "Clonación e integridad NVMe/RAM",
];

export default function RegistrarTallerPage() {
  const router = useRouter();
  const { currentUser, linkWorkshopToCurrentAccount, loginAsDemo } = useAuthStore();

  const [workshopName, setWorkshopName] = useState("");
  const [technicianName, setTechnicianName] = useState(currentUser?.name || "");
  const [neighborhood, setNeighborhood] = useState<CartagenaNeighborhood>("Pie de la Popa");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("+57 (605) ");
  const [whatsapp, setWhatsapp] = useState("+57 3");
  const [bio, setBio] = useState("");
  const [credentialsNote, setCredentialsNote] = useState("");
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([
    "Microsoldadura SMD",
    "Diagnóstico térmico y osciloscopio",
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedWorkshop, setSubmittedWorkshop] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleSpecialty = (spec: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentUser || currentUser.role !== "TECHNICIAN") {
      setError("Debes estar autenticado con una cuenta de Técnico para registrar un taller.");
      return;
    }
    if (!workshopName.trim()) {
      setError("Por favor ingresa el nombre de tu taller comercial.");
      return;
    }
    if (!address.trim()) {
      setError("Por favor especifica la dirección física de tu taller en Cartagena.");
      return;
    }
    if (!credentialsNote.trim()) {
      setError("Por favor describe las credenciales técnicas y banco de pruebas de tu taller.");
      return;
    }

    try {
      setIsSubmitting(true);
      const created = await registerWorkshop({
        userId: currentUser.id,
        name: workshopName.trim(),
        technicianName: technicianName.trim() || currentUser.name,
        neighborhood,
        address: address.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        bio:
          bio.trim() ||
          `Taller técnico especializado en Cartagena de Indias con protocolo de diagnóstico y verificación de componentes.`,
        credentialsNote: credentialsNote.trim(),
        specialties: selectedSpecialties,
        serviceIds: ["srv-diag-01", "srv-maint-02", "srv-repot-03"],
        planType: "EARLY_ADOPTER",
      });

      // Link newly created workshop to technician's account
      linkWorkshopToCurrentAccount(created.id);
      setSubmittedWorkshop({ id: created.id, name: created.name });
    } catch (err) {
      console.error("Error registering workshop:", err);
      setError("Ocurrió un error al registrar el taller. Inténtalo de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentUser || currentUser.role !== "TECHNICIAN") {
    return (
      <div className="container mx-auto px-4 py-16 max-w-xl text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-surface border border-border mx-auto flex items-center justify-center text-text-muted">
          <Store className="w-8 h-8 opacity-40 text-accent" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-text">
          Acceso Exclusivo para Técnicos y Talleres
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">
          Para solicitar el sello de **Técnico Verificado** y registrar tu taller en Cartagena, inicia sesión con un perfil de Técnico o activa el acceso demo de evaluación.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              loginAsDemo("TECHNICIAN");
            }}
            className="gap-2 font-bold"
          >
            <Sparkles className="w-4 h-4" />
            <span>Activar Perfil Técnico Demo</span>
          </Button>

          <Link href="/acceso">
            <Button variant="outline" size="sm">
              Ir a la pantalla de Acceso
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (submittedWorkshop) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-warn/10 border border-warn/40 mx-auto flex items-center justify-center text-warn">
          <Clock className="w-8 h-8" />
        </div>
        <Badge variant="outline" className="text-warn border-warn/40 bg-warn/10 px-3 py-1">
          Estado: PENDIENTE DE VERIFICACIÓN
        </Badge>
        <h1 className="text-2xl font-heading font-bold text-text">
          ¡Solicitud Enviada para {submittedWorkshop.name}!
        </h1>
        <p className="text-sm text-text-dim max-w-lg mx-auto">
          Tu taller ha sido registrado exitosamente en el sistema de TechRelife Cartagena. Por el protocolo de seguridad Escrow, tu cuenta está en auditoría técnica y no podrá publicar piezas en el marketplace hasta que un Administrador apruebe las credenciales.
        </p>

        <div className="p-4 rounded-xl bg-bg-card border border-border text-left max-w-md mx-auto space-y-2 text-xs">
          <span className="font-bold text-text uppercase tracking-wider text-[11px] block">
            Próximos pasos de verificación:
          </span>
          <p className="text-text-dim">
            1. Un Administrador revisará tu banco de pruebas y nota de credenciales.
          </p>
          <p className="text-text-dim">
            2. Se te otorgará el sello oficial «Técnico Verificado» en el marketplace.
          </p>
          <p className="text-text-dim">
            3. Podrás acceder a tu consola `/panel-taller` para publicar hardware reacondicionado.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link href="/admin">
            <Button variant="default" size="sm" className="gap-2 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Auditar como Administrador (/admin)</span>
            </Button>
          </Link>

          <Link href="/marketplace">
            <Button variant="outline" size="sm">
              Ver Marketplace
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-border space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="accent" className="text-[10px] px-2 py-0.5">
            US-02 Onboarding Técnico
          </Badge>
          <span className="text-xs text-text-dim font-mono">
            Cartagena de Indias
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text">
          Registro y Certificación de Taller Técnico
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">
          Inscribe tu taller o laboratorio en la red de economía circular de TechRelife para publicar hardware testeado y prestar servicios técnicos garantizados bajo custodia Escrow.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Workshop details */}
        <div className="p-5 rounded-xl bg-bg-card border border-border space-y-4">
          <h2 className="text-xs font-heading font-bold text-text uppercase tracking-wider flex items-center gap-2">
            <Store className="w-4 h-4 text-primary" />
            <span>1. Datos del Establecimiento</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-text-dim block">
                Nombre comercial del taller / laboratorio *
              </label>
              <Input
                type="text"
                placeholder="Ej. Laboratorio Caribe Fix"
                value={workshopName}
                onChange={(e) => setWorkshopName(e.target.value)}
                required
                className="bg-surface border-border text-text text-sm h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-dim block">
                Técnico o Ingeniero responsable *
              </label>
              <Input
                type="text"
                placeholder="Ej. Ing. Roberto Morales"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                required
                className="bg-surface border-border text-text text-sm h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-dim block">
                Barrio en Cartagena de Indias *
              </label>
              <select
                value={neighborhood}
                onChange={(e) =>
                  setNeighborhood(e.target.value as CartagenaNeighborhood)
                }
                className="w-full bg-surface border border-border text-text text-sm rounded-md h-10 px-3 focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {PLATFORM_CONFIG.neighborhoods.map((n) => (
                  <option key={n} value={n}>
                    Cartagena · {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-text-dim block">
                Dirección física exacta en Cartagena *
              </label>
              <Input
                type="text"
                placeholder="Ej. Av. Pedro de Heredia #24-18, Local 3, Pie de la Popa"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="bg-surface border-border text-text text-sm h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-dim block">
                Teléfono fijo de contacto
              </label>
              <Input
                type="text"
                placeholder="+57 (605) 664-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-surface border-border text-text text-sm h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-dim block">
                WhatsApp de atención técnica
              </label>
              <Input
                type="text"
                placeholder="+57 300 000 0000"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="bg-surface border-border text-text text-sm h-10"
              />
            </div>
          </div>
        </div>

        {/* Step 2: Technical Credentials & Equipment */}
        <div className="p-5 rounded-xl bg-bg-card border border-border space-y-4">
          <h2 className="text-xs font-heading font-bold text-text uppercase tracking-wider flex items-center gap-2">
            <Wrench className="w-4 h-4 text-accent" />
            <span>2. Especialidades y Soporte de Credenciales</span>
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-dim block">
              Especialidades técnicas de tu taller (selecciona las que apliquen):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {AVAILABLE_SPECIALTIES.map((spec) => {
                const isSelected = selectedSpecialties.includes(spec);
                return (
                  <button
                    type="button"
                    key={spec}
                    onClick={() => toggleSpecialty(spec)}
                    className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-all flex items-center justify-between ${
                      isSelected
                        ? "bg-accent-soft text-accent border-accent/40 font-semibold"
                        : "bg-surface text-text-dim border-border hover:border-border-strong"
                    }`}
                  >
                    <span>{spec}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-accent" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-medium text-text-dim block">
              Nota de Credenciales Técnicas y Banco de Pruebas *
            </label>
            <textarea
              placeholder="Describe el instrumental de diagnóstico disponible: osciloscopio, multímetro de banco, cámara térmica FLIR, tinas de ultrasonido, estaciones de calor, certificaciones IPC o años de experiencia en Cartagena."
              value={credentialsNote}
              onChange={(e) => setCredentialsNote(e.target.value)}
              required
              rows={4}
              className="w-full bg-surface border border-border rounded-md p-3 text-xs text-text placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-dim block">
              Biografía pública para tu escaparate virtual
            </label>
            <textarea
              placeholder="Presentación del taller para los compradores en TechRelife..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full bg-surface border border-border rounded-md p-3 text-xs text-text placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Notice of Escrow Verification */}
        <div className="p-4 rounded-xl bg-surface/50 border border-border text-xs text-text-dim space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Protocolo de Integridad Escrow 48–72h</span>
          </div>
          <p>
            Al registrar tu taller, aceptas someter cada pieza al informe técnico de salud estandarizado y responder por la ventana de prueba de 48–72h antes de la liberación condicionada de fondos.
          </p>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-12 text-sm font-bold tracking-wide"
        >
          {isSubmitting ? (
            <span>Registrando Taller...</span>
          ) : (
            <span>Enviar Solicitud de Certificación Técnica</span>
          )}
        </Button>
      </form>
    </div>
  );
}
