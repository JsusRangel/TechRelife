import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, RotateCcw, ArrowLeft, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Política de Garantías, Retracto y Reversión (Ley 1480) | TechRelife",
  description:
    "Garantía estandarizada por Grados A/B/C, custodia Escrow 48-72h, derecho de retracto y reversión del pago en Colombia (Ley 1480 de 2011).",
};

export default function GarantiasPage() {
  const { legal, grades } = PLATFORM_CONFIG;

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
          <Badge variant="escrow">Ley 1480 de 2011 · Estatuto del Consumidor</Badge>
          <span className="text-xs font-mono text-text-muted">Art. 47 y Art. 51</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
          Política de Garantías, Retracto y Reversión del Pago
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">{legal.laws.consumerStatute}</p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-text-dim leading-relaxed">
        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-3">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            1. Garantía Estandarizada por Grados de Calidad
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.values(grades).map((g) => (
              <div key={g.code} className="p-3 rounded-lg bg-surface border border-border">
                <div className="font-bold text-text">
                  {g.label} — {g.name}
                </div>
                <p className="text-xs text-text-dim mt-1">{g.description}</p>
              </div>
            ))}
          </div>
          <p>
            Todos los componentes Grado A, B y C cuentan con certificado técnico de pruebas de
            banco y ventana protegida de <strong>48 a 72 horas</strong> en custodia Escrow para
            pruebas reales de estabilidad térmica y eléctrica.
          </p>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-accent" />
            2. Derecho de Retracto (Art. 47 — Ley 1480 de 2011)
          </h2>
          <p>
            En ventas a distancia realizadas mediante comercio electrónico, el consumidor podrá
            ejercer su derecho de retracto dentro de los <strong>cinco (5) días hábiles</strong>{" "}
            siguientes a la entrega del hardware, devolviendo el producto en las mismas
            condiciones recibidas (con sello antiestático y sin manipulación indebida de pines).
          </p>
        </section>

        <section className="p-5 rounded-xl bg-bg-card border border-border space-y-2">
          <h2 className="font-heading font-bold text-base text-text flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            3. Reversión del Pago y Arbitraje de Disputas (Art. 51)
          </h2>
          <p>
            Si el producto recibido presenta fallas técnicas, no corresponde al informe de salud
            o existe fraude/operación no solicitada, el comprador puede congelar inmediatamente
            los fondos desde <code>/pedido/[id]</code> abriendo una disputa. El equipo de
            arbitraje de TechRelife evalúa las evidencias y resuelve mediante reembolso del 100%
            al comprador o liberación acordada.
          </p>
        </section>
      </div>
    </div>
  );
}
