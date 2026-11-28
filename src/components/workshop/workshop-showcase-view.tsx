"use client";

import React from "react";
import Link from "next/link";
import { Product, TechnicalService, Workshop } from "@/types/domain";
import { formatCOP } from "@/lib/formatters";
import { useCart } from "@/context/cart-context";
import { trackEvent } from "@/lib/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Star,
  MapPin,
  MessageCircle,
  Briefcase,
  Wrench,
  Sparkles,
  ArrowUpCircle,
  Cpu,
  Plus,
  Activity,
  Layers,
} from "lucide-react";

interface WorkshopShowcaseViewProps {
  workshop: Workshop;
  products: Product[];
  services: TechnicalService[];
}

export function WorkshopShowcaseView({
  workshop,
  products,
  services,
}: WorkshopShowcaseViewProps) {
  const { addProduct, addService } = useCart();

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case "Wrench":
        return <Wrench className="w-5 h-5 text-primary" />;
      case "Sparkles":
        return <Sparkles className="w-5 h-5 text-primary" />;
      case "ArrowUpCircle":
        return <ArrowUpCircle className="w-5 h-5 text-accent" />;
      case "Cpu":
      default:
        return <Cpu className="w-5 h-5 text-[#FFB627]" />;
    }
  };

  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case "GRADO_A":
        return <Badge variant="gradeA">Grado A</Badge>;
      case "GRADO_B":
        return <Badge variant="gradeB">Grado B</Badge>;
      case "GRADO_C":
        return <Badge variant="gradeC">Grado C</Badge>;
      case "REPUESTOS":
      default:
        return <Badge variant="gradeR">Repuestos</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* ===================== HERO BANNER ===================== */}
      <div className="relative rounded-2xl bg-gradient-to-b from-[#131A24] via-[#101620] to-[#0B0F14] border border-border-strong p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Atmospheric Glow */}
        <div className="glow-primary -top-24 -left-24 opacity-30 pointer-events-none" />
        <div className="glow-accent -bottom-24 -right-24 opacity-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Avatar & Workshop Identity */}
          <div className="flex items-start sm:items-center gap-4 sm:gap-6">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-primary-soft border-2 border-primary flex items-center justify-center font-heading font-bold text-2xl sm:text-3xl text-primary shadow-[0_0_25px_rgba(0,229,160,0.3)]">
                {workshop.name.substring(0, 2).toUpperCase()}
              </div>
              <div
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary text-bg flex items-center justify-center shadow-md"
                title="Técnico Verificado por TechRelife"
              >
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
                  {workshop.name}
                </h1>
                <Badge variant="verified" className="text-xs py-0.5">
                  Técnico Verificado
                </Badge>
              </div>

              <p className="text-xs sm:text-sm text-text-dim font-medium">
                Responsable: <span className="text-text font-semibold">{workshop.technicianName}</span>
              </p>

              {/* Stats Row from slide 04 */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-text-dim pt-1">
                <span className="flex items-center gap-1 font-semibold text-text">
                  <Star className="w-4 h-4 text-[#FFB627] fill-[#FFB627]" />
                  <span>{workshop.rating.toFixed(1)}</span>
                  <span className="text-text-muted font-normal">
                    ({workshop.reviewCount} reseñas)
                  </span>
                </span>
                <span className="text-text-muted">·</span>
                <span className="flex items-center gap-1 font-semibold text-text">
                  <Briefcase className="w-3.5 h-3.5 text-accent" />
                  <span>{workshop.completedJobs}</span>
                  <span className="text-text-muted font-normal">trabajos</span>
                </span>
                <span className="text-text-muted">·</span>
                <span className="flex items-center gap-1 text-text-muted">
                  <MapPin className="w-3.5 h-3.5 text-accent" />
                  <span>Cartagena · {workshop.neighborhood}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Contact / WhatsApp CTAs */}
          <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 w-full md:w-auto">
            {workshop.whatsapp && (
              <a
                href={`https://wa.me/${workshop.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    source: "workshop_showcase",
                    workshopId: workshop.id,
                  })
                }
                className="w-full sm:w-auto"
              >
                <Button
                  variant="default"
                  className="w-full text-xs font-bold gap-2 h-9 px-4"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Contactar técnico</span>
                </Button>
              </a>
            )}

            <div className="text-[11px] font-mono text-text-muted text-right">
              {workshop.address}
            </div>
          </div>
        </div>

        {/* Bio & Specialties */}
        <div className="relative z-10 mt-6 pt-5 border-t border-border/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="md:col-span-2 text-text-dim leading-relaxed">
            <p>{workshop.bio}</p>
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted block">
              Especialidades del Taller
            </span>
            <div className="flex flex-wrap gap-1">
              {workshop.specialties.map((spec) => (
                <span
                  key={spec}
                  className="px-2 py-0.5 rounded bg-surface border border-border text-[11px] text-text-dim"
                >
                  {spec}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ===================== SIMBIOSIS BANNER (PRODUCTO + SERVICIO) ===================== */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 via-surface to-accent/10 border border-primary/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-soft border border-primary/50 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm text-text">
              Simbiosis Producto + Servicio con Escrow
            </h4>
            <p className="text-xs text-text-dim">
              Adquiere un componente del taller e intégrale su instalación o mantenimiento en una sola orden protegida.
            </p>
          </div>
        </div>
        <Badge variant="escrow" className="shrink-0 text-xs py-1 px-3">
          Custodia 48–72h activa
        </Badge>
      </div>

      {/* ===================== 2-COLUMN BODY (AS IN WIREFRAME B / SLIDE 04) ===================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMN LEFT: Vitrina de Inventario (55% / 7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-primary" />
              <h2 className="font-heading font-bold text-base text-text uppercase tracking-wide">
                Inventario en Vitrina
              </h2>
            </div>
            <span className="text-xs font-mono text-text-muted">
              {products.length} componentes disponibles
            </span>
          </div>

          {products.length === 0 ? (
            <div className="p-8 rounded-xl bg-bg-card border border-border text-center text-text-dim text-xs">
              Este taller no tiene componentes disponibles en vitrina actualmente.
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="p-4 rounded-xl bg-bg-card border border-border hover:border-border-strong transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-bg border border-border flex items-center justify-center shrink-0 text-primary">
                      <Cpu className="w-6 h-6 text-text-muted" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {getGradeBadge(product.grade)}
                        {product.socket && (
                          <span className="font-mono text-[10px] text-text-muted">
                            {product.socket}
                          </span>
                        )}
                      </div>
                      <Link href={`/producto/${product.slug}`} className="block">
                        <h3 className="font-heading font-bold text-sm text-text hover:text-primary transition-colors truncate mt-1">
                          {product.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-text-dim truncate">
                        {product.model}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-text-muted">
                        <span className="flex items-center gap-1 text-primary font-mono">
                          <Activity className="w-3 h-3" />
                          {product.healthReport.score}% salud
                        </span>
                        <span>·</span>
                        <span className="font-medium text-text-dim">
                          {product.stock > 1 ? `${product.stock} unidades` : "En stock"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-border gap-2">
                    <div className="font-num text-base font-bold text-primary">
                      {formatCOP(product.price)}
                    </div>
                    <Button
                      variant="default"
                      size="sm"
                      className="h-8 px-3 text-xs font-semibold"
                      onClick={() => {
                        addProduct(product, workshop.name);
                        trackEvent("add_to_cart", { productId: product.id, price: product.price, source: "workshop" });
                      }}
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Añadir
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* COLUMN RIGHT: Tarifario de Servicios Técnicos (45% / 5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-accent" />
              <h2 className="font-heading font-bold text-base text-text uppercase tracking-wide">
                Tarifario de Servicios
              </h2>
            </div>
            <span className="text-xs font-mono text-text-muted">
              {services.length} servicios con tarifa fija
            </span>
          </div>

          <div className="space-y-3">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="p-4 rounded-xl bg-surface border border-border hover:border-primary/40 transition-all space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-soft border border-primary/40 flex items-center justify-center shrink-0">
                      {getServiceIcon(svc.iconName)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-bold text-primary bg-primary-soft px-1.5 py-0.2 rounded">
                          {svc.code}
                        </span>
                        <h4 className="font-heading font-bold text-xs sm:text-sm text-text leading-snug">
                          {svc.name}
                        </h4>
                      </div>
                      <p className="text-xs text-text-dim mt-1 leading-snug">
                        {svc.shortDescription}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-text-muted leading-relaxed pl-13">
                  {svc.fullDescription}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-border/60">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-text-muted uppercase font-mono block">
                      Tarifa fija
                    </span>
                    <span className="font-num text-sm font-bold text-primary">
                      {formatCOP(svc.fixedPrice)}
                    </span>
                  </div>

                  <Button
                    variant="neonOutline"
                    size="sm"
                    className="h-8 px-3 text-xs"
                    onClick={() => {
                      addService(svc, workshop);
                      trackEvent("add_to_cart", { serviceId: svc.id, price: svc.fixedPrice, source: "workshop_service" });
                    }}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Agendar Servicio
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Tarifa note from wireframe B */}
          <div className="p-3.5 rounded-xl bg-bg-card border border-border space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-text">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Garantía de Mano de Obra en Custodia</span>
            </div>
            <p className="text-[11px] text-text-dim leading-relaxed">
              El pago de la mano de obra permanece en custodia de la plataforma hasta 48–72h
              después de entregado el equipo. Solo liberas el pago cuando confirmes que la
              falla fue resuelta a entera satisfacción.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
