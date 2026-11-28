import React from "react";
import Link from "next/link";
import {
  dbGetApprovedWorkshops,
  dbGetPublicProducts,
  dbGetTechnicalServices,
} from "@/lib/db";
import { formatCOP } from "@/lib/formatters";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/marketplace/product-card";
import {
  Recycle,
  Cpu,
  Star,
  ChevronRight,
  ArrowRight,
  Wrench,
  Sparkles,
  ArrowUpCircle,
  CheckCircle2,
  Store,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, workshops, services] = await Promise.all([
    dbGetPublicProducts({ sortBy: "relevance" }),
    dbGetApprovedWorkshops(),
    dbGetTechnicalServices(),
  ]);

  const featuredProducts = products.slice(0, 6);
  const featuredWorkshop =
    workshops.find((w) => w.slug === "rangel-tech") || workshops[0];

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

  return (
    <div className="relative min-h-screen space-y-16 py-10 overflow-hidden">
      {/* Atmospheric Background Layers */}
      <div className="grid-bg opacity-40 pointer-events-none" />
      <div className="glow-primary -top-32 -left-32 opacity-40 pointer-events-none" />
      <div className="glow-accent top-96 -right-32 opacity-30 pointer-events-none" />

      {/* ===================== HERO SECTION ===================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-soft border border-primary/40 text-primary text-xs font-mono tracking-wide uppercase">
            <Recycle className="w-3.5 h-3.5" />
            <span>ECONOMÍA CIRCULAR · CARTAGENA DE INDIAS</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold text-text tracking-tight leading-[1.1]">
            Plataforma de Economía Circular para{" "}
            <span className="text-primary drop-shadow-[0_0_20px_rgba(0,229,160,0.3)]">
              Hardware Reacondicionado
            </span>
          </h1>

          <p className="text-sm sm:text-base text-text-dim max-w-2xl mx-auto leading-relaxed">
            Marketplace bilateral y escaparates de técnicos locales certificados en Cartagena.
            Hardware testeado con informe térmico/eléctrico, instalación garantizada y custodia de pago (Escrow 48–72h).
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/marketplace">
              <Button size="lg" className="font-bold text-sm h-11 px-6 gap-2">
                <span>Explorar Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <Link href="/taller">
              <Button
                variant="outline"
                size="lg"
                className="font-semibold text-sm h-11 px-6 border-border-strong bg-surface hover:border-primary/50 text-text"
              >
                <span>Ver Escaparates de Técnicos</span>
              </Button>
            </Link>

            <Link href="/registrar-taller">
              <Button
                variant="neonOutline"
                size="lg"
                className="font-semibold text-sm h-11 px-5 gap-1.5"
              >
                <Store className="w-4 h-4" />
                <span>Registrar mi Taller (0% 60 días)</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Live Metrics Row from Supabase */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 max-w-4xl mx-auto">
          <div className="p-4 rounded-xl bg-bg-card/80 border border-border text-center space-y-1 backdrop-blur-sm">
            <span className="font-num text-2xl sm:text-3xl font-bold text-primary block">
              {products.length}
            </span>
            <span className="text-xs text-text-muted">Componentes Certificados</span>
          </div>
          <div className="p-4 rounded-xl bg-bg-card/80 border border-border text-center space-y-1 backdrop-blur-sm">
            <span className="font-num text-2xl sm:text-3xl font-bold text-accent block">
              {workshops.length} Talleres
            </span>
            <span className="text-xs text-text-muted">Verificados en Cartagena</span>
          </div>
          <div className="p-4 rounded-xl bg-bg-card/80 border border-border text-center space-y-1 backdrop-blur-sm">
            <span className="font-num text-2xl sm:text-3xl font-bold text-[#FFB627] block">
              {PLATFORM_CONFIG.escrow.windowLabel}
            </span>
            <span className="text-xs text-text-muted">Custodia Escrow Neutral</span>
          </div>
          <div className="p-4 rounded-xl bg-bg-card/80 border border-border text-center space-y-1 backdrop-blur-sm">
            <span className="font-num text-2xl sm:text-3xl font-bold text-primary block">
              0% · 60d
            </span>
            <span className="text-xs text-text-muted">Plan Adopción Temprana</span>
          </div>
        </div>
      </section>

      {/* ===================== QUALITY GRADES ===================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-border">
          <div>
            <span className="text-xs font-mono uppercase text-primary tracking-wider">
              ESTÁNDAR TÉCNICO DE CALIDAD
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text mt-1">
              Clasificación Estandarizada por Grados
            </h2>
            <p className="text-xs sm:text-sm text-text-dim mt-1">
              4 categorías técnicas con inspección física, térmica y eléctrica obligatoria.
            </p>
          </div>
          <Link href="/marketplace">
            <Button variant="ghost" size="sm" className="text-xs text-primary gap-1">
              Ver catálogo por grado
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-bg-card border border-[#00E5A0]/40 space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <Badge variant="gradeA">Grado A</Badge>
              <CheckCircle2 className="w-5 h-5 text-[#00E5A0]" />
            </div>
            <h3 className="font-heading font-bold text-base text-text">
              {PLATFORM_CONFIG.grades.GRADO_A.name}
            </h3>
            <p className="text-xs text-text-dim leading-relaxed">
              {PLATFORM_CONFIG.grades.GRADO_A.description}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-bg-card border border-[#4FC3F7]/40 space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <Badge variant="gradeB">Grado B</Badge>
              <CheckCircle2 className="w-5 h-5 text-[#4FC3F7]" />
            </div>
            <h3 className="font-heading font-bold text-base text-text">
              {PLATFORM_CONFIG.grades.GRADO_B.name}
            </h3>
            <p className="text-xs text-text-dim leading-relaxed">
              {PLATFORM_CONFIG.grades.GRADO_B.description}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-bg-card border border-[#FFB627]/40 space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <Badge variant="gradeC">Grado C</Badge>
              <Wrench className="w-5 h-5 text-[#FFB627]" />
            </div>
            <h3 className="font-heading font-bold text-base text-text">
              {PLATFORM_CONFIG.grades.GRADO_C.name}
            </h3>
            <p className="text-xs text-text-dim leading-relaxed">
              {PLATFORM_CONFIG.grades.GRADO_C.description}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-bg-card border border-border-strong space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <Badge variant="gradeR">Repuestos</Badge>
              <Cpu className="w-5 h-5 text-text-muted" />
            </div>
            <h3 className="font-heading font-bold text-base text-text">
              {PLATFORM_CONFIG.grades.REPUESTOS.name}
            </h3>
            <p className="text-xs text-text-dim leading-relaxed">
              {PLATFORM_CONFIG.grades.REPUESTOS.description}
            </p>
          </div>
        </div>
      </section>

      {/* ===================== FEATURED PRODUCTS VITRINA ===================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-border">
          <div>
            <span className="text-xs font-mono uppercase text-accent tracking-wider">
              HARDWARE TESTEADO
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text mt-1">
              Componentes Destacados en Cartagena
            </h2>
            <p className="text-xs sm:text-sm text-text-dim mt-1">
              Piezas reacondicionadas con informe técnico descargable y entrega local segura.
            </p>
          </div>
          <Link href="/marketplace">
            <Button variant="default" size="sm" className="font-semibold text-xs">
              Ver todos ({products.length})
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredProducts.map((p) => {
            const workshop = workshops.find((w) => w.id === p.workshopId);
            return <ProductCard key={p.id} product={p} workshop={workshop} />;
          })}
        </div>
      </section>

      {/* ===================== 4 TECHNICAL SERVICES ===================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-border">
          <div>
            <span className="text-xs font-mono uppercase text-primary tracking-wider">
              SERVICIOS CON TARIFA FIJA
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text mt-1">
              Portafolio de Servicios Técnicos Locales
            </h2>
            <p className="text-xs sm:text-sm text-text-dim mt-1">
              Precios transparentes y mano de obra garantizada con custodia de pago Escrow.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="p-5 rounded-xl bg-bg-card border border-border hover:border-primary/40 transition-all flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-soft border border-primary/40 flex items-center justify-center shrink-0">
                  {getServiceIcon(svc.iconName)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-primary bg-primary-soft px-2 py-0.5 rounded">
                      {svc.code}
                    </span>
                    <h3 className="font-heading font-bold text-base text-text">
                      {svc.name}
                    </h3>
                  </div>
                  <p className="text-xs text-text-dim mt-1.5 leading-relaxed">
                    {svc.shortDescription}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="font-num text-base font-bold text-primary block">
                  {formatCOP(svc.fixedPrice)}
                </span>
                <span className="text-[10px] text-text-muted">Tarifa fija</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== FEATURED WORKSHOP SPOTLIGHT ===================== */}
      {featuredWorkshop && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="rounded-2xl bg-gradient-to-r from-bg-card via-surface to-bg-card border border-border-strong p-6 sm:p-8 relative overflow-hidden shadow-2xl">
            <div className="glow-primary -top-20 -right-20 opacity-30" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-6">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary-soft border-2 border-primary flex items-center justify-center font-heading font-bold text-2xl text-primary shrink-0">
                  {featuredWorkshop.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading text-xl sm:text-2xl font-bold text-text">
                      {featuredWorkshop.name}
                    </h3>
                    <Badge variant="verified">Escaparate Destacado</Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-text-dim">
                    {featuredWorkshop.technicianName} · Cartagena ({featuredWorkshop.neighborhood})
                  </p>
                  <div className="flex items-center gap-2 text-xs text-text-muted pt-1">
                    <span className="flex items-center gap-1 text-text font-semibold">
                      <Star className="w-3.5 h-3.5 text-[#FFB627] fill-[#FFB627]" />
                      <span>{featuredWorkshop.rating.toFixed(1)}</span>
                      <span className="font-normal text-text-muted">
                        ({featuredWorkshop.reviewCount} reseñas)
                      </span>
                    </span>
                    <span>·</span>
                    <span>{featuredWorkshop.completedJobs} trabajos certificados</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link href={`/taller/${featuredWorkshop.slug}`}>
                  <Button size="lg" className="font-bold text-xs h-11 px-5">
                    <span>Ver Escaparate Virtual</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
