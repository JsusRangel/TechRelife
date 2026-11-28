import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { dbGetApprovedWorkshops, dbGetPublicProducts } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Briefcase, ChevronRight, Cpu } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Escaparates Virtuales de Técnicos Verificados",
  description:
    "Directorio de talleres y laboratorios técnicos certificados en Cartagena (Centro, La Castellana, Pie de la Popa, Zona Universitaria).",
};

export default async function WorkshopsDirectoryPage() {
  const [workshops, products] = await Promise.all([
    dbGetApprovedWorkshops(),
    dbGetPublicProducts(),
  ]);

  return (
    <div className="relative min-h-screen py-10">
      <div className="grid-bg opacity-40" />
      <div className="glow-primary -top-20 right-10 opacity-30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <Badge variant="verified">Red de Confianza Local</Badge>
              <span className="text-xs font-mono text-text-muted">Cartagena de Indias</span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text">
              Escaparates Virtuales de Técnicos
            </h1>
            <p className="text-sm text-text-dim">
              Talleres con banco de pruebas propio y calificación comunitaria. Cada técnico
              ofrece vitrina de componentes probados y portafolio de servicios con custodia
              Escrow (48–72h).
            </p>
          </div>
          <Link href="/registrar-taller">
            <Button variant="neonOutline" size="sm" className="text-xs font-bold">
              ¿Tienes un taller? Regístrate aquí
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workshops.map((w) => {
            const workshopProducts = products.filter((p) => p.workshopId === w.id);
            return (
              <div
                key={w.id}
                className="group rounded-2xl bg-bg-card border border-border hover:border-primary/50 transition-all p-6 flex flex-col justify-between space-y-4 hover:shadow-[0_10px_35px_rgba(0,0,0,0.5)]"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-xl bg-primary-soft border border-primary/40 flex items-center justify-center font-heading font-bold text-lg text-primary">
                        {w.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-heading font-bold text-lg text-text group-hover:text-primary transition-colors">
                            {w.name}
                          </h3>
                          <Badge variant="verified" className="text-[10px] py-0">
                            Verificado
                          </Badge>
                        </div>
                        <p className="text-xs text-text-dim mt-0.5">{w.technicianName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 font-bold text-xs text-text bg-surface px-2 py-1 rounded border border-border">
                      <Star className="w-3.5 h-3.5 text-[#FFB627] fill-[#FFB627]" />
                      <span>{w.rating.toFixed(1)}</span>
                      <span className="text-text-muted font-normal">
                        ({w.reviewCount})
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-text-dim line-clamp-2 leading-relaxed">
                    {w.bio}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted pt-2 border-t border-border">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-accent" />
                      <span>Cartagena · {w.neighborhood}</span>
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-text-muted" />
                      <span>{w.completedJobs} trabajos</span>
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-primary font-mono">
                      <Cpu className="w-3.5 h-3.5" />
                      <span>{workshopProducts.length} en vitrina</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {w.specialties.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] px-2 py-0.5 rounded bg-surface border border-border text-text-muted"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-text-muted truncate">
                    {w.address}
                  </span>
                  <Link href={`/taller/${w.slug}`}>
                    <Button variant="default" size="sm" className="text-xs font-semibold">
                      <span>Ver Escaparate</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
