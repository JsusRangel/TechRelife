import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Términos y Condiciones de Uso y Escrow | TechRelife",
  description:
    "Términos y condiciones del marketplace bilateral TechRelife en Colombia conforme a la Ley 527 de 1999 y Ley 1480 de 2011.",
};

export default function TerminosPage() {
  const { legal, commissions } = PLATFORM_CONFIG;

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
          <Badge variant="accent">Ley 527 de 1999 · Comercio Electrónico</Badge>
          <span className="text-xs font-mono text-text-muted">Cartagena de Indias</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
          Términos y Condiciones de Uso
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">{legal.entityName}</p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-text-dim leading-relaxed">
        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            1. Objeto de la Plataforma
          </h2>
          <p>
            TechRelife opera como un marketplace bilateral de economía circular que conecta a
            compradores en Cartagena de Indias con talleres y técnicos locales verificados para
            la comercialización de hardware reacondicionado (Grados A, B, C y Repuestos) y la
            contratación de servicios técnicos a tarifa fija.
          </p>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            2. Mecanismo de Pago en Custodia (Escrow 48–72h)
          </h2>
          <p>
            Todo pago realizado en la plataforma permanece retenido en custodia neutral hasta
            que: (a) el vendedor valida el código Escrow de 6 dígitos al entregar el hardware o
            servicio, y (b) transcurre la ventana obligatoria de prueba de{" "}
            <strong>48 a 72 horas</strong> sin apertura de disputa técnica, o el comprador
            confirma manualmente la conformidad.
          </p>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text">
            3. Estructura de Comisiones y Planes de Talleres
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Plan Estándar:</strong> comisión del{" "}
              <strong>{commissions.physicalProductsLabel}</strong> sobre componentes físicos y{" "}
              <strong>{commissions.technicalServicesLabel}</strong> sobre servicios técnicos
              (dentro de los rangos 8–12% y 10–15% del modelo comercial).
            </li>
            <li>
              <strong>Programa de Adopción Temprana:</strong>{" "}
              <strong>0% de comisión</strong> durante los primeros 60 días para los primeros 50
              técnicos verificados en Cartagena.
            </li>
            <li>
              <strong>Plan Escaparate Destacado:</strong> suscripción mensual opcional con{" "}
              <strong>0% de comisión</strong> por transacción y posicionamiento prioritario.
            </li>
          </ul>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text">
            4. Verificación de Técnicos y Publicaciones
          </h2>
          <p>
            Ningún taller puede publicar hardware ni cobrar servicios sin aprobar previamente la
            auditoría de identidad e instrumental de banco de pruebas por parte de la
            administración de TechRelife. Cada componente Grado A, B o C debe incluir su
            informe técnico de salud térmica y eléctrica.
          </p>
        </section>
      </div>
    </div>
  );
}
