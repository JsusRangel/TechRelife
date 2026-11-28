"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { formatCOP } from "@/lib/formatters";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ShieldCheck,
  Store,
  MapPin,
  Truck,
  Cpu,
  Wrench,
  CheckCircle2,
} from "lucide-react";

export function CartSheet() {
  const router = useRouter();
  const {
    items,
    isOpen,
    setIsOpen,
    removeItem,
    updateQuantity,
    subtotal,
    shippingCost,
    total,
    selectedDeliveryMethod,
    setSelectedDeliveryMethod,
    safePointId,
    setSafePointId,
    suggestedServices,
    addService,
  } = useCart();

  const getDeliveryIcon = (iconName: string) => {
    switch (iconName) {
      case "Store":
        return <Store className="h-4 w-4 text-primary" />;
      case "MapPin":
        return <MapPin className="h-4 w-4 text-accent" />;
      case "Truck":
        return <Truck className="h-4 w-4 text-[#FFB627]" />;
      default:
        return <MapPin className="h-4 w-4" />;
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md bg-bg-card border-l border-border-strong flex flex-col p-0 text-text"
      >
        {/* Header */}
        <SheetHeader className="p-5 border-b border-border bg-bg-elev/80 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-soft border border-primary/40 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-primary" />
              </div>
              <div>
                <SheetTitle className="text-base font-bold text-text">
                  Carrito Protegido
                </SheetTitle>
                <p className="text-xs text-text-muted">
                  Custodia Escrow 48–72h garantizada
                </p>
              </div>
            </div>
            <Badge variant="escrow" className="gap-1 text-[10px]">
              <ShieldCheck className="w-3 h-3 text-primary" />
              Escrow Activo
            </Badge>
          </div>
        </SheetHeader>

        {/* Content / Items list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted">
                <ShoppingBag className="w-8 h-8 opacity-40" />
              </div>
              <div>
                <h4 className="font-semibold text-text text-sm">
                  Tu carrito está vacío
                </h4>
                <p className="text-xs text-text-dim max-w-xs mt-1">
                  Explora hardware testeado o agenda un servicio técnico con garantía en Cartagena.
                </p>
              </div>
              <Button
                variant="default"
                size="sm"
                className="mt-2"
                onClick={() => setIsOpen(false)}
              >
                Explorar Marketplace
              </Button>
            </div>
          ) : (
            <>
              {/* Product & Service Cards */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-surface border border-border hover:border-border-strong transition-all space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-md bg-bg border border-border flex items-center justify-center shrink-0">
                          {item.type === "product" ? (
                            <Cpu className="w-5 h-5 text-text-muted" />
                          ) : (
                            <Wrench className="w-5 h-5 text-accent" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-semibold text-text truncate">
                            {item.product?.title || item.service?.name}
                          </h4>
                          <p className="text-[11px] text-text-muted truncate">
                            {item.workshopName}
                          </p>
                          {item.product && (
                            <div className="mt-1 flex items-center gap-1.5">
                              <Badge
                                variant={
                                  item.product.grade === "GRADO_A"
                                    ? "gradeA"
                                    : item.product.grade === "GRADO_B"
                                    ? "gradeB"
                                    : item.product.grade === "GRADO_C"
                                    ? "gradeC"
                                    : "gradeR"
                                }
                                className="text-[9px] px-1.5 py-0 h-4"
                              >
                                {item.product.grade.replace("_", " ")}
                              </Badge>
                              {item.product.socket && (
                                <span className="text-[10px] text-text-dim font-mono">
                                  {item.product.socket}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-text-muted hover:text-danger hover:bg-danger/10"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-border/50">
                      <span className="font-num text-xs font-bold text-primary">
                        {formatCOP(item.unitPrice * item.quantity)}
                      </span>

                      {item.type === "product" && (
                        <div className="flex items-center gap-1 bg-bg-card rounded border border-border px-1 py-0.5">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:text-primary transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-num text-xs px-2 font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:text-primary transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery method selector */}
              {items.some((i) => i.type === "product") && (
                <div className="pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-dim mb-2">
                    Modalidad de Entrega en Cartagena
                  </h4>
                  <div className="space-y-2">
                    {PLATFORM_CONFIG.deliveryMethods.map((method) => {
                      const isSelected = selectedDeliveryMethod.id === method.id;
                      return (
                        <div
                          key={method.id}
                          onClick={() => setSelectedDeliveryMethod(method)}
                          className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all flex flex-col gap-2 ${
                            isSelected
                              ? "bg-primary-soft/40 border-primary shadow-[0_0_12px_rgba(0,229,160,0.1)]"
                              : "bg-surface border-border hover:border-border-strong"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5">{getDeliveryIcon(method.icon)}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-text">
                                  {method.title}
                                </span>
                                <span className="font-num text-xs font-bold text-primary">
                                  {method.cost === 0 ? "Gratis" : formatCOP(method.cost)}
                                </span>
                              </div>
                              <p className="text-[11px] text-text-dim leading-snug mt-0.5">
                                {method.description}
                              </p>
                            </div>
                          </div>

                          {/* Safe meeting point sub-selector */}
                          {isSelected && method.id === "safe-meeting-point" && (
                            <div
                              className="mt-1 pt-2 border-t border-border/60 space-y-1.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <label className="text-[10px] font-bold text-text-dim uppercase tracking-wider block">
                                Punto neutral en Cartagena:
                              </label>
                              <select
                                value={safePointId || ""}
                                onChange={(e) => setSafePointId(e.target.value)}
                                className="w-full bg-bg border border-border text-xs rounded p-1.5 text-text focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                              >
                                {PLATFORM_CONFIG.safeMeetingPoints.map((sp) => (
                                  <option key={sp.id} value={sp.id}>
                                    {sp.name} — {sp.neighborhood}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Symbiosis Product + Service Recommendations */}
              {suggestedServices.length > 0 && (
                <div className="p-3 rounded-lg bg-surface/80 border border-primary/20 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-primary" />
                      <span className="text-xs font-bold text-text">
                        Servicios del mismo taller
                      </span>
                    </div>
                    <Badge variant="accent" className="text-[9px] px-1.5 py-0 h-4">
                      Simbiosis
                    </Badge>
                  </div>
                  <p className="text-[11px] text-text-muted leading-tight">
                    Agrega instalación o diagnóstico con el técnico verificado antes del envío o recolección.
                  </p>
                  <div className="space-y-2 pt-1">
                    {suggestedServices.slice(0, 2).map(({ service, workshop }) => (
                      <div
                        key={service.id}
                        className="p-2.5 rounded-md bg-bg border border-border flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-text truncate">
                            {service.name}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-text-dim">
                            <span className="truncate">{workshop.name}</span>
                            <span>·</span>
                            <span className="font-num text-primary font-bold">
                              {formatCOP(service.fixedPrice)}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-xs text-primary border-primary/40 hover:bg-primary-soft shrink-0 gap-1"
                          onClick={() => addService(service, workshop)}
                        >
                          <Plus className="w-3 h-3" />
                          <span>Añadir</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Escrow Guarantee Notice Box */}
              <div className="p-3 rounded-lg bg-bg-elev border border-primary/30 space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-bold text-text">
                    Ventana de Custodia Escrow 48–72h
                  </span>
                </div>
                <p className="text-[11px] text-text-dim leading-relaxed">
                  Tu dinero no se libera al vendedor hasta que recibes y pruebas el
                  hardware durante 48 a 72 horas. Si hay fallas térmicas o discrepancias,
                  abres disputa con un clic.
                </p>
                <div className="flex items-center gap-3 pt-1 text-[10px] text-[#00E5A0]">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Cero riesgo de estafa
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Soporte local
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer with totals & checkout */}
        {items.length > 0 && (
          <div className="p-5 border-t border-border bg-bg-elev/90 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-text-dim">
                <span>Subtotal componentes/servicios:</span>
                <span className="font-num text-text font-medium">
                  {formatCOP(subtotal)}
                </span>
              </div>
              {shippingCost > 0 && (
                <div className="flex justify-between text-text-dim">
                  <span>Entrega ({selectedDeliveryMethod.title}):</span>
                  <span className="font-num text-text font-medium">
                    {formatCOP(shippingCost)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-text-dim">
                <span>Protección y custodia Escrow:</span>
                <span className="font-mono text-primary font-semibold">
                  Incluida ($ 0 COP)
                </span>
              </div>
              <Separator className="my-2 bg-border" />
              <div className="flex justify-between items-baseline pt-1">
                <span className="text-sm font-bold text-text">Total a pagar:</span>
                <span className="font-num text-lg font-bold text-primary">
                  {formatCOP(total)}
                </span>
              </div>
            </div>

            <Button
              className="w-full text-sm font-bold tracking-wide"
              size="lg"
              onClick={() => {
                setIsOpen(false);
                router.push("/checkout");
              }}
            >
              Comprar con Custodia Escrow
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
