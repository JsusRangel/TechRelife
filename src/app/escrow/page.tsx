import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Clock,
  Layers,
  Sparkles,
  MapPin,
  Store,
  Truck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Cómo funciona la Custodia Escrow (48–72h) | TechRelife",
  description:
    "Mecanismo de protección de pago en custodia neutral para la compra de hardware reacondicionado y servicios técnicos en Cartagena.",
};

export default function EscrowPage() {
  const { escrow, deliveryMethods } = PLATFORM_CONFIG;

  return (
    <div className="relative min-h-screen py-12">
      <div className="grid-bg opacity-40" />
      <div className="glow-primary -top-20 left-1/4 opacity-35" />
      <div className="glow-accent bottom-20 right-10 opacity-25" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge variant="escrow" className="px-3 py-1 text-xs">
            {escrow.badgeText}
          </Badge>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-text tracking-tight">
            Cero Fraudes. Cero Riesgo.
          </h1>
          <p className="text-sm sm:text-base text-text-dim leading-relaxed">
            {escrow.description}
          </p>
        </div>

        {/* 5-Step Visual Escrow Flow (from Slide 05) */}
        <div className="rounded-2xl bg-bg-card border border-border p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              <h2 className="font-heading font-bold text-lg text-text">
                Flujo de Pago en Custodia Neutral
              </h2>
            </div>
            <span className="text-xs font-mono text-primary bg-primary-soft px-2.5 py-1 rounded-full border border-primary/30">
              Ventana de 48 a 72 Horas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {escrow.steps.map((item, index) => (
              <div
                key={item.step}
                className="p-4 rounded-xl bg-surface border border-border relative flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-full bg-primary text-bg font-num font-bold text-sm flex items-center justify-center">
                    {item.step}
                  </div>
                  {index < 4 && (
                    <ArrowRight className="w-4 h-4 text-text-muted hidden md:block" />
                  )}
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xs sm:text-sm text-text">
                    {item.title}
                  </h3>
                  <p className="text-xs text-text-dim mt-1 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-bg-elev border border-primary/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-dim">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>
                ¿Qué pasa si el componente presenta una falla térmica o no coincide con el informe de salud?
              </span>
            </div>
            <span className="text-primary font-semibold shrink-0">
              Abres disputa y recibes el 100% de reembolso
            </span>
          </div>
        </div>

        {/* 3 Pillars of Escrow */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-bg-card border border-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary-soft border border-primary/40 flex items-center justify-center text-primary">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-base text-text">
              Ventana 48–72 Horas
            </h3>
            <p className="text-xs text-text-dim leading-relaxed">
              Tiempo suficiente para ensamblar, ejecutar pruebas de estrés (Cinebench, FurMark, MemTest86) y confirmar estabilidad.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-bg-card border border-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent/40 flex items-center justify-center text-accent">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-base text-text">
              Producto + Mano de Obra
            </h3>
            <p className="text-xs text-text-dim leading-relaxed">
              La protección no solo cubre la pieza física: si contratas instalación o mantenimiento, la mano de obra también se custodia.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-bg-card border border-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFB627]/15 border border-[#FFB627]/40 flex items-center justify-center text-[#FFB627]">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="font-heading font-bold text-base text-text">
              Logística Local Segura
            </h3>
            <p className="text-xs text-text-dim leading-relaxed">
              Recolección en el establecimiento del técnico verificado, puntos de encuentro neutros o mensajería con rastreo en Cartagena.
            </p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center p-8 rounded-2xl bg-gradient-to-b from-surface to-bg-card border border-border space-y-4">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-text">
            Comienza a comprar hardware de forma segura en Cartagena
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/marketplace">
              <Button size="lg" className="font-bold">
                Ver Marketplace Global
              </Button>
            </Link>
            <Link href="/taller">
              <Button variant="outline" size="lg" className="font-semibold">
                Ver Escaparates de Técnicos
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
