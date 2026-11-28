"use client";

import React, { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Product, Workshop } from "@/types/domain";
import { formatCOP, formatDistance } from "@/lib/formatters";
import { useCart } from "@/context/cart-context";
import { trackEvent } from "@/lib/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Cpu,
  Tv2,
  MemoryStick,
  CircuitBoard,
  HardDrive,
  Zap,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Activity,
  Plus,
  Eye,
  Store,
  ChevronRight,
} from "lucide-react";

interface ProductCardProps {
  product: Product;
  workshop?: Workshop | null;
}

const emptySubscribe = () => () => {};

export function ProductCard({ product, workshop }: ProductCardProps) {
  const { addProduct } = useCart();
  const [showHealthModal, setShowHealthModal] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "procesadores":
        return <Cpu className="w-8 h-8 text-primary" />;
      case "graficas":
        return <Tv2 className="w-8 h-8 text-accent" />;
      case "ram":
        return <MemoryStick className="w-8 h-8 text-primary" />;
      case "placas":
        return <CircuitBoard className="w-8 h-8 text-accent" />;
      case "almacenamiento":
        return <HardDrive className="w-8 h-8 text-[#FFB627]" />;
      case "fuentes":
        return <Zap className="w-8 h-8 text-[#FF5A6A]" />;
      default:
        return <Cpu className="w-8 h-8 text-primary" />;
    }
  };

  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case "GRADO_A":
        return (
          <Badge variant="gradeA" className="text-[10px] px-2 py-0.5">
            Grado A
          </Badge>
        );
      case "GRADO_B":
        return (
          <Badge variant="gradeB" className="text-[10px] px-2 py-0.5">
            Grado B
          </Badge>
        );
      case "GRADO_C":
        return (
          <Badge variant="gradeC" className="text-[10px] px-2 py-0.5">
            Grado C
          </Badge>
        );
      case "REPUESTOS":
      default:
        return (
          <Badge variant="gradeR" className="text-[10px] px-2 py-0.5">
            Repuestos
          </Badge>
        );
    }
  };

  const workshopName = workshop ? workshop.name : "Taller Certificado";
  const workshopSlug = workshop ? workshop.slug : "rangel-tech";

  return (
    <>
      <div className="group relative rounded-xl bg-bg-card border border-border hover:border-border-strong hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)] transition-all flex flex-col justify-between overflow-hidden">
        {/* Subtle top indicator */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="p-4 space-y-3.5">
          {/* Top row: Grade badge, Socket, Distance */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {getGradeBadge(product.grade)}
              {product.socket && (
                <span className="font-mono text-[10px] text-text-muted bg-surface px-1.5 py-0.5 rounded border border-border">
                  {product.socket}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-mono text-text-muted">
              <MapPin className="w-3 h-3 text-accent" />
              <span>{formatDistance(product.distanceKm)}</span>
            </div>
          </div>

          {/* Product Icon & Title & Brand */}
          <div className="flex items-start gap-3">
            <div className="w-14 h-14 rounded-lg bg-bg border border-border flex items-center justify-center shrink-0 group-hover:border-primary/40 group-hover:scale-105 transition-all">
              {getCategoryIcon(product.category)}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] uppercase font-mono tracking-wider text-text-muted">
                {product.brand}
              </span>
              <Link href={`/producto/${product.slug}`} className="block">
                <h3 className="font-heading font-bold text-sm text-text leading-snug truncate group-hover:text-primary transition-colors">
                  {product.title}
                </h3>
              </Link>
              <p className="text-[11px] text-text-dim truncate mt-0.5">
                {product.model}
              </p>
            </div>
          </div>

          {/* Workshop badge & Health score pill */}
          <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
            <Link
              href={`/taller/${workshopSlug}`}
              className="flex items-center gap-1 text-[11px] text-text-dim hover:text-primary transition-colors truncate max-w-[160px]"
            >
              <Store className="w-3 h-3 text-primary shrink-0" />
              <span className="truncate">{workshopName}</span>
            </Link>

            <button
              onClick={() => setShowHealthModal(true)}
              className="flex items-center gap-1 text-[11px] font-mono text-primary bg-primary-soft hover:bg-primary/20 px-1.5 py-0.5 rounded border border-primary/30 transition-colors"
              title="Ver reporte de pruebas térmicas y eléctricas"
            >
              <Activity className="w-3 h-3" />
              <span>{product.healthReport.score}% Salud</span>
            </button>
          </div>
        </div>

        {/* Footer: Price in JetBrains Mono + Actions */}
        <div className="p-3.5 bg-surface/60 border-t border-border flex items-center justify-between gap-2">
          <div>
            <div className="font-num text-base font-bold text-primary">
              {formatCOP(product.price)}
            </div>
            {product.originalPrice && (
              <div className="font-num text-[10px] text-text-faint line-through -mt-1">
                {formatCOP(product.originalPrice)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Link href={`/producto/${product.slug}`}>
              <Button
                variant="secondary"
                size="sm"
                className="h-8 px-2.5 text-xs text-text-dim hover:text-text"
              >
                <Eye className="w-3.5 h-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Detalles</span>
              </Button>
            </Link>

            <Button
              variant="default"
              size="sm"
              className="h-8 px-3 text-xs font-semibold"
              onClick={() => {
                addProduct(product, workshopName);
                trackEvent("add_to_cart", { productId: product.id, price: product.price, source: "card" });
              }}
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Añadir
            </Button>
          </div>
        </div>
      </div>

      {/* Health Report & Specs Modal / Dialog */}
      {mounted &&
        showHealthModal &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-lg rounded-xl bg-bg-card border border-border-strong p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    {getGradeBadge(product.grade)}
                    <span className="font-mono text-xs text-text-muted">
                      {product.brand} · {product.category}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-lg text-text mt-1">
                    {product.title}
                  </h3>
                  <p className="text-xs text-text-dim">{product.model}</p>
                </div>

                <div className="text-right">
                  <span className="font-num text-lg font-bold text-primary">
                    {formatCOP(product.price)}
                  </span>
                  <p className="text-[10px] text-text-muted">Garantía Escrow 48-72h</p>
                </div>
              </div>

              {/* Health Report Box */}
              <div className="p-4 rounded-lg bg-surface border border-primary/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    <span className="font-heading font-semibold text-sm text-text">
                      Certificado de Salud Técnica
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary-soft text-primary border border-primary">
                    Score {product.healthReport.score} / 100
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs">
                  <div className="p-2 rounded bg-bg border border-border">
                    <span className="font-semibold text-text-dim block">
                      Prueba Térmica:
                    </span>
                    <span className="text-text">{product.healthReport.thermalTest}</span>
                  </div>
                  <div className="p-2 rounded bg-bg border border-border">
                    <span className="font-semibold text-text-dim block">
                      Prueba Eléctrica y Voltajes:
                    </span>
                    <span className="text-text">{product.healthReport.electricalTest}</span>
                  </div>
                  <div className="p-2 rounded bg-bg border border-border">
                    <span className="font-semibold text-text-dim block">
                      Estado Físico / Pines / Contactos:
                    </span>
                    <span className="text-text">{product.healthReport.pinsStatus}</span>
                  </div>
                </div>

                {product.healthReport.notes && (
                  <p className="text-[11px] text-text-dim italic">
                    * Observación del técnico: {product.healthReport.notes}
                  </p>
                )}

                <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-text-muted">
                  <span>Inspeccionado en: {workshopName}</span>
                  <span>Fecha: {product.healthReport.testedAt}</span>
                </div>
              </div>

              {/* Hardware Specifications */}
              <div className="space-y-2">
                <h4 className="font-heading font-semibold text-xs text-text-dim uppercase tracking-wider">
                  Especificaciones Técnicas
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div
                      key={key}
                      className="p-2 rounded bg-surface/50 border border-border flex flex-col"
                    >
                      <span className="text-text-muted text-[10px]">{key}</span>
                      <span className="font-mono text-text font-medium">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Escrow note */}
              <div className="p-2.5 rounded bg-bg-elev border border-border flex items-center gap-2 text-xs text-text-dim">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>
                  Compra protegida: Si no coincide con este informe, abres disputa y recibes reembolso del 100%.
                </span>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHealthModal(false)}
                >
                  Cerrar
                </Button>

                <div className="flex items-center gap-2">
                  <Link href={`/taller/${workshopSlug}`}>
                    <Button variant="secondary" size="sm">
                      Ir al taller
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      addProduct(product, workshopName);
                      trackEvent("add_to_cart", { productId: product.id, price: product.price, source: "health_modal" });
                      setShowHealthModal(false);
                    }}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Añadir al Carrito
                  </Button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
