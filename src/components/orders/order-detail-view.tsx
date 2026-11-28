"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Order, EscrowStatus, DualReview } from "@/types/domain";
import { formatCOP } from "@/lib/formatters";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import {
  getOrderById,
  transitionEscrowStatus,
  submitDualReview,
} from "@/services/order.service";
import { DualReviewModal } from "@/components/orders/dual-review-modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Lock,
  Store,
  Cpu,
  Wrench,
  Copy,
  Check,
  ArrowLeft,
  Star,
  XCircle,
  RotateCcw,
} from "lucide-react";

interface OrderDetailViewProps {
  orderId: string;
}

export function OrderDetailView({ orderId }: OrderDetailViewProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);

  // Simulation controls state
  const [inputCode, setInputCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("");
  const [showDisputeInput, setShowDisputeInput] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Countdown timer for 48h
  const [timeLeft, setTimeLeft] = useState<string>("47h 59m 59s");

  useEffect(() => {
    async function loadOrder() {
      const found = await getOrderById(orderId);
      setOrder(found);
      setLoading(false);
    }
    loadOrder();
  }, [orderId]);

  useEffect(() => {
    if (!order?.deliveredAt || order.escrowStatus !== "DELIVERED_TESTING") return;

    const interval = setInterval(() => {
      const deliveredTime = new Date(order.deliveredAt!).getTime();
      const endTime = deliveredTime + 48 * 60 * 60 * 1000;
      const now = Date.now();
      const diff = Math.max(0, endTime - now);

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(
        `${hours.toString().padStart(2, "0")}h ${minutes
          .toString()
          .padStart(2, "0")}m ${seconds.toString().padStart(2, "0")}s`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [order?.deliveredAt, order?.escrowStatus]);

  const copyEscrowCode = () => {
    if (!order) return;
    navigator.clipboard.writeText(order.escrowCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleConfirmBankPayment = async () => {
    if (!order) return;
    const updated = await transitionEscrowStatus(order.id, "PAID_IN_ESCROW");
    if (updated) setOrder(updated);
  };

  const handleRejectBankPayment = async () => {
    if (!order) return;
    const updated = await transitionEscrowStatus(order.id, "PAYMENT_REJECTED");
    if (updated) setOrder(updated);
  };

  const handleValidateCodeAndDeliver = async () => {
    setCodeError(null);
    if (!order) return;

    if (inputCode.trim() !== order.escrowCode) {
      setCodeError("El código ingresado no coincide con el código de validación de la orden.");
      return;
    }

    const updated = await transitionEscrowStatus(order.id, "DELIVERED_TESTING");
    if (updated) {
      setOrder(updated);
      setInputCode("");
    }
  };

  const handleConfirmAndRelease = async () => {
    if (!order) return;
    const updated = await transitionEscrowStatus(order.id, "RELEASED");
    if (updated) {
      setOrder(updated);
      setShowReviewModal(true);
    }
  };

  const handleOpenDispute = async () => {
    if (!order) return;
    const updated = await transitionEscrowStatus(order.id, "DISPUTED", {
      disputeReason: disputeReason.trim() || "Falla técnica en pruebas de carga térmica.",
    });
    if (updated) {
      setOrder(updated);
      setShowDisputeInput(false);
      setDisputeReason("");
    }
  };

  const handleResolveDispute = async () => {
    if (!order) return;
    const updated = await transitionEscrowStatus(order.id, "DELIVERED_TESTING");
    if (updated) setOrder(updated);
  };

  const handleRefundDispute = async () => {
    if (!order) return;
    const updated = await transitionEscrowStatus(order.id, "REFUNDED", {
      disputeResolution:
        "Reembolso del 100% aprobado al comprador tras verificación técnica de la disputa.",
    });
    if (updated) setOrder(updated);
  };

  const handleReviewSubmit = async (review: DualReview) => {
    if (!order) return;
    const updated = await submitDualReview(order.id, review);
    if (updated) setOrder(updated);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-4xl text-center space-y-4">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-text-muted">Cargando estado de la orden Escrow...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-2xl text-center space-y-6">
        <h1 className="text-2xl font-heading font-bold text-text">
          Orden no encontrada
        </h1>
        <p className="text-sm text-text-dim">
          No se encontró ninguna orden registrada con el identificador {orderId}.
        </p>
        <Link href="/mis-pedidos">
          <Button variant="default" size="sm">
            Ver Mis Pedidos
          </Button>
        </Link>
      </div>
    );
  }

  const getStatusBadge = (status: EscrowStatus) => {
    switch (status) {
      case "PENDING_PAYMENT":
        return (
          <Badge className="bg-[#FFB627]/15 text-[#FFB627] border-[#FFB627]/40 gap-1.5 px-3 py-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Pago Pendiente de Confirmación Bancaria</span>
          </Badge>
        );
      case "PAYMENT_REJECTED":
        return (
          <Badge className="bg-[#FF5A6A]/15 text-[#FF5A6A] border-[#FF5A6A]/40 gap-1.5 px-3 py-1">
            <XCircle className="w-3.5 h-3.5" />
            <span>Pago Rechazado</span>
          </Badge>
        );
      case "PAID_IN_ESCROW":
        return (
          <Badge className="bg-[#00E5A0]/15 text-[#00E5A0] border-[#00E5A0]/40 gap-1.5 px-3 py-1">
            <Lock className="w-3.5 h-3.5" />
            <span>Fondos en Custodia Neutral</span>
          </Badge>
        );
      case "DELIVERED_TESTING":
        return (
          <Badge className="bg-[#4FC3F7]/15 text-[#4FC3F7] border-[#4FC3F7]/40 gap-1.5 px-3 py-1">
            <Clock className="w-3.5 h-3.5" />
            <span>En Ventana de Prueba (48–72h)</span>
          </Badge>
        );
      case "RELEASED":
        return (
          <Badge className="bg-[#00E5A0]/20 text-[#00E5A0] border-[#00E5A0] gap-1.5 px-3 py-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Fondos Liberados al Técnico</span>
          </Badge>
        );
      case "DISPUTED":
        return (
          <Badge className="bg-[#FF5A6A]/15 text-[#FF5A6A] border-[#FF5A6A]/40 gap-1.5 px-3 py-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Fondos Congelados · Disputa Activa</span>
          </Badge>
        );
      case "REFUNDED":
        return (
          <Badge className="bg-[#4FC3F7]/15 text-[#4FC3F7] border-[#4FC3F7]/40 gap-1.5 px-3 py-1">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reembolsado al Comprador</span>
          </Badge>
        );
    }
  };

  const getTimelineStepState = (stepIndex: number) => {
    if (order.escrowStatus === "PENDING_PAYMENT") {
      return stepIndex === 1 ? "active" : "pending";
    }
    if (order.escrowStatus === "PAYMENT_REJECTED") {
      return stepIndex === 1 ? "disputed" : "pending";
    }
    if (
      (order.escrowStatus === "DISPUTED" || order.escrowStatus === "REFUNDED") &&
      stepIndex >= 4
    ) {
      return "disputed";
    }
    if (order.escrowStatus === "RELEASED") {
      return "completed";
    }
    if (order.escrowStatus === "DELIVERED_TESTING") {
      if (stepIndex <= 3) return "completed";
      if (stepIndex === 4) return "active";
      return "pending";
    }
    if (order.escrowStatus === "PAID_IN_ESCROW") {
      if (stepIndex <= 2) return "completed";
      if (stepIndex === 3) return "active";
      return "pending";
    }
    return "pending";
  };

  const firstProduct = order.items.find((i) => i.type === "PRODUCT");

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="space-y-1">
          <Link
            href="/mis-pedidos"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ver todos mis pedidos</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text font-mono">
              {order.id}
            </h1>
            {getStatusBadge(order.escrowStatus)}
          </div>
          <p className="text-xs text-text-dim">
            Creada el{" "}
            {new Date(order.createdAt).toLocaleDateString("es-CO", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            · Taller:{" "}
            <span className="text-text font-semibold">{order.workshopName}</span> · Ref:{" "}
            <span className="font-mono text-text-muted">{order.paymentReference}</span>
          </p>
        </div>

        {/* 6-Digit Escrow Code Pill */}
        {order.escrowStatus !== "PENDING_PAYMENT" &&
          order.escrowStatus !== "PAYMENT_REJECTED" && (
            <div className="p-3.5 rounded-xl bg-bg-card border border-primary/40 shadow-lg text-right sm:text-center space-y-1">
              <div className="text-[10px] uppercase font-bold tracking-wider text-text-dim">
                Código Escrow de Validación
              </div>
              <div className="flex items-center justify-end sm:justify-center gap-2">
                <span className="font-mono text-xl sm:text-2xl font-bold text-primary tracking-widest">
                  {order.escrowCode}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-text-muted hover:text-primary"
                  onClick={copyEscrowCode}
                  title="Copiar código"
                >
                  {copiedCode ? (
                    <Check className="w-4 h-4 text-primary" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-[10px] text-text-muted">
                {order.escrowStatus === "PAID_IN_ESCROW"
                  ? "Preséntalo al técnico al recibir el componente"
                  : "Código verificado para custodia"}
              </p>
            </div>
          )}
      </div>

      {/* 5-Step Escrow Timeline */}
      <div className="p-6 rounded-xl bg-bg-card border border-border space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-heading font-bold text-text uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Ciclo de Custodia Escrow TechRelife</span>
          </h2>
          <span className="text-[11px] text-text-muted">
            Ventana protegida: 48–72 horas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
          {PLATFORM_CONFIG.escrow.steps.map((step) => {
            const state = getTimelineStepState(step.step);
            return (
              <div
                key={step.step}
                className={`p-3 rounded-lg border transition-all text-left space-y-1.5 ${
                  state === "completed"
                    ? "bg-[#00E5A0]/10 border-[#00E5A0]/40 text-text"
                    : state === "active"
                    ? "bg-[#4FC3F7]/10 border-[#4FC3F7] shadow-[0_0_12px_rgba(79,195,247,0.2)] text-text"
                    : state === "disputed"
                    ? "bg-danger/10 border-danger/40 text-text"
                    : "bg-surface/40 border-border text-text-muted opacity-60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-text-dim">
                    0{step.step}
                  </span>
                  {state === "completed" ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                  ) : state === "active" ? (
                    <Clock className="w-3.5 h-3.5 text-accent animate-pulse" />
                  ) : state === "disputed" ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-danger" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-border" />
                  )}
                </div>
                <h4 className="text-xs font-semibold leading-tight">{step.title}</h4>
                <p className="text-[10px] leading-tight text-text-dim line-clamp-2">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Escrow Controls */}
      <div className="p-6 rounded-xl bg-bg-elev border-2 border-primary/50 shadow-xl space-y-4 relative overflow-hidden">
        <div className="glow-primary opacity-25 -top-24 -right-24" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge className="bg-primary text-bg font-bold font-mono text-[10px] px-2 py-0.5">
                Gestión de Custodia Escrow
              </Badge>
              <span className="text-xs text-text-dim">
                Controles de flujo en tiempo real
              </span>
            </div>
            <p className="text-xs text-text-dim">
              Controla las transiciones de pasarela bancaria, entrega presencial, ventana de prueba de 48–72h y arbitraje.
            </p>
          </div>
        </div>

        <Separator className="bg-border/60 relative z-10" />

        <div className="relative z-10 space-y-4">
          {/* State 0a: PENDING_PAYMENT */}
          {order.escrowStatus === "PENDING_PAYMENT" && (
            <div className="p-4 rounded-lg bg-[#FFB627]/10 border border-[#FFB627]/40 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#FFB627]">
                <Clock className="w-4 h-4" />
                <span>Transacción en Verificación Bancaria ({order.paymentMethod})</span>
              </div>
              <p className="text-xs text-text-dim">
                La pasarela Wompi Sandbox está esperando la confirmación del débito bancario (Ref:{" "}
                <code className="font-mono text-text">{order.paymentReference}</code>). El stock y el código Escrow se activan al confirmarse el pago.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="button"
                  size="sm"
                  className="font-bold text-xs gap-1.5"
                  onClick={handleConfirmBankPayment}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simular Confirmación del Banco → Activar Escrow</span>
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="text-xs gap-1.5"
                  onClick={handleRejectBankPayment}
                >
                  <XCircle className="w-4 h-4" />
                  <span>Simular Rechazo Bancario</span>
                </Button>
              </div>
            </div>
          )}

          {/* State 0b: PAYMENT_REJECTED */}
          {order.escrowStatus === "PAYMENT_REJECTED" && (
            <div className="p-4 rounded-lg bg-danger/10 border border-danger/40 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-danger">
                <XCircle className="w-4 h-4" />
                <span>Pago Rechazado por la Entidad Financiera</span>
              </div>
              <p className="text-xs text-text-dim">
                Esta orden no generó retención de fondos ni descuento de inventario. Puedes volver al marketplace para intentar con otro medio de pago.
              </p>
              <Link href="/marketplace">
                <Button size="sm" variant="outline" className="text-xs">
                  Volver al Marketplace
                </Button>
              </Link>
            </div>
          )}

          {/* State 1: PAID_IN_ESCROW Controls */}
          {order.escrowStatus === "PAID_IN_ESCROW" && (
            <div className="p-3.5 rounded-lg bg-surface border border-border space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-text">
                <Store className="w-4 h-4 text-primary" />
                <span>
                  Paso Técnico: Entrega física / Validación del Código Escrow
                </span>
              </div>
              <p className="text-xs text-text-dim">
                El técnico verificado ingresa el código de 6 dígitos entregado por el comprador al momento de la entrega o instalación para iniciar la ventana de prueba de 48–72 horas.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Input
                  type="text"
                  maxLength={6}
                  placeholder="Código de 6 dígitos"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  className="w-full sm:w-48 bg-bg border-border text-center font-mono text-base tracking-widest text-text h-10"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 text-xs text-primary border-primary/40 hover:bg-primary-soft"
                  onClick={() => setInputCode(order.escrowCode)}
                >
                  Autocompletar código ({order.escrowCode})
                </Button>
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  className="h-10 font-bold text-xs"
                  onClick={handleValidateCodeAndDeliver}
                >
                  Marcar como entregado / Iniciar 48–72h
                </Button>
              </div>

              {codeError && (
                <p className="text-xs text-danger font-medium">{codeError}</p>
              )}
            </div>
          )}

          {/* State 2: DELIVERED_TESTING Controls */}
          {order.escrowStatus === "DELIVERED_TESTING" && (
            <div className="p-4 rounded-lg bg-surface border border-accent/40 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent">
                  <Clock className="w-4 h-4" />
                  <span>Ventana de Prueba Activa en Cartagena</span>
                </div>
                <div className="font-mono text-sm font-bold text-accent bg-accent-soft/40 px-3 py-1 rounded border border-accent/30">
                  Tiempo restante: {timeLeft}
                </div>
              </div>
              <p className="text-xs text-text-dim">
                El comprador está testeando el hardware en su equipo (pruebas térmicas, estrés de voltaje, benchmarks). Los fondos se encuentran retenidos bajo custodia.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  className="font-bold text-xs gap-1.5"
                  onClick={handleConfirmAndRelease}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar funcionamiento y liberar fondos</span>
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="text-xs gap-1.5"
                  onClick={() => setShowDisputeInput(!showDisputeInput)}
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Reportar falla / Abrir disputa</span>
                </Button>
              </div>

              {showDisputeInput && (
                <div className="mt-3 p-3 rounded-lg bg-bg border border-danger/40 space-y-2.5">
                  <label className="text-xs font-bold text-danger block">
                    Motivo técnico de la disputa:
                  </label>
                  <Input
                    type="text"
                    placeholder="Ej. Apagones súbitos por sobrecalentamiento a más de 85°C en VRM."
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="bg-surface border-border text-xs text-text"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDisputeInput(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={handleOpenDispute}
                    >
                      Congelar fondos y arbitrar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* State 3: RELEASED Controls & Payout */}
          {order.escrowStatus === "RELEASED" && (
            <div className="p-4 rounded-lg bg-surface border border-primary/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-primary">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Fondos liberados satisfactoriamente al taller</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowReviewModal(true)}
                  className="h-8 text-xs text-primary border-primary/40 hover:bg-primary-soft gap-1.5"
                >
                  <Star className="w-3.5 h-3.5 text-[#FFB627]" />
                  <span>
                    {order.dualReview ? "Ver Reseña Doble" : "Registrar Reseña Doble"}
                  </span>
                </Button>
              </div>

              <div className="p-3 rounded-md bg-bg border border-border text-xs space-y-1.5 font-mono">
                <div className="flex justify-between text-text-dim">
                  <span>Subtotal de la orden:</span>
                  <span className="font-bold text-text">{formatCOP(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-text-dim">
                  <span>Comisión de plataforma TechRelife:</span>
                  <span className="text-warn">− {formatCOP(order.platformFee)}</span>
                </div>
                <Separator className="bg-border/60 my-1" />
                <div className="flex justify-between font-bold text-primary pt-0.5">
                  <span>Transferencia neta al taller ({order.workshopName}):</span>
                  <span>{formatCOP(order.totalWorkshopPayout)}</span>
                </div>
              </div>

              {order.dualReview && (
                <div className="p-3 rounded-md bg-primary-soft/30 border border-primary/20 space-y-2 text-xs">
                  <span className="text-[11px] font-bold text-primary uppercase tracking-wider block">
                    Reseña Doble Registrada
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-text">
                    <div>
                      <span className="text-[11px] text-text-muted">Componente: </span>
                      <span className="text-[#FFB627]">
                        {"★".repeat(order.dualReview.productRating)}
                      </span>
                      <p className="text-[11px] text-text-dim italic mt-0.5">
                        &ldquo;{order.dualReview.productComment}&rdquo;
                      </p>
                    </div>
                    <div>
                      <span className="text-[11px] text-text-muted">Técnico: </span>
                      <span className="text-primary">
                        {"★".repeat(order.dualReview.technicianRating)}
                      </span>
                      <p className="text-[11px] text-text-dim italic mt-0.5">
                        &ldquo;{order.dualReview.technicianComment}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* State 4: DISPUTED Controls */}
          {order.escrowStatus === "DISPUTED" && (
            <div className="p-4 rounded-lg bg-danger/10 border border-danger/40 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-danger">
                <AlertTriangle className="w-4 h-4" />
                <span>Fondos congelados · Proceso de Arbitraje TechRelife</span>
              </div>
              <p className="text-xs text-text-dim">
                Motivo registrado:{" "}
                <span className="text-text font-semibold">
                  {order.disputeReason || "Falla técnica no resuelta en pruebas."}
                </span>
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs text-text border-border"
                  onClick={handleResolveDispute}
                >
                  Reactivar prueba 48–72h
                </Button>
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  className="text-xs"
                  onClick={handleConfirmAndRelease}
                >
                  Liberar fondos tras acuerdo
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="text-xs"
                  onClick={handleRefundDispute}
                >
                  Aprobar reembolso 100% al comprador
                </Button>
              </div>
            </div>
          )}

          {/* State 5: REFUNDED */}
          {order.escrowStatus === "REFUNDED" && (
            <div className="p-4 rounded-lg bg-accent-soft/30 border border-accent/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-accent">
                <RotateCcw className="w-4 h-4" />
                <span>Reembolso del 100% Procesado al Comprador</span>
              </div>
              <p className="text-xs text-text-dim">
                {order.disputeResolution ||
                  "Los fondos retenidos en custodia Escrow fueron devueltos al comprador conforme a la Ley 1480 de 2011."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Itemized Order Lines & Commission Table */}
      <div className="p-6 rounded-xl bg-bg-card border border-border space-y-4">
        <h2 className="text-xs font-heading font-bold text-text uppercase tracking-wider flex items-center justify-between">
          <span>Desglose de Ítems y Comisiones por Línea</span>
          <span className="text-text-muted font-mono font-normal">
            Taller: {order.workshopName}
          </span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border text-text-dim text-[11px] uppercase tracking-wider">
                <th className="pb-2">Ítem / Componente</th>
                <th className="pb-2">Tipo / Grado</th>
                <th className="pb-2 text-center">Cant.</th>
                <th className="pb-2 text-right">Precio Unit.</th>
                <th className="pb-2 text-right">Subtotal</th>
                <th className="pb-2 text-right">Comisión (%)</th>
                <th className="pb-2 text-right">Neto Taller</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {order.items.map((item) => (
                <tr key={item.id} className="text-text">
                  <td className="py-3 pr-2">
                    <div className="flex items-center gap-2">
                      {item.type === "PRODUCT" ? (
                        <Cpu className="w-3.5 h-3.5 text-text-muted shrink-0" />
                      ) : (
                        <Wrench className="w-3.5 h-3.5 text-accent shrink-0" />
                      )}
                      <div>
                        <p className="font-semibold text-text">{item.title}</p>
                        <p className="text-[10px] text-text-muted">{item.workshopName}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 pr-2">
                    {item.grade ? (
                      <Badge
                        variant={
                          item.grade === "GRADO_A"
                            ? "gradeA"
                            : item.grade === "GRADO_B"
                            ? "gradeB"
                            : item.grade === "GRADO_C"
                            ? "gradeC"
                            : "gradeR"
                        }
                        className="text-[9px] px-1.5 py-0 h-4"
                      >
                        {item.grade.replace("_", " ")}
                      </Badge>
                    ) : (
                      <Badge variant="accent" className="text-[9px] px-1.5 py-0 h-4">
                        Servicio
                      </Badge>
                    )}
                  </td>

                  <td className="py-3 text-center font-mono">{item.quantity}</td>
                  <td className="py-3 text-right font-num text-text-dim">
                    {formatCOP(item.unitPrice)}
                  </td>
                  <td className="py-3 text-right font-num font-semibold text-text">
                    {formatCOP(item.subtotal)}
                  </td>
                  <td className="py-3 text-right font-mono text-text-dim">
                    {Math.round(item.commissionRate * 100)}% ({formatCOP(item.commissionAmount)})
                  </td>
                  <td className="py-3 text-right font-num font-bold text-primary">
                    {formatCOP(item.netAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Separator className="bg-border" />

        {/* Totals Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="text-xs text-text-dim space-y-1">
            <p>
              Modalidad de entrega:{" "}
              <strong className="text-text">
                {order.deliveryMethod === "WORKSHOP_PICKUP"
                  ? "Recolección en Taller"
                  : order.deliveryMethod === "SAFE_MEETING_POINT"
                  ? `Punto Seguro: ${order.safePointName || "Nodo Central"}`
                  : `Envío Urbano a ${order.buyerAddress || "Cartagena"}`}
              </strong>
            </p>
            <p>
              Método de pago:{" "}
              <strong className="text-text">{order.paymentMethod}</strong> · Estado:{" "}
              <strong className="text-text">{order.paymentStatus}</strong>
            </p>
          </div>

          <div className="w-full sm:w-64 space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-text-dim">
              <span>Subtotal:</span>
              <span className="text-text">{formatCOP(order.subtotal)}</span>
            </div>
            {order.shippingCost > 0 && (
              <div className="flex justify-between text-text-dim">
                <span>Envío urbano:</span>
                <span className="text-text">{formatCOP(order.shippingCost)}</span>
              </div>
            )}
            <div className="flex justify-between text-text-dim">
              <span>Comisión TechRelife:</span>
              <span className="text-warn">{formatCOP(order.platformFee)}</span>
            </div>
            <Separator className="bg-border my-1" />
            <div className="flex justify-between font-bold text-sm text-primary">
              <span>Total Comprador:</span>
              <span>{formatCOP(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Review Modal */}
      <DualReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onSubmit={handleReviewSubmit}
        productTitle={firstProduct?.title || "Componente Hardware"}
        technicianName={order.workshopName}
      />
    </div>
  );
}
