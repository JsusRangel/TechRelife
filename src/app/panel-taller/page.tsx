"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import {
  Product,
  ProductCategory,
  QualityGrade,
  Workshop,
} from "@/types/domain";
import { formatCOP } from "@/lib/formatters";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import {
  getWorkshopById,
  getProductsByWorkshopId,
  createProduct,
  toggleProductActive,
  updateProductStock,
} from "@/services/catalog.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Store,
  ShieldCheck,
  PlusCircle,
  Package,
  Activity,
  AlertCircle,
  Clock,
  Sparkles,
  ExternalLink,
  Power,
  CheckCircle2,
  Cpu,
} from "lucide-react";

export default function PanelTallerPage() {
  const { currentUser, loginAsDemo } = useAuthStore();

  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ProductCategory>("procesadores");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [socket, setSocket] = useState("AM4");
  const [formFactor, setFormFactor] = useState("ATX");
  const [price, setPrice] = useState<number>(180000);
  const [stock, setStock] = useState<number>(1);
  const [grade, setGrade] = useState<QualityGrade>("GRADO_A");

  // Health report state
  const [thermalTest, setThermalTest] = useState("Curvas térmicas estables bajo FurMark/OCCT: max 68°C. Pasta térmica renovada.");
  const [electricalTest, setElectricalTest] = useState("Líneas de alimentación y voltajes dentro de tolerancia de ±2%, rizado nulo.");
  const [pinsStatus, setPinsStatus] = useState("Pines y pistas de contacto 100% rectos y libres de salinidad marina.");
  const [healthScore, setHealthScore] = useState<number>(98);
  const [notes, setNotes] = useState("Equipo certificado para garantía Escrow TechRelife de 48–72 horas.");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const workshopId = currentUser?.workshopId;

    async function fetchWorkshop() {
      if (!workshopId) {
        if (active) {
          setWorkshop(null);
          setProducts([]);
          setLoading(false);
        }
        return;
      }
      const ws = await getWorkshopById(workshopId);
      if (!active) return;
      setWorkshop(ws);
      if (ws) {
        const items = await getProductsByWorkshopId(ws.id);
        if (active) setProducts(items);
      }
      if (active) setLoading(false);
    }

    fetchWorkshop();
    return () => {
      active = false;
    };
  }, [currentUser?.workshopId]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!workshop) {
      setError("No hay un taller vinculado para asociar la pieza.");
      return;
    }
    if (!title.trim() || !brand.trim()) {
      setError("Por favor completa el título y la marca del componente.");
      return;
    }

    try {
      setIsSubmitting(true);
      const newProduct = await createProduct({
        title: title.trim(),
        category,
        brand: brand.trim(),
        model: model.trim() || title.trim(),
        socket: socket.trim() || undefined,
        formFactor: formFactor.trim() || undefined,
        grade,
        price,
        stock,
        workshopId: workshop.id,
        distanceKm: 2.5,
        specs: {
          Fabricante: brand.trim(),
          Modelo: model.trim() || title.trim(),
          Socket: socket.trim(),
          "Factor de Forma": formFactor.trim(),
        },
        healthReport: {
          thermalTest: thermalTest.trim(),
          electricalTest: electricalTest.trim(),
          pinsStatus: pinsStatus.trim(),
          score: healthScore,
          testedByWorkshopId: workshop.id,
          testedAt: new Date().toISOString(),
          notes: notes.trim(),
        },
        featured: false,
      });

      setSuccessMessage(`¡Pieza "${newProduct.title}" publicada con éxito en el Marketplace!`);
      // Reset form
      setTitle("");
      setModel("");
      // Reload inventory
      const updated = await getProductsByWorkshopId(workshop.id);
      setProducts(updated);
    } catch (err) {
      console.error("Error creating product:", err);
      setError("Ocurrió un error al publicar el componente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (productId: string) => {
    const updated = await toggleProductActive(productId);
    if (updated && workshop) {
      const items = await getProductsByWorkshopId(workshop.id);
      setProducts(items);
    }
  };

  const handleStockDelta = async (productId: string, newStock: number) => {
    const updated = await updateProductStock(productId, newStock);
    if (updated && workshop) {
      const items = await getProductsByWorkshopId(workshop.id);
      setProducts(items);
    }
  };

  if (!currentUser || currentUser.role !== "TECHNICIAN") {
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-surface border border-border mx-auto flex items-center justify-center text-text-muted">
          <Store className="w-8 h-8 opacity-40 text-accent" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-text">
          Consola Exclusiva de Técnicos
        </h1>
        <p className="text-xs sm:text-sm text-text-dim">
          Para publicar piezas y gestionar tu inventario en TechRelife, debes contar con una cuenta de Técnico.
        </p>
        <div className="pt-2">
          <Button
            variant="default"
            size="lg"
            onClick={() => loginAsDemo("TECHNICIAN")}
            className="gap-2 font-bold"
          >
            <Sparkles className="w-4 h-4" />
            <span>Iniciar como Técnico Demo (Rangel Tech)</span>
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl text-center space-y-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-text-muted">Cargando consola del taller...</p>
      </div>
    );
  }

  // If technician has not registered a workshop yet
  if (!workshop) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-surface border border-border mx-auto flex items-center justify-center text-text-muted">
          <Store className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-text">
          Aún no tienes un taller registrado
        </h1>
        <p className="text-sm text-text-dim">
          Para publicar hardware reacondicionado y recibir pagos protegidos con Escrow, primero registra tu taller en Cartagena para someterlo a verificación técnica.
        </p>
        <Link href="/registrar-taller">
          <Button variant="default" size="lg" className="font-bold">
            Registrar mi Taller en Cartagena
          </Button>
        </Link>
      </div>
    );
  }

  // If technician's workshop is PENDING
  if (workshop.verificationStatus === "PENDING") {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-warn/15 border border-warn/40 mx-auto flex items-center justify-center text-warn">
          <Clock className="w-8 h-8" />
        </div>
        <Badge className="bg-warn/15 text-warn border-warn/40 px-3 py-1 text-xs">
          Auditoría en Curso: PENDIENTE DE APROBACIÓN
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text">
          Taller &ldquo;{workshop.name}&rdquo; en Revisión
        </h1>
        <p className="text-sm text-text-dim max-w-md mx-auto">
          Por el protocolo de seguridad y calidad de TechRelife, no puedes publicar componentes en el catálogo público hasta que el Administrador valide tus credenciales e instrumental técnico.
        </p>

        <div className="p-4 rounded-xl bg-bg-card border border-border text-left max-w-md mx-auto space-y-2 text-xs">
          <div className="font-bold text-text">Aprobación en Panel Administrativo:</div>
          <p className="text-text-dim">
            Un Administrador puede auditar y aprobar esta solicitud en tiempo real desde la consola <code>/admin</code>.
          </p>
          <div className="pt-2">
            <Link href="/admin">
              <Button variant="default" size="sm" className="w-full gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Ir al Panel de Administración (/admin)</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If technician's workshop is REJECTED
  if (workshop.verificationStatus === "REJECTED") {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-danger/15 border border-danger/40 mx-auto flex items-center justify-center text-danger">
          <AlertCircle className="w-8 h-8" />
        </div>
        <Badge className="bg-danger/15 text-danger border-danger/40 px-3 py-1 text-xs">
          Solicitud Rechazada
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text">
          Taller &ldquo;{workshop.name}&rdquo; no certificado
        </h1>
        <p className="text-sm text-text-dim max-w-md mx-auto">
          Motivo registrado por la administración: {workshop.rejectionReason || "No cumplió con el protocolo instrumental."}
        </p>
      </div>
    );
  }

  // APPROVED WORKSHOP — Full Management Console
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="verified" className="text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              Técnico Verificado Oficial
            </Badge>
            <span className="text-xs text-text-muted font-mono">
              {workshop.neighborhood}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text">
            Consola del Taller: {workshop.name}
          </h1>
          <p className="text-xs sm:text-sm text-text-dim">
            Publicación de hardware testeado, informes técnicos de salud y gestión de inventario en Cartagena.
          </p>
        </div>

        <Link href={`/taller/${workshop.slug}`} target="_blank">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <span>Ver mi Escaparate Público</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {successMessage && (
        <div className="p-4 rounded-lg bg-primary-soft border border-primary/40 text-primary text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form: Publish New Component (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleCreateProduct}
            className="p-5 rounded-xl bg-bg-card border border-border space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-xs font-heading font-bold text-text uppercase tracking-wider flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-primary" />
                <span>Publicar Nuevo Componente (US-05)</span>
              </h2>
              <Badge variant="escrow" className="text-[10px]">
                Custodia 48–72h Obligatoria
              </Badge>
            </div>

            {/* Basic technical info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-text-dim block">
                  Título comercial del componente *
                </label>
                <Input
                  type="text"
                  placeholder="Ej. Intel Core i7-10700K 3.8GHz"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Categoría de hardware *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full bg-surface border border-border text-text text-xs rounded-md h-10 px-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {PLATFORM_CONFIG.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Marca / Fabricante *
                </label>
                <Input
                  type="text"
                  placeholder="Intel, AMD, ASUS, MSI..."
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  required
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Socket / Interfaz
                </label>
                <Input
                  type="text"
                  placeholder="LGA1200, AM4, PCIe 4.0, M.2..."
                  value={socket}
                  onChange={(e) => setSocket(e.target.value)}
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Factor de forma
                </label>
                <Input
                  type="text"
                  placeholder="ATX, Micro-ATX, M.2 2280..."
                  value={formFactor}
                  onChange={(e) => setFormFactor(e.target.value)}
                  className="bg-surface border-border text-text text-sm h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Precio en COP * ({formatCOP(price)})
                </label>
                <Input
                  type="number"
                  min={1000}
                  step={1000}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  required
                  className="bg-surface border-border text-text text-sm h-10 font-num font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-dim block">
                  Stock inicial *
                </label>
                <Input
                  type="number"
                  min={1}
                  max={50}
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value))}
                  required
                  className="bg-surface border-border text-text text-sm h-10 font-num"
                />
              </div>
            </div>

            {/* Quality Grade Selector */}
            <div className="space-y-2 pt-1">
              <label className="text-xs font-medium text-text-dim block">
                Grado de Calidad Estandarizado:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["GRADO_A", "GRADO_B", "GRADO_C", "REPUESTOS"] as QualityGrade[]).map(
                  (g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setGrade(g)}
                      className={`p-2 rounded-lg border text-center text-xs font-bold transition-all ${
                        grade === g
                          ? g === "GRADO_A"
                            ? "bg-[#00E5A0]/20 text-[#00E5A0] border-[#00E5A0]"
                            : g === "GRADO_B"
                            ? "bg-[#4FC3F7]/20 text-[#4FC3F7] border-[#4FC3F7]"
                            : g === "GRADO_C"
                            ? "bg-[#FFB627]/20 text-[#FFB627] border-[#FFB627]"
                            : "bg-surface text-text border-border-strong"
                          : "bg-surface text-text-dim border-border hover:border-border-strong"
                      }`}
                    >
                      {g.replace("_", " ")}
                    </button>
                  )
                )}
              </div>
              <p className="text-[11px] text-text-dim bg-surface border border-border rounded-md px-3 py-2">
                <strong className="text-text">
                  {PLATFORM_CONFIG.grades[grade].label} ({PLATFORM_CONFIG.grades[grade].name}):
                </strong>{" "}
                {PLATFORM_CONFIG.grades[grade].description}
                {grade === "REPUESTOS"
                  ? " (Informe funcional opcional para piezas de extracción.)"
                  : " (Informe funcional obligatorio para Grados A/B/C.)"}
              </p>
            </div>

            {/* Technical Health Report Section */}
            <div className="p-4 rounded-lg bg-surface border border-primary/30 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  <span className="text-xs font-heading font-bold text-text uppercase tracking-wider">
                    Ficha Técnica de Salud y Pruebas de Banco
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-primary">
                  {healthScore}% Salud
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-text-dim block">
                  1. Prueba de Estrés Térmico (Curvas bajo carga){grade !== "REPUESTOS" ? " *" : ""}
                </label>
                <Input
                  type="text"
                  value={thermalTest}
                  onChange={(e) => setThermalTest(e.target.value)}
                  className="bg-bg border-border text-xs text-text h-9"
                  required={grade !== "REPUESTOS"}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-text-dim block">
                  2. Prueba Eléctrica (Líneas de voltaje y rizado){grade !== "REPUESTOS" ? " *" : ""}
                </label>
                <Input
                  type="text"
                  value={electricalTest}
                  onChange={(e) => setElectricalTest(e.target.value)}
                  className="bg-bg border-border text-xs text-text h-9"
                  required={grade !== "REPUESTOS"}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-text-dim block">
                  3. Estado de Pines / Integridad Física{grade !== "REPUESTOS" ? " *" : ""}
                </label>
                <Input
                  type="text"
                  value={pinsStatus}
                  onChange={(e) => setPinsStatus(e.target.value)}
                  className="bg-bg border-border text-xs text-text h-9"
                  required={grade !== "REPUESTOS"}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-text-dim block">
                    Puntaje de Salud (0 a 100%)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={healthScore}
                    onChange={(e) => setHealthScore(Number(e.target.value))}
                    className="bg-bg border-border text-xs text-text h-9 font-num font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-text-dim block">
                    Observaciones técnicas
                  </label>
                  <Input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-bg border-border text-xs text-text h-9"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 font-bold text-xs gap-1.5"
            >
              {isSubmitting ? (
                <span>Publicando en el Marketplace...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Publicar Componente con Garantía Escrow</span>
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Inventory List: Own Items (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-bg-card border border-border space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-accent" />
                <h2 className="text-xs font-heading font-bold text-text uppercase tracking-wider">
                  Inventario del Taller ({products.length})
                </h2>
              </div>
              <span className="text-[11px] text-text-dim font-mono">
                US-10 Gestión de Stock
              </span>
            </div>

            {products.length === 0 ? (
              <div className="py-12 text-center text-text-dim space-y-2 text-xs">
                <Cpu className="w-8 h-8 opacity-40 mx-auto" />
                <p>Aún no has publicado componentes para este taller.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                {products.map((item) => {
                  const isPaused = item.isActive === false;
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-lg border transition-all space-y-2.5 ${
                        isPaused
                          ? "bg-surface/30 border-border/60 opacity-60"
                          : "bg-surface border-border hover:border-border-strong"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-xs text-text truncate">
                              {item.title}
                            </span>
                            {isPaused ? (
                              <Badge className="bg-text-muted/20 text-text-muted text-[9px] px-1.5 py-0 h-4">
                                Pausado
                              </Badge>
                            ) : (
                              <Badge className="bg-primary/20 text-primary text-[9px] px-1.5 py-0 h-4">
                                Activo
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-text-muted mt-0.5">
                            <span>{item.category}</span>
                            {item.socket && <span>· {item.socket}</span>}
                            <span>· {item.healthReport.score}% Salud</span>
                          </div>
                        </div>

                        <Link href={`/producto/${item.slug}`} target="_blank">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-text-muted hover:text-primary"
                            title="Ver en tienda"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-border/50 text-xs">
                        <span className="font-num font-bold text-primary">
                          {formatCOP(item.price)}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* Stock Controls */}
                          <div className="flex items-center gap-1 font-mono text-xs text-text-dim">
                            <span>Stock:</span>
                            <button
                              onClick={() => handleStockDelta(item.id, Math.max(0, item.stock - 1))}
                              className="px-1.5 py-0.5 bg-bg rounded border border-border hover:text-primary"
                            >
                              -
                            </button>
                            <span className="font-bold text-text px-1">
                              {item.stock}
                            </span>
                            <button
                              onClick={() => handleStockDelta(item.id, item.stock + 1)}
                              className="px-1.5 py-0.5 bg-bg rounded border border-border hover:text-primary"
                            >
                              +
                            </button>
                          </div>

                          {/* Pause / Resume Button */}
                          <Button
                            variant={isPaused ? "default" : "outline"}
                            size="sm"
                            className="h-7 px-2 text-[10px] gap-1"
                            onClick={() => handleToggleActive(item.id)}
                          >
                            <Power className="w-3 h-3" />
                            <span>{isPaused ? "Activar" : "Pausar"}</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
