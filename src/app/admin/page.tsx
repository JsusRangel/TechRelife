"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import {
  AnalyticsSummary,
  Order,
  Workshop,
  WorkshopVerificationStatus,
} from "@/types/domain";
import {
  getAllWorkshopsForAdmin,
  reviewWorkshopVerification,
} from "@/services/catalog.service";
import {
  getAllOrders,
  getAnalyticsSummary,
  transitionEscrowStatus,
} from "@/services/order.service";
import { formatCOP } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Phone,
  ExternalLink,
  Sparkles,
  AlertTriangle,
  DollarSign,
  BarChart3,
  Download,
  RotateCcw,
  Store,
  Database,
} from "lucide-react";

type AdminSection = "workshops" | "disputes" | "finance" | "analytics";

export default function AdminPage() {
  const { currentUser, loginAsDemo } = useAuthStore();
  const [section, setSection] = useState<AdminSection>("workshops");
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<"ALL" | WorkshopVerificationStatus>("PENDING");

  // Rejection modal state
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchDashboardData = async () => {
    const [wsList, ordList, summary] = await Promise.all([
      getAllWorkshopsForAdmin(),
      getAllOrders(),
      getAnalyticsSummary(),
    ]);
    return { wsList, ordList, summary };
  };

  const loadAllData = async () => {
    setLoading(true);
    const { wsList, ordList, summary } = await fetchDashboardData();
    setWorkshops(wsList);
    setOrders(ordList);
    setAnalytics(summary);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetchDashboardData().then(({ wsList, ordList, summary }) => {
      if (!active) return;
      setWorkshops(wsList);
      setOrders(ordList);
      setAnalytics(summary);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleApprove = async (id: string) => {
    const updated = await reviewWorkshopVerification(id, "APPROVED");
    if (updated) await loadAllData();
  };

  const handleReject = async (id: string) => {
    if (!rejectionReason.trim()) return;
    const updated = await reviewWorkshopVerification(
      id,
      "REJECTED",
      rejectionReason.trim()
    );
    if (updated) {
      setRejectingId(null);
      setRejectionReason("");
      await loadAllData();
    }
  };

  const handleResolveDispute = async (
    orderId: string,
    decision: "REFUNDED" | "RELEASED"
  ) => {
    const resolution =
      decision === "REFUNDED"
        ? "Arbitraje TechRelife: reembolso total aprobado al comprador (Ley 1480)."
        : "Arbitraje TechRelife: evidencia técnica validada, fondos liberados al taller.";
    await transitionEscrowStatus(orderId, decision, { disputeResolution: resolution });
    await loadAllData();
  };

  const handleExportCSV = () => {
    const headers = [
      "ID_Orden",
      "Fecha",
      "Comprador",
      "Taller",
      "Metodo_Pago",
      "Estado_Escrow",
      "Subtotal_COP",
      "Envio_COP",
      "Total_COP",
      "Comision_COP",
      "Neto_Taller_COP",
    ];
    const rows = orders.map((o) => [
      o.id,
      o.createdAt,
      `"${o.buyerName}"`,
      `"${o.workshopName}"`,
      o.paymentMethod,
      o.escrowStatus,
      o.subtotal,
      o.shippingCost,
      o.total,
      o.platformFee,
      o.totalWorkshopPayout,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `techrelife_transacciones_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Access check
  if (!currentUser || currentUser.role !== "ADMIN") {
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-danger/10 border border-danger/40 mx-auto flex items-center justify-center text-danger">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-text">
          Área Restringida: Administración TechRelife
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">
          Esta consola es exclusiva para el equipo de auditoría, arbitraje de disputas, reportes financieros y analítica de KPIs.
        </p>

        <div className="pt-2">
          <Button
            variant="default"
            size="lg"
            onClick={() => loginAsDemo("ADMIN")}
            className="gap-2 font-bold"
          >
            <Sparkles className="w-4 h-4" />
            <span>Iniciar Sesión como Admin Demo</span>
          </Button>
        </div>
      </div>
    );
  }

  const pendingCount = workshops.filter((w) => w.verificationStatus === "PENDING").length;
  const approvedCount = workshops.filter((w) => w.verificationStatus === "APPROVED").length;
  const rejectedCount = workshops.filter((w) => w.verificationStatus === "REJECTED").length;
  const disputedOrders = orders.filter((o) => o.escrowStatus === "DISPUTED");

  const filteredWorkshops = workshops.filter((w) => {
    if (filterTab === "ALL") return true;
    return w.verificationStatus === filterTab;
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge className="bg-[#FF5A6A]/15 text-[#FF5A6A] border-[#FF5A6A]/40 text-[10px]">
              Panel Administrativo Integral
            </Badge>
            <Badge variant="escrow" className="text-[10px] gap-1">
              <Database className="w-3 h-3" />
              {analytics === null
                ? "Verificando conexión..."
                : analytics.storageMode === "supabase"
                ? "Conectado a Supabase PostgreSQL"
                : "Modo Local (Sin variables Supabase)"}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text">
            Centro de Control TechRelife
          </h1>
          <p className="text-xs sm:text-sm text-text-dim">
            Verificación de talleres (US-03), arbitraje de disputas (US-28), finanzas Escrow (US-32) y analítica KPIs / GA4 (US-37).
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={loadAllData} className="text-xs">
          Actualizar datos
        </Button>
      </div>

      {/* Main Section Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          onClick={() => setSection("workshops")}
          className={`p-3 rounded-xl border text-left transition-all ${
            section === "workshops"
              ? "bg-primary-soft border-primary text-primary"
              : "bg-bg-card border-border text-text-dim hover:text-text"
          }`}
        >
          <div className="flex items-center justify-between">
            <Store className="w-4 h-4" />
            <span className="font-mono text-xs font-bold">{pendingCount} pend.</span>
          </div>
          <div className="text-xs font-bold mt-1.5">Talleres (US-03)</div>
        </button>

        <button
          onClick={() => setSection("disputes")}
          className={`p-3 rounded-xl border text-left transition-all ${
            section === "disputes"
              ? "bg-danger/15 border-danger text-danger"
              : "bg-bg-card border-border text-text-dim hover:text-text"
          }`}
        >
          <div className="flex items-center justify-between">
            <AlertTriangle className="w-4 h-4" />
            <span className="font-mono text-xs font-bold">{disputedOrders.length}</span>
          </div>
          <div className="text-xs font-bold mt-1.5">Disputas (US-28)</div>
        </button>

        <button
          onClick={() => setSection("finance")}
          className={`p-3 rounded-xl border text-left transition-all ${
            section === "finance"
              ? "bg-accent-soft border-accent text-accent"
              : "bg-bg-card border-border text-text-dim hover:text-text"
          }`}
        >
          <div className="flex items-center justify-between">
            <DollarSign className="w-4 h-4" />
            <span className="font-mono text-xs font-bold">{orders.length} órd.</span>
          </div>
          <div className="text-xs font-bold mt-1.5">Finanzas & CSV (US-32)</div>
        </button>

        <button
          onClick={() => setSection("analytics")}
          className={`p-3 rounded-xl border text-left transition-all ${
            section === "analytics"
              ? "bg-[#FFB627]/15 border-[#FFB627] text-[#FFB627]"
              : "bg-bg-card border-border text-text-dim hover:text-text"
          }`}
        >
          <div className="flex items-center justify-between">
            <BarChart3 className="w-4 h-4" />
            <span className="font-mono text-xs font-bold">
              {analytics?.ga4Enabled ? "GA4 OK" : "KPIs"}
            </span>
          </div>
          <div className="text-xs font-bold mt-1.5">Analítica & Impacto (US-37)</div>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-text-muted">Cargando información administrativa...</p>
        </div>
      ) : (
        <>
          {/* ===================== SECTION 1: WORKSHOPS ===================== */}
          {section === "workshops" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  onClick={() => setFilterTab("PENDING")}
                  className={`p-4 rounded-xl bg-bg-card border cursor-pointer transition-all ${
                    filterTab === "PENDING" ? "border-warn" : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <span>Solicitudes Pendientes</span>
                    <Clock className="w-4 h-4 text-warn" />
                  </div>
                  <div className="font-num text-2xl font-bold text-warn mt-2">
                    {pendingCount}
                  </div>
                </div>
                <div
                  onClick={() => setFilterTab("APPROVED")}
                  className={`p-4 rounded-xl bg-bg-card border cursor-pointer transition-all ${
                    filterTab === "APPROVED" ? "border-primary" : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <span>Talleres Verificados</span>
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <div className="font-num text-2xl font-bold text-primary mt-2">
                    {approvedCount}
                  </div>
                </div>
                <div
                  onClick={() => setFilterTab("REJECTED")}
                  className={`p-4 rounded-xl bg-bg-card border cursor-pointer transition-all ${
                    filterTab === "REJECTED" ? "border-danger" : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <span>Solicitudes Rechazadas</span>
                    <XCircle className="w-4 h-4 text-danger" />
                  </div>
                  <div className="font-num text-2xl font-bold text-danger mt-2">
                    {rejectedCount}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 border-b border-border pb-2 text-xs">
                {(["PENDING", "APPROVED", "REJECTED", "ALL"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilterTab(tab)}
                    className={`px-3 py-1.5 rounded-md font-medium ${
                      filterTab === tab
                        ? "bg-surface text-text font-bold"
                        : "text-text-dim hover:text-text"
                    }`}
                  >
                    {tab === "PENDING"
                      ? `Pendientes (${pendingCount})`
                      : tab === "APPROVED"
                      ? `Aprobados (${approvedCount})`
                      : tab === "REJECTED"
                      ? `Rechazados (${rejectedCount})`
                      : `Todos (${workshops.length})`}
                  </button>
                ))}
              </div>

              {filteredWorkshops.length === 0 ? (
                <div className="p-10 rounded-xl bg-bg-card border border-border text-center text-xs text-text-dim">
                  No hay talleres en este estado. Puedes registrar un taller de prueba en{" "}
                  <Link href="/registrar-taller" className="text-primary underline">
                    /registrar-taller
                  </Link>
                  .
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredWorkshops.map((ws) => (
                    <div
                      key={ws.id}
                      className="p-5 rounded-xl bg-bg-card border border-border space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-heading font-bold text-text">
                              {ws.name}
                            </h3>
                            <Badge variant="outline" className="text-[10px]">
                              Plan: {ws.planType || "STANDARD"}
                            </Badge>
                            {ws.verificationStatus === "APPROVED" ? (
                              <Badge variant="verified" className="text-[10px]">
                                <ShieldCheck className="w-3 h-3 text-primary" />
                                Técnico Verificado
                              </Badge>
                            ) : ws.verificationStatus === "PENDING" ? (
                              <Badge className="bg-warn/20 text-warn border-warn/40 text-[10px]">
                                Pendiente
                              </Badge>
                            ) : (
                              <Badge className="bg-danger/20 text-danger border-danger/40 text-[10px]">
                                Rechazado
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-dim">
                            <span className="text-text font-medium">{ws.technicianName}</span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-accent" />
                              Cartagena · {ws.neighborhood} ({ws.address})
                            </span>
                            {ws.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {ws.phone}
                              </span>
                            )}
                          </div>
                        </div>

                        {ws.verificationStatus === "APPROVED" && (
                          <Link href={`/taller/${ws.slug}`} target="_blank">
                            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                              <span>Ver Escaparate</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        )}
                      </div>

                      <div className="p-3 rounded-lg bg-surface border border-border text-xs">
                        <span className="font-bold text-text-dim uppercase text-[10px] block mb-1">
                          Credenciales e Instrumental:
                        </span>
                        <p className="text-text">{ws.credentialsNote || "Sin notas."}</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                        <code className="text-[11px] text-text-muted">{ws.id}</code>
                        <div className="flex items-center gap-2">
                          {ws.verificationStatus !== "APPROVED" && (
                            <Button
                              size="sm"
                              className="text-xs font-bold gap-1.5"
                              onClick={() => handleApprove(ws.id)}
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Aprobar Sello Verificado
                            </Button>
                          )}
                          {ws.verificationStatus !== "REJECTED" && (
                            <Button
                              variant="destructive"
                              size="sm"
                              className="text-xs"
                              onClick={() => {
                                setRejectingId(ws.id);
                                setRejectionReason("");
                              }}
                            >
                              {ws.verificationStatus === "APPROVED"
                                ? "Revocar"
                                : "Rechazar"}
                            </Button>
                          )}
                        </div>
                      </div>

                      {rejectingId === ws.id && (
                        <div className="p-3 rounded-lg bg-bg border border-danger/40 space-y-2">
                          <Input
                            type="text"
                            placeholder="Motivo técnico del rechazo..."
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="bg-surface border-border text-xs h-9"
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setRejectingId(null)}
                            >
                              Cancelar
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleReject(ws.id)}
                            >
                              Confirmar Rechazo
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===================== SECTION 2: DISPUTES (US-28) ===================== */}
          {section === "disputes" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-bold text-lg text-text">
                  Arbitraje de Disputas Escrow (US-28)
                </h2>
                <Badge variant="outline" className="text-xs font-mono">
                  Índice actual: {analytics?.disputeRate ?? 0}% (Meta &lt; 5%)
                </Badge>
              </div>

              {disputedOrders.length === 0 ? (
                <div className="p-10 rounded-xl bg-bg-card border border-border text-center text-xs text-text-dim space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-primary mx-auto opacity-50" />
                  <p>No hay disputas abiertas en este momento.</p>
                </div>
              ) : (
                disputedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-5 rounded-xl bg-bg-card border border-danger/40 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-bold text-text">{order.id}</span>
                        <span className="text-xs text-text-dim ml-2">
                          Comprador: {order.buyerName} ({order.buyerEmail}) · Taller:{" "}
                          {order.workshopName}
                        </span>
                      </div>
                      <span className="font-num font-bold text-danger">
                        {formatCOP(order.total)} congelados
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-xs text-text">
                      <strong className="text-danger">Motivo reportado:</strong>{" "}
                      {order.disputeReason}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                      <Link href={`/pedido/${order.id}`}>
                        <Button variant="ghost" size="sm" className="text-xs">
                          Ver detalle de orden →
                        </Button>
                      </Link>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          className="text-xs gap-1.5"
                          onClick={() => handleResolveDispute(order.id, "REFUNDED")}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reembolsar 100% al Comprador
                        </Button>
                        <Button
                          size="sm"
                          className="text-xs gap-1.5"
                          onClick={() => handleResolveDispute(order.id, "RELEASED")}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Liberar Fondos al Taller
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ===================== SECTION 3: FINANCE & CSV (US-32) ===================== */}
          {section === "finance" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading font-bold text-lg text-text">
                  Reporte de Transacciones, Custodia y Comisiones (US-32)
                </h2>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleExportCSV}
                  disabled={orders.length === 0}
                  className="text-xs gap-1.5 text-primary border-primary/40"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar CSV
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-bg-card border border-border">
                  <span className="text-xs text-text-muted">GMV Total</span>
                  <div className="font-num text-xl font-bold text-text mt-1">
                    {formatCOP(analytics?.gmv || 0)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-bg-card border border-primary/30">
                  <span className="text-xs text-text-muted">Saldo en Custodia Escrow</span>
                  <div className="font-num text-xl font-bold text-primary mt-1">
                    {formatCOP(analytics?.escrowHeldAmount || 0)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-bg-card border border-accent/30">
                  <span className="text-xs text-text-muted">Liberado a Talleres</span>
                  <div className="font-num text-xl font-bold text-accent mt-1">
                    {formatCOP(analytics?.releasedAmount || 0)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-bg-card border border-warn/30">
                  <span className="text-xs text-text-muted">Comisiones Recaudadas</span>
                  <div className="font-num text-xl font-bold text-[#FFB627] mt-1">
                    {formatCOP(analytics?.totalCommissions || 0)}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-bg-card border border-border overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-border text-text-dim uppercase text-[10px]">
                      <th className="p-3">Orden</th>
                      <th className="p-3">Comprador</th>
                      <th className="p-3">Taller</th>
                      <th className="p-3">Pago</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3 text-right">Total</th>
                      <th className="p-3 text-right">Comisión</th>
                      <th className="p-3 text-right">Neto Taller</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-text-dim">
                          Aún no hay transacciones registradas.
                        </td>
                      </tr>
                    ) : (
                      orders.map((o) => (
                        <tr key={o.id} className="hover:bg-surface/40">
                          <td className="p-3 font-mono font-bold">
                            <Link
                              href={`/pedido/${o.id}`}
                              className="text-primary hover:underline"
                            >
                              {o.id}
                            </Link>
                          </td>
                          <td className="p-3 text-text">{o.buyerName}</td>
                          <td className="p-3 text-text-dim">{o.workshopName}</td>
                          <td className="p-3 font-mono">{o.paymentMethod}</td>
                          <td className="p-3 font-mono text-[11px]">{o.escrowStatus}</td>
                          <td className="p-3 text-right font-num font-bold">
                            {formatCOP(o.total)}
                          </td>
                          <td className="p-3 text-right font-num text-[#FFB627]">
                            {formatCOP(o.platformFee)}
                          </td>
                          <td className="p-3 text-right font-num text-primary">
                            {formatCOP(o.totalWorkshopPayout)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== SECTION 4: ANALYTICS & KPIs (US-37) ===================== */}
          {section === "analytics" && analytics && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-lg text-text">
                    Análisis de Impacto y KPIs del Plan de Marketing (US-37)
                  </h2>
                  <p className="text-xs text-text-dim">
                    Telemetría persistida en Supabase + integración lista para Google Analytics 4 (gtag.js).
                  </p>
                </div>
                <Badge variant={analytics.ga4Enabled ? "verified" : "outline"} className="text-xs">
                  {analytics.ga4Enabled
                    ? "Google Analytics 4: ACTIVO"
                    : "GA4 listo (configura NEXT_PUBLIC_GA_MEASUREMENT_ID)"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-bg-card border border-border">
                  <span className="text-xs text-text-muted">Tasa de Conversión (CR)</span>
                  <div className="font-num text-2xl font-bold text-primary mt-1">
                    {analytics.conversionRate}%
                  </div>
                  <span className="text-[10px] text-text-dim">Meta plan: 2% – 3%</span>
                </div>
                <div className="p-4 rounded-xl bg-bg-card border border-border">
                  <span className="text-xs text-text-muted">Ticket Promedio (AOV)</span>
                  <div className="font-num text-2xl font-bold text-accent mt-1">
                    {formatCOP(analytics.averageOrderValue)}
                  </div>
                  <span className="text-[10px] text-text-dim">
                    {analytics.purchases} compras válidas
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-bg-card border border-border">
                  <span className="text-xs text-text-muted">Índice de Disputas</span>
                  <div className="font-num text-2xl font-bold text-text mt-1">
                    {analytics.disputeRate}%
                  </div>
                  <span className="text-[10px] text-primary">Meta plan: &lt; 5%</span>
                </div>
                <div className="p-4 rounded-xl bg-bg-card border border-border">
                  <span className="text-xs text-text-muted">Talleres Verificados</span>
                  <div className="font-num text-2xl font-bold text-[#FFB627] mt-1">
                    {approvedCount}
                  </div>
                  <span className="text-[10px] text-text-dim">Meta Fase 1: 50–100</span>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-bg-card border border-border space-y-3">
                <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-text">
                  Embudo de Conversión y Captación Multicanal (Eventos en vivo)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Visitas (page_view)</span>
                    <span className="font-num text-lg font-bold text-text">
                      {analytics.pageViews}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Vistas de Producto</span>
                    <span className="font-num text-lg font-bold text-text">
                      {analytics.productViews}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Añadidos al Carrito</span>
                    <span className="font-num text-lg font-bold text-accent">
                      {analytics.addToCartCount}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Inicios de Checkout</span>
                    <span className="font-num text-lg font-bold text-accent">
                      {analytics.checkoutStarts}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Compras Aprobadas</span>
                    <span className="font-num text-lg font-bold text-primary">
                      {analytics.purchases}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Pagos Pendientes / Rechazados</span>
                    <span className="font-num text-lg font-bold text-[#FFB627]">
                      {analytics.pendingPayments} / {analytics.rejectedPayments}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Registros (sign_up)</span>
                    <span className="font-num text-lg font-bold text-primary">
                      {analytics.signUps}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="text-text-muted block">Clics WhatsApp</span>
                    <span className="font-num text-lg font-bold text-primary">
                      {analytics.whatsappClicks}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
