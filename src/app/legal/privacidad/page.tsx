import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Lock, Mail, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Política de Protección de Datos Personales (Ley 1581) | TechRelife",
  description:
    "Política de tratamiento de datos personales y Habeas Data de TechRelife conforme a la Ley 1581 de 2012 y Decreto 1377 de 2013 en Colombia.",
};

export default function PrivacidadPage() {
  const { legal } = PLATFORM_CONFIG;

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl space-y-8">
      <div className="space-y-3 pb-4 border-b border-border">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-primary"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="escrow">Ley 1581 de 2012 · Habeas Data</Badge>
          <span className="text-xs font-mono text-text-muted">Colombia · Vigente 2026</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
          Política de Protección y Tratamiento de Datos Personales
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">
          {legal.entityName} · {legal.city}
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-text-dim leading-relaxed">
        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            1. Marco Normativo y Responsable del Tratamiento
          </h2>
          <p>
            En cumplimiento de la <strong>{legal.laws.dataProtection}</strong> y el artículo 15
            de la Constitución Política de Colombia, <strong>TechRelife</strong> actúa como
            responsable del tratamiento de los datos personales recolectados a través de su
            plataforma de comercio electrónico de hardware reacondicionado y servicios técnicos
            en Cartagena de Indias.
          </p>
          <p>
            <strong>Domicilio:</strong> {legal.address}.{" "}
            <strong>Correo de privacidad:</strong>{" "}
            <a href={`mailto:${legal.privacyEmail}`} className="text-primary underline">
              {legal.privacyEmail}
            </a>
            .
          </p>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text">
            2. Datos Recolectados y Finalidad
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Compradores:</strong> nombre completo, correo electrónico, teléfono de
              contacto y dirección (solo cuando eligen envío urbano). Se usan para gestionar
              pedidos, activar la custodia de pago Escrow (48–72h) y coordinar entregas.
            </li>
            <li>
              <strong>Talleres y Técnicos:</strong> nombre del establecimiento, responsable,
              ubicación en Cartagena, especialidades y soporte de credenciales para auditar y
              otorgar el sello «Técnico Verificado».
            </li>
            <li>
              <strong>Datos financieros:</strong> TechRelife <strong>nunca almacena</strong>{" "}
              números de tarjetas de crédito/débito ni claves bancarias. Los pagos se procesan
              mediante pasarela tokenizada bajo estándares PCI-DSS.
            </li>
            <li>
              <strong>Analítica de impacto:</strong> eventos agregados de navegación y
              conversión (Google Analytics 4 con anonimización de IP) para mejorar la
              experiencia y medir KPIs de economía circular.
            </li>
          </ul>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <Lock className="w-4 h-4 text-accent" />
            3. Medidas de Seguridad de la Información
          </h2>
          <p>
            La plataforma aplica cifrado en tránsito mediante <strong>HTTPS/TLS</strong>,
            almacenamiento de contraseñas con hash criptográfico salado (<code>scrypt</code>),
            sesiones con cookies firmadas <code>HttpOnly</code>, control de acceso basado en
            roles (Comprador, Técnico, Administrador) y base de datos aislada en PostgreSQL
            (Supabase) con políticas de acceso.
          </p>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary" />
            4. Derechos del Titular (Derechos ARCO / Habeas Data)
          </h2>
          <p>
            Como titular de datos personales tienes derecho a{" "}
            <strong>conocer, actualizar, rectificar y suprimir</strong> tus datos, así como
            revocar la autorización otorgada, enviando una solicitud a{" "}
            <a href={`mailto:${legal.privacyEmail}`} className="text-primary underline">
              {legal.privacyEmail}
            </a>
            . Las consultas serán atendidas en un máximo de 10 días hábiles y los reclamos en
            15 días hábiles conforme a los artículos 14 y 15 de la Ley 1581 de 2012.
          </p>
        </section>
      </div>
    </div>
  );
}
