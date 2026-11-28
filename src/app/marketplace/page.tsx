import React from "react";
import { Metadata } from "next";
import { dbGetApprovedWorkshops, dbGetPublicProducts } from "@/lib/db";
import { MarketplaceView } from "@/components/marketplace/marketplace-view";
import { ShieldCheck, Sparkles, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Marketplace Global de Hardware Reacondicionado",
  description:
    "Catálogo certificado de procesadores, placas madre, tarjetas de video, RAM y SSDs testeados por técnicos en Cartagena con garantía Escrow 48-72h.",
};

export default async function MarketplacePage() {
  const [products, workshops] = await Promise.all([
    dbGetPublicProducts(),
    dbGetApprovedWorkshops(),
  ]);

  return (
    <div className="relative min-h-screen py-8">
      <div className="grid-bg opacity-40" />
      <div className="glow-primary -top-20 -left-20 opacity-30" />
      <div className="glow-accent top-96 -right-20 opacity-20" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary-soft text-primary border border-primary/30 uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                Catálogo Calificado
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono text-text-dim bg-surface border border-border">
                <MapPin className="w-3 h-3 text-accent" />
                Cartagena de Indias
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-text tracking-tight">
              Marketplace Global de Hardware
            </h1>
            <p className="text-xs sm:text-sm text-text-dim mt-1.5 max-w-2xl">
              Componentes testeados bajo 4 grados estandarizados de calidad. Cada compra
              incluye informe de salud técnica y custodia de pago Escrow (48–72h).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="p-2.5 rounded-lg bg-surface border border-border flex items-center gap-2.5 text-xs text-text-dim">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <div>
                <span className="font-semibold text-text block">
                  Protección Anti-Fraude
                </span>
                <span className="text-[10px] text-text-muted">
                  Fondos retenidos hasta prueba final
                </span>
              </div>
            </div>
          </div>
        </div>

        <MarketplaceView initialProducts={products} workshops={workshops} />
      </div>
    </div>
  );
}
