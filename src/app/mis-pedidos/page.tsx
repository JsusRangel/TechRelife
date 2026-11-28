"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Order } from "@/types/domain";
import { formatCOP } from "@/lib/formatters";
import { getAllOrders } from "@/services/order.service";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingBag,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ArrowRight,
  Store,
  Cpu,
  Wrench,
  XCircle,
  RotateCcw,
} from "lucide-react";

export default function MisPedidosPage() {
  const { currentUser, initialized } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!initialized) return;
      if (!currentUser) {
        setOrders([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      const filterEmail =
        !showAllOrders && currentUser.role === "BUYER"
          ? currentUser.email
          : undefined;
      const list = await getAllOrders(filterEmail);
      setOrders(list);
      setLoading(false);
    }
    load();
  }, [currentUser, initialized, showAllOrders]);

  const getStatusBadge = (status: Order["escrowStatus"]) => {
    switch (status) {
      case "PENDING_PAYMENT":
        return (
          <Badge className="bg-[#FFB627]/15 text-[#FFB627] border-[#FFB627]/40 gap-1 text-[11px]">
            <Clock className="w-3 h-3" />
            <span>Pago Pendiente</span>
          </Badge>
        );
      case "PAYMENT_REJECTED":
        return (
          <Badge className="bg-[#FF5A6A]/15 text-[#FF5A6A] border-[#FF5A6A]/40 gap-1 text-[11px]">
            <XCircle className="w-3 h-3" />
            <span>Pago Rechazado</span>
          </Badge>
        );
      case "PAID_IN_ESCROW":
        return (
          <Badge className="bg-[#00E5A0]/15 text-[#00E5A0] border-[#00E5A0]/40 gap-1 text-[11px]">
            <Lock className="w-3 h-3" />
            <span>En Custodia Neutral</span>
          </Badge>
        );
      case "DELIVERED_TESTING":
        return (
          <Badge className="bg-[#4FC3F7]/15 text-[#4FC3F7] border-[#4FC3F7]/40 gap-1 text-[11px]">
            <Clock className="w-3 h-3" />
            <span>Ventana de Prueba (48–72h)</span>
          </Badge>
        );
      case "RELEASED":
        return (
          <Badge className="bg-[#00E5A0]/20 text-[#00E5A0] border-[#00E5A0] gap-1 text-[11px]">
            <CheckCircle2 className="w-3 h-3" />
            <span>Fondos Liberados</span>
          </Badge>
        );
      case "DISPUTED":
        return (
          <Badge className="bg-[#FF5A6A]/15 text-[#FF5A6A] border-[#FF5A6A]/40 gap-1 text-[11px]">
            <AlertTriangle className="w-3 h-3" />
            <span>En Disputa</span>
          </Badge>
        );
      case "REFUNDED":
        return (
          <Badge className="bg-[#4FC3F7]/15 text-[#4FC3F7] border-[#4FC3F7]/40 gap-1 text-[11px]">
            <RotateCcw className="w-3 h-3" />
            <span>Reembolsado</span>
          </Badge>
        );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text">
            Mis Pedidos y Custodias Escrow
          </h1>
          <p className="text-xs sm:text-sm text-text-dim">
            Historial sincronizado en la nube de adquisiciones de hardware testeado y servicios técnicos en Cartagena.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {currentUser?.role === "BUYER" && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-text-dim"
              onClick={() => setShowAllOrders((prev) => !prev)}
            >
              {showAllOrders ? "Solo mis pedidos" : "Ver todos los pedidos"}
            </Button>
          )}
          <Link href="/marketplace">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-primary" />
              <span>Explorar Marketplace</span>
            </Button>
          </Link>
        </div>
      </div>

      {!initialized || loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-text-muted">Cargando tus órdenes protegidas...</p>
        </div>
      ) : !currentUser ? (
        <div className="p-12 rounded-xl bg-bg-card border border-border text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-surface border border-border mx-auto flex items-center justify-center text-primary">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-base font-heading font-bold text-text">
            Inicia sesión para ver tus pedidos
          </h2>
          <p className="text-xs text-text-dim">
            Tus órdenes y códigos de validación Escrow están protegidos y vinculados a tu cuenta.
          </p>
          <Link href="/acceso" className="inline-block pt-2">
            <Button variant="default" size="sm" className="font-bold">
              Iniciar Sesión / Crear Cuenta
            </Button>
          </Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-12 rounded-xl bg-bg-card border border-border text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-surface border border-border mx-auto flex items-center justify-center text-text-muted">
            <ShoppingBag className="w-8 h-8 opacity-40" />
          </div>
          <h2 className="text-base font-heading font-bold text-text">
            Aún no tienes pedidos registrados
          </h2>
          <p className="text-xs text-text-dim">
            Cuando adquieras componentes o servicios con custodia Escrow de 48–72h, podrás seguir aquí su estado y gestionar la liberación de fondos.
          </p>
          <Link href="/marketplace" className="inline-block pt-2">
            <Button variant="default" size="sm">
              Ir al Marketplace
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-xl bg-bg-card border border-border hover:border-border-strong transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-base text-text">
                      {order.id}
                    </span>
                    {getStatusBadge(order.escrowStatus)}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-text-dim">
                    <Store className="w-3.5 h-3.5 text-primary" />
                    <span>{order.workshopName}</span>
                    <span>·</span>
                    <span>{order.buyerEmail}</span>
                    <span>·</span>
                    <span>
                      {new Date(order.createdAt).toLocaleDateString("es-CO", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right space-y-1">
                  <div className="text-[10px] text-text-muted uppercase tracking-wider font-mono">
                    Total ({order.paymentMethod})
                  </div>
                  <div className="font-num text-lg font-bold text-primary">
                    {formatCOP(order.total)}
                  </div>
                </div>
              </div>

              {/* Items preview */}
              <div className="flex flex-wrap gap-2 pt-1 border-t border-border/50">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-2 rounded bg-surface border border-border text-xs flex items-center gap-2"
                  >
                    {item.type === "PRODUCT" ? (
                      <Cpu className="w-3.5 h-3.5 text-text-muted shrink-0" />
                    ) : (
                      <Wrench className="w-3.5 h-3.5 text-accent shrink-0" />
                    )}
                    <span className="text-text font-medium truncate max-w-[200px]">
                      {item.title}
                    </span>
                    <span className="font-mono text-[10px] text-text-muted">
                      x{item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Footer row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border/40 text-xs text-text-dim">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  <span>Código Escrow: </span>
                  <span className="font-mono font-bold text-text bg-surface px-2 py-0.5 rounded border border-border">
                    {order.escrowCode}
                  </span>
                </div>

                <Link href={`/pedido/${order.id}`}>
                  <Button
                    variant="default"
                    size="sm"
                    className="gap-1.5 text-xs w-full sm:w-auto font-bold"
                  >
                    <span>Gestionar Custodia y Prueba</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
