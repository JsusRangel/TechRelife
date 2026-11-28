"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product, TechnicalService, Workshop } from "@/types/domain";
import { formatCOP, formatDistance } from "@/lib/formatters";
import { useCart } from "@/context/cart-context";
import { trackEvent } from "@/lib/analytics";
import {
  getProductBySlug,
  getWorkshopById,
  getTechnicalServicesByWorkshop,
} from "@/services/catalog.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ShieldCheck,
  CheckCircle2,
  Activity,
  Cpu,
  Tv2,
  MemoryStick,
  CircuitBoard,
  HardDrive,
  Zap,
  MapPin,
  Store,
  Printer,
  ShoppingBag,
  Wrench,
  ArrowLeft,
  Lock,
  Check,
  Share2,
  MessageCircle,
} from "lucide-react";

interface ProductDetailViewProps {
  slug: string;
}

export function ProductDetailView({ slug }: ProductDetailViewProps) {
  const router = useRouter();
  const { addProduct, addService, setIsOpen } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [services, setServices] = useState<TechnicalService[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadData() {
      const p = await getProductBySlug(slug);
      setProduct(p);
      if (p) {
        trackEvent("view_item", {
          productId: p.id,
          title: p.title,
          price: p.price,
          grade: p.grade,
        });
        const ws = await getWorkshopById(p.workshopId);
        setWorkshop(ws);
        if (ws) {
          const svcs = await getTechnicalServicesByWorkshop(ws);
          setServices(svcs);
          const defaultSvc = svcs.find((s) => s.code === "S3") || svcs[0];
          if (defaultSvc) setSelectedServiceId(defaultSvc.id);
        }
      }
      setLoading(false);
    }
    loadData();
  }, [slug]);

  const handlePrintCertificate = () => {
    window.print();
  };

  const handleBuyNow = () => {
    if (!product || !workshop || product.stock <= 0) return;
    addProduct(product, workshop.name);
    trackEvent("add_to_cart", { productId: product.id, price: product.price, flow: "buy_now" });
    router.push("/checkout");
  };

  const handleAddWithInstallation = () => {
    if (!product || !workshop || product.stock <= 0) return;
    addProduct(product, workshop.name);
    const chosenService =
      services.find((s) => s.id === selectedServiceId) || services[0];
    if (chosenService) {
      addService(chosenService, workshop);
    }
    trackEvent("add_to_cart", {
      productId: product.id,
      price: product.price,
      bundledService: chosenService?.name || "none",
    });
    setIsOpen(true);
  };

  const handleAddOnlyProduct = () => {
    if (!product || !workshop || product.stock <= 0) return;
    addProduct(product, workshop.name);
    trackEvent("add_to_cart", { productId: product.id, price: product.price });
    setIsOpen(true);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-4xl text-center space-y-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-text-muted">Cargando ficha técnica del hardware...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl text-center space-y-5">
        <Cpu className="w-12 h-12 text-text-muted mx-auto opacity-40" />
        <h1 className="text-2xl font-heading font-bold text-text">
          Componente no encontrado
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">
          No se encontró el hardware especificado con la ruta &ldquo;{slug}&rdquo;.
        </p>
        <Link href="/marketplace">
          <Button variant="default" size="sm">
            Volver al Marketplace
          </Button>
        </Link>
      </div>
    );
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "procesadores":
        return <Cpu className="w-16 h-16 text-primary" />;
      case "graficas":
        return <Tv2 className="w-16 h-16 text-accent" />;
      case "ram":
        return <MemoryStick className="w-16 h-16 text-primary" />;
      case "placas":
        return <CircuitBoard className="w-16 h-16 text-accent" />;
      case "almacenamiento":
        return <HardDrive className="w-16 h-16 text-warn" />;
      case "fuentes":
        return <Zap className="w-16 h-16 text-danger" />;
      default:
        return <Cpu className="w-16 h-16 text-primary" />;
    }
  };

  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case "GRADO_A":
        return <Badge variant="gradeA" className="text-xs px-2.5 py-0.5">Grado A · Excelente Estado</Badge>;
      case "GRADO_B":
        return <Badge variant="gradeB" className="text-xs px-2.5 py-0.5">Grado B · Buen Estado</Badge>;
      case "GRADO_C":
        return <Badge variant="gradeC" className="text-xs px-2.5 py-0.5">Grado C · Funcional</Badge>;
      case "REPUESTOS":
      default:
        return <Badge variant="gradeR" className="text-xs px-2.5 py-0.5">Repuestos / Extracción</Badge>;
    }
  };

  const selectedService = services.find((s) => s.id === selectedServiceId) || services[0];
  const whatsappUrl = workshop?.whatsapp
    ? `https://wa.me/${workshop.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
        `Hola ${workshop.name}, vi ${product.title} (${formatCOP(product.price)}) en TechRelife Cartagena y tengo una consulta técnica.`
      )}`
    : null;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    brand: { "@type": "Brand", name: product.brand },
    description: `${product.model} — ${product.grade.replace("_", " ")} verificado en Cartagena con garantía Escrow 48–72h.`,
    offers: {
      "@type": "Offer",
      priceCurrency: "COP",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/RefurbishedCondition",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <style jsx global>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          header, footer, nav, button, .no-print {
            display: none !important;
          }
          .printable-certificate {
            display: block !important;
            border: 2px solid #000 !important;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 24px !important;
            margin: 0 !important;
            box-shadow: none !important;
          }
          .printable-certificate * {
            color: #000000 !important;
            border-color: #cccccc !important;
          }
          .certificate-badge {
            border: 1px solid #000 !important;
            font-weight: bold !important;
          }
        }
      `}</style>

      <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8 no-print">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al Marketplace</span>
          </Link>

          <div className="flex items-center gap-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    source: "product_detail",
                    productId: product.id,
                  })
                }
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs text-primary border-primary/40 hover:bg-primary-soft gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Consultar por WhatsApp</span>
                </Button>
              </a>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="text-xs text-text-dim hover:text-text gap-1.5"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-primary" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{copied ? "Enlace copiado" : "Compartir ficha"}</span>
            </Button>
          </div>
        </div>

        {/* Top Product Presentation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-8 rounded-2xl bg-bg-card border border-border flex flex-col items-center justify-center text-center relative overflow-hidden group">
              <div className="glow-primary opacity-20 -top-16 -left-16" />
              <div className="w-32 h-32 rounded-2xl bg-bg border border-border flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-inner">
                {getCategoryIcon(product.category)}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                {getGradeBadge(product.grade)}
                {product.socket && (
                  <span className="font-mono text-xs text-text-dim bg-surface px-2 py-0.5 rounded border border-border">
                    {product.socket}
                  </span>
                )}
              </div>
              <span className="text-xs font-mono text-text-muted uppercase tracking-wider">
                {product.brand} · {product.model}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-bg-card border border-primary/30 space-y-2">
              <div className="flex items-center gap-2 text-primary text-xs font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Garantía de Custodia Escrow 48–72h</span>
              </div>
              <p className="text-[11px] text-text-dim leading-relaxed">
                Tus fondos permanecen retenidos hasta que recibes y pruebas el componente en tu equipo. Respaldado por el Estatuto del Consumidor (Ley 1480).
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase font-mono tracking-wider text-text-muted">
                  {product.brand}
                </span>
                <span>·</span>
                <span className="text-xs text-text-dim capitalize">{product.category}</span>
                <span>·</span>
                <span className="text-xs text-accent font-mono flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Cartagena ({formatDistance(product.distanceKm)})
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text leading-tight">
                {product.title}
              </h1>

              <div className="pt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-num text-3xl font-bold text-primary">
                  {formatCOP(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="font-num text-sm text-text-muted line-through">
                    {formatCOP(product.originalPrice)}
                  </span>
                )}
                <span
                  className={`text-xs font-mono ml-2 ${
                    product.stock > 0 ? "text-text-dim" : "text-danger font-bold"
                  }`}
                >
                  {product.stock > 0
                    ? `(Stock: ${product.stock} ${product.stock === 1 ? "unidad" : "unidades"})`
                    : "(Agotado)"}
                </span>
              </div>
            </div>

            <Separator className="bg-border" />

            {/* Workshop summary pill */}
            {workshop && (
              <div className="p-3.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-bg border border-border flex items-center justify-center font-bold text-xs text-primary">
                    <Store className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-text truncate">
                        {workshop.name}
                      </span>
                      {workshop.isVerified && (
                        <Badge variant="verified" className="text-[9px] px-1 py-0 h-4">
                          Verificado
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-text-dim truncate">
                      {workshop.technicianName} · {workshop.neighborhood}
                    </p>
                  </div>
                </div>

                <Link href={`/taller/${workshop.slug}`}>
                  <Button variant="outline" size="sm" className="h-8 text-xs shrink-0">
                    Ver Taller
                  </Button>
                </Link>
              </div>
            )}

            {/* Action Buttons: US-08 & US-16 Purchase Flows */}
            <div className="space-y-3 pt-1">
              <Button
                variant="default"
                size="lg"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="w-full h-12 text-sm font-bold gap-2 tracking-wide"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {product.stock > 0
                    ? "Comprar Ahora con Custodia Escrow"
                    : "Sin stock disponible"}
                </span>
              </Button>

              {/* Selectable Symbiosis Service Bundle (US-16) */}
              {services.length > 0 && product.stock > 0 && (
                <div className="p-3.5 rounded-xl bg-surface border border-accent/30 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-text flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-accent" />
                      Compra Unificada: Componente + Servicio Técnico
                    </span>
                    <span className="font-num text-xs font-bold text-accent">
                      + {formatCOP(selectedService?.fixedPrice || 0)}
                    </span>
                  </div>
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full bg-bg border border-border rounded-md p-2 text-xs text-text"
                  >
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.code} · {svc.name} — Tarifa fija {formatCOP(svc.fixedPrice)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  variant="accent"
                  size="default"
                  disabled={product.stock <= 0 || services.length === 0}
                  onClick={handleAddWithInstallation}
                  className="h-11 text-xs font-bold gap-2 text-bg"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Añadir con Servicio Seleccionado</span>
                </Button>

                <Button
                  variant="outline"
                  size="default"
                  disabled={product.stock <= 0}
                  onClick={handleAddOnlyProduct}
                  className="h-11 text-xs gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-primary" />
                  <span>Añadir Solo Componente</span>
                </Button>
              </div>
            </div>

            {/* Technical Specifications Table */}
            <div className="p-4 rounded-xl bg-bg-card border border-border space-y-3">
              <h3 className="text-xs font-heading font-bold text-text uppercase tracking-wider">
                Ficha Técnica de Especificaciones
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="p-2 rounded bg-surface border border-border/60">
                    <span className="text-[10px] text-text-dim block">{key}</span>
                    <span className="text-text font-semibold truncate block mt-0.5">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Technical Health Certificate Printable Section (US-08) */}
        <div className="p-6 rounded-2xl bg-bg-card border-2 border-primary/40 shadow-xl space-y-5 printable-certificate">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                <h2 className="text-base font-heading font-bold text-text uppercase tracking-wider">
                  Certificado Técnico de Salud y Banco de Pruebas
                </h2>
              </div>
              <p className="text-xs text-text-dim">
                Emitido por laboratorio certificado TechRelife · Protocolo de verificación estandarizado
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handlePrintCertificate}
              className="gap-2 text-xs text-primary border-primary/40 hover:bg-primary-soft no-print"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Certificado (PDF)</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-surface border border-border text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-text-dim tracking-wider">
                Puntaje Global de Salud
              </span>
              <div className="font-num text-3xl font-bold text-primary">
                {product.healthReport.score}%
              </div>
              <span className="text-[10px] text-text-muted">Calibración 100% Funcional</span>
            </div>

            <div className="p-4 rounded-xl bg-surface border border-border text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-text-dim tracking-wider">
                Grado Asignado
              </span>
              <div className="font-mono text-base font-bold text-text mt-1">
                {product.grade.replace("_", " ")}
              </div>
              <span className="text-[10px] text-text-muted">Inspección Estética y Mecánica</span>
            </div>

            <div className="p-4 rounded-xl bg-surface border border-border text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-text-dim tracking-wider">
                Taller Certificador
              </span>
              <div className="font-semibold text-xs text-text mt-1 truncate">
                {workshop?.name || "Taller Oficial TechRelife"}
              </div>
              <span className="text-[10px] text-text-muted">Sello «Técnico Verificado»</span>
            </div>

            <div className="p-4 rounded-xl bg-surface border border-border text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-text-dim tracking-wider">
                Fecha del Test
              </span>
              <div className="font-mono text-xs font-semibold text-text mt-1">
                {new Date(product.healthReport.testedAt).toLocaleDateString("es-CO", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </div>
              <span className="text-[10px] text-text-muted">Banco de Pruebas Cartagena</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="p-3.5 rounded-lg bg-surface border border-border space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-text">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  1. Test de Estrés Térmico (Curvas bajo carga continua)
                </span>
                <Badge variant="escrow" className="text-[9px] certificate-badge">
                  Aprobado
                </Badge>
              </div>
              <p className="text-xs text-text-dim pl-5">{product.healthReport.thermalTest}</p>
            </div>

            <div className="p-3.5 rounded-lg bg-surface border border-border space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-text">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  2. Test Eléctrico (Voltajes de rizado y estabilidad)
                </span>
                <Badge variant="escrow" className="text-[9px] certificate-badge">
                  Aprobado
                </Badge>
              </div>
              <p className="text-xs text-text-dim pl-5">
                {product.healthReport.electricalTest}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-surface border border-border space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-text">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  3. Integridad de Pines y Contactos (Ausencia de salinidad marina)
                </span>
                <Badge variant="escrow" className="text-[9px] certificate-badge">
                  Aprobado
                </Badge>
              </div>
              <p className="text-xs text-text-dim pl-5">{product.healthReport.pinsStatus}</p>
            </div>

            {product.healthReport.notes && (
              <p className="text-[11px] text-text-muted italic pt-1 pl-1">
                Nota del técnico certificador: &ldquo;{product.healthReport.notes}&rdquo;
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
