"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { useAuthStore } from "@/store/auth.store";
import { formatCOP } from "@/lib/formatters";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { DeliveryMethodType, PaymentMethod, PaymentStatus } from "@/types/domain";
import { createOrder } from "@/services/order.service";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ShieldCheck,
  Store,
  MapPin,
  Truck,
  Smartphone,
  Building2,
  CreditCard,
  Cpu,
  Wrench,
  ArrowLeft,
  Lock,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { currentUser, initialized, loginAsDemo } = useAuthStore();
  const {
    items,
    subtotal,
    shippingCost,
    total,
    selectedDeliveryMethod,
    setSelectedDeliveryMethod,
    safePointId,
    setSafePointId,
    clearCart,
  } = useCart();

  // Buyer Form State (auto-filled cleanly from authenticated user)
  const [buyerNameInput, setBuyerNameInput] = useState<string | null>(null);
  const [buyerEmailInput, setBuyerEmailInput] = useState<string | null>(null);
  const buyerName = buyerNameInput ?? currentUser?.name ?? "";
  const buyerEmail = buyerEmailInput ?? currentUser?.email ?? "";
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");

  // Payment Method & Sandbox Simulator State
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>("PSE");
  const [pseBank, setPseBank] = useState<string>(PLATFORM_CONFIG.pseBanks[0]);
  const [nequiPhone, setNequiPhone] = useState("");
  const [cardPreset, setCardPreset] = useState("visa-4242");
  const [simulationOutcome, setSimulationOutcome] = useState<PaymentStatus>("APPROVED");
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rejectedOrderRef, setRejectedOrderRef] = useState<string | null>(null);

  useEffect(() => {
    if (items.length > 0) {
      trackEvent("begin_checkout", { itemsCount: items.length, total });
    }
  }, [items.length, total]);

  // Group items by workshop
  const workshopGroups = items.reduce((acc, item) => {
    if (!acc[item.workshopId]) {
      acc[item.workshopId] = {
        name: item.workshopName,
        items: [],
      };
    }
    acc[item.workshopId].items.push(item);
    return acc;
  }, {} as Record<string, { name: string; items: typeof items }>);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setRejectedOrderRef(null);

    if (!buyerName.trim()) {
      setErrorMessage("Por favor ingresa tu nombre completo.");
      return;
    }
    if (!buyerEmail.trim() || !buyerEmail.includes("@")) {
      setErrorMessage("Por favor ingresa un correo electrónico válido.");
      return;
    }
    if (!buyerPhone.trim() || buyerPhone.replace(/\D/g, "").length < 7) {
      setErrorMessage("Por favor ingresa un número de teléfono celular de contacto.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMessage(
        "Debes aceptar la Política de Protección de Datos (Ley 1581) y Términos para continuar."
      );
      return;
    }

    const currentMethodType: DeliveryMethodType =
      selectedDeliveryMethod.id === "safe-meeting-point"
        ? "SAFE_MEETING_POINT"
        : selectedDeliveryMethod.id === "urban-courier"
        ? "URBAN_SHIPPING"
        : "WORKSHOP_PICKUP";

    if (currentMethodType === "URBAN_SHIPPING" && !buyerAddress.trim()) {
      setErrorMessage("Por favor ingresa tu dirección de entrega en Cartagena.");
      return;
    }

    try {
      setIsSubmitting(true);
      // Brief realistic gateway processing delay
      await new Promise((resolve) => setTimeout(resolve, 650));

      const newOrder = await createOrder({
        buyerUserId: currentUser?.id,
        buyerName,
        buyerEmail,
        buyerPhone,
        buyerAddress: buyerAddress.trim() || undefined,
        deliveryMethod: currentMethodType,
        safePointId:
          currentMethodType === "SAFE_MEETING_POINT"
            ? safePointId || PLATFORM_CONFIG.safeMeetingPoints[0]?.id
            : undefined,
        paymentMethod: selectedPayment,
        simulationOutcome,
        acceptedTerms,
        items,
      });

      if (simulationOutcome === "REJECTED") {
        setRejectedOrderRef(newOrder.paymentReference);
        setErrorMessage(
          `Transacción rechazada por la entidad financiera (Ref: ${newOrder.paymentReference}). Tu carrito se conservó para que puedas reintentar con otro método de pago o escenario.`
        );
        setIsSubmitting(false);
        return;
      }

      // Clear cart and navigate to order Escrow tracking view
      clearCart();
      router.push(`/pedido/${newOrder.id}`);
    } catch (err) {
      console.error("Error creating order:", err);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al procesar la orden. Inténtalo de nuevo."
      );
      setIsSubmitting(false);
    }
  };

  if (initialized && !currentUser) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-xl text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-primary-soft border border-primary/40 mx-auto flex items-center justify-center text-primary">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-text">
          Inicia sesión para completar tu compra protegida
        </h1>
        <p className="text-sm text-text-dim max-w-md mx-auto">
          Para activar la custodia Escrow de 48–72h y asociar el código de validación a tu cuenta, debes iniciar sesión o registrarte primero.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/acceso">
            <Button variant="default" size="lg" className="font-bold">
              Ir a Iniciar Sesión / Crear Cuenta
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            onClick={() => loginAsDemo("BUYER")}
            className="text-xs"
          >
            Entrar como Comprador Demo (1 clic)
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-surface border border-border mx-auto flex items-center justify-center text-text-muted">
          <Cpu className="w-8 h-8 opacity-40" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-text">
          Tu carrito de compras está vacío
        </h1>
        <p className="text-sm text-text-dim max-w-md mx-auto">
          Para proceder al checkout con custodia Escrow de 48–72h, primero debes seleccionar un componente testeado o servicio técnico en el marketplace.
        </p>
        <Link href="/marketplace">
          <Button variant="default" size="lg" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Explorar Marketplace
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="space-y-1">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al Marketplace</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text">
            Checkout Protegido por Escrow
          </h1>
          <p className="text-xs sm:text-sm text-text-dim">
            Pasarela colombiana en modo Sandbox (Wompi / PSE / Nequi / Tarjeta) con retención neutral de 48–72 horas.
          </p>
        </div>

        <Badge variant="escrow" className="self-start sm:self-center gap-1.5 px-3 py-1">
          <Lock className="w-3.5 h-3.5 text-primary" />
          <span>SSL/TLS · PCI-DSS Tokenizado</span>
        </Badge>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-lg bg-danger/10 border border-danger/40 text-danger text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">{errorMessage}</p>
            {rejectedOrderRef && (
              <p className="text-text-dim">
                Puedes cambiar el escenario a <strong>Aprobado</strong> o <strong>Pendiente (PSE)</strong> debajo y reintentar la transacción.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Main Layout: 2 Columns */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Buyer & Logistics & Payment (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section 1: Buyer Data */}
          <div className="p-5 rounded-xl bg-bg-card border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-heading font-bold text-text uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-mono">
                  1
                </span>
                <span>Datos del Comprador</span>
              </h2>
              {currentUser && (
                <span className="text-[11px] text-primary font-mono">
                  Autocompletado de tu sesión
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Nombre completo *
                </label>
                <Input
                  type="text"
                  placeholder="Ej. Carlos Santander"
                  value={buyerName}
                  onChange={(e) => setBuyerNameInput(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Correo electrónico *
                </label>
                <Input
                  type="email"
                  placeholder="comprador@techrelife.co"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmailInput(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Teléfono celular (WhatsApp) *
                </label>
                <Input
                  type="tel"
                  placeholder="300 123 4567"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Method in Cartagena */}
          <div className="p-5 rounded-xl bg-bg-card border border-border space-y-4">
            <h2 className="text-sm font-heading font-bold text-text uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-mono">
                2
              </span>
              <span>Modalidad de Entrega en Cartagena</span>
            </h2>

            <div className="space-y-2.5">
              {PLATFORM_CONFIG.deliveryMethods.map((method) => {
                const isSelected = selectedDeliveryMethod.id === method.id;
                return (
                  <div
                    key={method.id}
                    onClick={() => setSelectedDeliveryMethod(method)}
                    className={`p-3.5 rounded-lg border text-left cursor-pointer transition-all ${
                      isSelected
                        ? "bg-primary-soft/40 border-primary shadow-[0_0_12px_rgba(0,229,160,0.1)]"
                        : "bg-surface border-border hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {method.icon === "Store" ? (
                          <Store className="w-4 h-4 text-primary" />
                        ) : method.icon === "MapPin" ? (
                          <MapPin className="w-4 h-4 text-accent" />
                        ) : (
                          <Truck className="w-4 h-4 text-warn" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-text">
                            {method.title}
                          </span>
                          <span className="font-num text-xs font-bold text-primary">
                            {method.cost === 0 ? "Gratis" : formatCOP(method.cost)}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-dim mt-0.5">
                          {method.description}
                        </p>
                      </div>
                    </div>

                    {/* Sub-selectors */}
                    {isSelected && method.id === "safe-meeting-point" && (
                      <div
                        className="mt-3 pt-3 border-t border-border/60 space-y-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <label className="text-[11px] font-bold text-text uppercase tracking-wider block">
                          Selecciona el Punto Neutral en Cartagena:
                        </label>
                        <select
                          value={safePointId || PLATFORM_CONFIG.safeMeetingPoints[0]?.id}
                          onChange={(e) => setSafePointId(e.target.value)}
                          className="w-full bg-bg border border-border text-xs rounded-md p-2 text-text focus:ring-1 focus:ring-primary"
                        >
                          {PLATFORM_CONFIG.safeMeetingPoints.map((sp) => (
                            <option key={sp.id} value={sp.id}>
                              {sp.name} — {sp.address} ({sp.neighborhood})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {isSelected && method.id === "urban-courier" && (
                      <div
                        className="mt-3 pt-3 border-t border-border/60 space-y-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <label className="text-[11px] font-bold text-text uppercase tracking-wider block">
                          Dirección y Barrio en Cartagena: *
                        </label>
                        <Input
                          type="text"
                          placeholder="Ej. Manga, Callejón Dede #24-18, Apto 302"
                          value={buyerAddress}
                          onChange={(e) => setBuyerAddress(e.target.value)}
                          className="bg-bg border-border text-text text-xs h-9"
                          required
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Colombian Payment Gateway Sandbox (Wompi / PSE / Nequi / Card) */}
          <div className="p-5 rounded-xl bg-bg-card border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-heading font-bold text-text uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-mono">
                  3
                </span>
                <span>Pasarela de Pago Colombiana (Wompi Sandbox)</span>
              </h2>
              <Badge variant="accent" className="text-[10px]">
                No almacena tarjetas
              </Badge>
            </div>

            <div className="space-y-2.5">
              {PLATFORM_CONFIG.paymentMethods.map((pm) => {
                const isSelected = selectedPayment === pm.id;
                return (
                  <div
                    key={pm.id}
                    onClick={() => setSelectedPayment(pm.id)}
                    className={`p-3.5 rounded-lg border cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? "bg-accent-soft/30 border-accent shadow-[0_0_12px_rgba(79,195,247,0.15)]"
                        : "bg-surface border-border hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {pm.id === "NEQUI" ? (
                          <Smartphone className="w-4 h-4 text-primary" />
                        ) : pm.id === "PSE" ? (
                          <Building2 className="w-4 h-4 text-accent" />
                        ) : (
                          <CreditCard className="w-4 h-4 text-warn" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-text">
                            {pm.name}
                          </span>
                          {isSelected && (
                            <Badge variant="accent" className="text-[9px] px-1.5 py-0 h-4">
                              Seleccionado
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-text-dim mt-0.5">
                          {pm.description}
                        </p>
                      </div>
                    </div>

                    {/* Method-specific sandbox details */}
                    {isSelected && pm.id === "PSE" && (
                      <div
                        className="pt-2 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div>
                          <label className="text-[10px] font-bold text-text-dim uppercase block mb-1">
                            Banco emisor (ACH Colombia)
                          </label>
                          <select
                            value={pseBank}
                            onChange={(e) => setPseBank(e.target.value)}
                            className="w-full bg-bg border border-border text-xs rounded p-2 text-text"
                          >
                            {PLATFORM_CONFIG.pseBanks.map((bank) => (
                              <option key={bank} value={bank}>
                                {bank}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-text-dim uppercase block mb-1">
                            Tipo de persona
                          </label>
                          <select className="w-full bg-bg border border-border text-xs rounded p-2 text-text">
                            <option value="natural">Persona Natural (C.C.)</option>
                            <option value="juridica">Persona Jurídica (NIT)</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {isSelected && pm.id === "NEQUI" && (
                      <div
                        className="pt-2 border-t border-border/60"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <label className="text-[10px] font-bold text-text-dim uppercase block mb-1">
                          Número celular Nequi (notificación push)
                        </label>
                        <Input
                          type="tel"
                          placeholder={buyerPhone || "300 000 0000"}
                          value={nequiPhone}
                          onChange={(e) => setNequiPhone(e.target.value)}
                          className="bg-bg border-border text-xs h-8 text-text"
                        />
                      </div>
                    )}

                    {isSelected && pm.id === "CREDIT_CARD" && (
                      <div
                        className="pt-2 border-t border-border/60 space-y-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <label className="text-[10px] font-bold text-text-dim uppercase block">
                          Tarjeta de prueba tokenizada (PCI-DSS · sin almacenamiento local)
                        </label>
                        <select
                          value={cardPreset}
                          onChange={(e) => setCardPreset(e.target.value)}
                          className="w-full bg-bg border border-border text-xs rounded p-2 text-text font-mono"
                        >
                          <option value="visa-4242">Visa Sandbox •••• 4242 (Tokenizada)</option>
                          <option value="mc-5555">Mastercard Sandbox •••• 5555 (Tokenizada)</option>
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Sandbox Derivations Selector (Aprobado / Pendiente / Rechazado) */}
            <div className="p-4 rounded-lg bg-surface border border-primary/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-text uppercase tracking-wider">
                  Escenario de Respuesta de Pasarela (Derivaciones Sandbox)
                </span>
                <span className="text-[10px] font-mono text-primary">US-19</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSimulationOutcome("APPROVED")}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    simulationOutcome === "APPROVED"
                      ? "bg-[#00E5A0]/15 border-[#00E5A0] text-[#00E5A0]"
                      : "bg-bg border-border text-text-dim hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Aprobado</span>
                  </div>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    Activa Escrow y descuenta stock
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSimulationOutcome("PENDING")}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    simulationOutcome === "PENDING"
                      ? "bg-[#FFB627]/15 border-[#FFB627] text-[#FFB627]"
                      : "bg-bg border-border text-text-dim hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Pendiente</span>
                  </div>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    Espera confirmación bancaria PSE
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSimulationOutcome("REJECTED")}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    simulationOutcome === "REJECTED"
                      ? "bg-[#FF5A6A]/15 border-[#FF5A6A] text-[#FF5A6A]"
                      : "bg-bg border-border text-text-dim hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Rechazado</span>
                  </div>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    Simula fondos insuficientes
                  </p>
                </button>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-surface/50 border border-border text-[11px] text-text-dim flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>
                Transacción cifrada bajo HTTPS/TLS y protegida por el protocolo de custodia neutral de TechRelife Cartagena.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Confirmation (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 rounded-xl bg-bg-card border border-border space-y-5 sticky top-24">
            <h2 className="text-sm font-heading font-bold text-text uppercase tracking-wider pb-3 border-b border-border flex items-center justify-between">
              <span>Resumen de tu Orden</span>
              <span className="text-xs text-text-muted font-mono lowercase">
                {items.length} {items.length === 1 ? "ítem" : "ítems"}
              </span>
            </h2>

            {/* Items grouped by workshop */}
            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {Object.entries(workshopGroups).map(([wsId, group]) => (
                <div key={wsId} className="space-y-2">
                  <div className="text-[11px] font-semibold text-primary/80 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5" />
                    <span>{group.name}</span>
                  </div>

                  <div className="space-y-2 pl-2 border-l border-border">
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 flex items-start gap-2">
                          {item.type === "product" ? (
                            <Cpu className="w-3.5 h-3.5 text-text-muted mt-0.5 shrink-0" />
                          ) : (
                            <Wrench className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-text font-medium truncate">
                              {item.product?.title || item.service?.name}
                            </p>
                            <p className="text-[10px] text-text-muted font-mono">
                              Cant: {item.quantity} · Unit: {formatCOP(item.unitPrice)}
                            </p>
                          </div>
                        </div>

                        <span className="font-num font-bold text-text shrink-0">
                          {formatCOP(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <Separator className="bg-border" />

            {/* Financial breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-text-dim">
                <span>Subtotal componentes/servicios:</span>
                <span className="font-num text-text font-medium">
                  {formatCOP(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-text-dim">
                <span>Entrega ({selectedDeliveryMethod.title}):</span>
                <span className="font-num text-text font-medium">
                  {shippingCost === 0 ? "Gratis" : formatCOP(shippingCost)}
                </span>
              </div>

              <div className="flex justify-between text-text-dim">
                <span>Comisión de custodia Escrow:</span>
                <span className="font-mono text-primary font-semibold">
                  $ 0 COP (Garantizada)
                </span>
              </div>

              <Separator className="bg-border my-2" />

              <div className="flex justify-between items-baseline pt-1">
                <span className="text-sm font-bold text-text">Total a pagar:</span>
                <span className="font-num text-xl font-bold text-primary">
                  {formatCOP(total)}
                </span>
              </div>
            </div>

            {/* Legal acceptance checkbox (Ley 1581 & Ley 1480) */}
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-surface border border-border cursor-pointer text-[11px] text-text-dim">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 accent-[#00E5A0]"
                required
              />
              <span className="leading-snug">
                Acepto la{" "}
                <Link href="/legal/privacidad" className="text-primary underline">
                  Política de Datos (Ley 1581)
                </Link>
                ,{" "}
                <Link href="/legal/terminos" className="text-primary underline">
                  Términos Escrow
                </Link>{" "}
                y el{" "}
                <Link href="/legal/garantias" className="text-primary underline">
                  Derecho de Retracto y Reversión (Ley 1480)
                </Link>
                .
              </span>
            </label>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 text-sm font-bold tracking-wide"
            >
              {isSubmitting ? (
                <span>Conectando con Pasarela Sandbox...</span>
              ) : simulationOutcome === "PENDING" ? (
                <span>Iniciar Pago Pendiente ({selectedPayment})</span>
              ) : simulationOutcome === "REJECTED" ? (
                <span>Probar Derivación: Pago Rechazado</span>
              ) : (
                <span>Confirmar Pago y Activar Custodia</span>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
