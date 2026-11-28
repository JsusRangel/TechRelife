"use client";

import React from "react";
import { ProductFilterState, ProductCategory, QualityGrade, CartagenaNeighborhood } from "@/types/domain";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { Button } from "@/components/ui/button";
import {
  RotateCcw,
  SlidersHorizontal,
  MapPin,
  Cpu,
  Tv2,
  MemoryStick,
  CircuitBoard,
  HardDrive,
  Zap,
} from "lucide-react";

interface FilterSidebarProps {
  filters: ProductFilterState;
  onChange: (filters: ProductFilterState) => void;
  totalResults: number;
}

export function FilterSidebar({
  filters,
  onChange,
  totalResults,
}: FilterSidebarProps) {
  const updateFilter = <K extends keyof ProductFilterState>(
    key: K,
    value: ProductFilterState[K]
  ) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const resetFilters = () => {
    onChange({
      search: "",
      category: "todas",
      grade: "todos",
      socket: "todos",
      neighborhood: "todos",
      sortBy: "relevance",
    });
  };

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case "procesadores":
        return <Cpu className="w-3.5 h-3.5" />;
      case "graficas":
        return <Tv2 className="w-3.5 h-3.5" />;
      case "ram":
        return <MemoryStick className="w-3.5 h-3.5" />;
      case "placas":
        return <CircuitBoard className="w-3.5 h-3.5" />;
      case "almacenamiento":
        return <HardDrive className="w-3.5 h-3.5" />;
      case "fuentes":
        return <Zap className="w-3.5 h-3.5" />;
      default:
        return null;
    }
  };

  return (
    <aside className="w-full lg:w-64 bg-bg-card border border-border rounded-xl p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          <span className="font-heading font-bold text-sm tracking-wide text-text uppercase">
            Filtros
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={resetFilters}
          className="h-7 px-2 text-[11px] text-text-muted hover:text-primary gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Limpiar</span>
        </Button>
      </div>

      {/* Category Filter */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-text-dim block">
          Categoría
        </label>
        <div className="flex flex-wrap lg:flex-col gap-1.5">
          <button
            onClick={() => updateFilter("category", "todas")}
            className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center justify-between ${
              filters.category === "todas"
                ? "bg-primary-soft text-primary border border-primary/40 font-semibold"
                : "text-text-dim hover:text-text hover:bg-surface border border-transparent"
            }`}
          >
            <span>Todas las categorías</span>
          </button>
          {PLATFORM_CONFIG.categories.map((cat) => {
            const isSelected = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => updateFilter("category", cat.id)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  isSelected
                    ? "bg-primary-soft text-primary border border-primary/40 font-semibold"
                    : "text-text-dim hover:text-text hover:bg-surface border border-transparent"
                }`}
              >
                {getCategoryIcon(cat.id)}
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grade Filter */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-text-dim block">
          Grado de Calidad
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => updateFilter("grade", "todos")}
            className={`px-2 py-1.5 rounded-md text-xs font-medium text-center transition-colors border ${
              filters.grade === "todos"
                ? "bg-primary-soft text-primary border-primary"
                : "bg-surface text-text-dim border-border hover:border-border-strong"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => updateFilter("grade", "GRADO_A")}
            className={`px-2 py-1.5 rounded-md text-xs font-bold text-center transition-colors border ${
              filters.grade === "GRADO_A"
                ? "bg-[#00E5A0]/20 text-[#00E5A0] border-[#00E5A0]"
                : "bg-surface text-text-dim border-border hover:border-[#00E5A0]/50"
            }`}
          >
            Grado A
          </button>
          <button
            onClick={() => updateFilter("grade", "GRADO_B")}
            className={`px-2 py-1.5 rounded-md text-xs font-bold text-center transition-colors border ${
              filters.grade === "GRADO_B"
                ? "bg-[#4FC3F7]/20 text-[#4FC3F7] border-[#4FC3F7]"
                : "bg-surface text-text-dim border-border hover:border-[#4FC3F7]/50"
            }`}
          >
            Grado B
          </button>
          <button
            onClick={() => updateFilter("grade", "GRADO_C")}
            className={`px-2 py-1.5 rounded-md text-xs font-bold text-center transition-colors border ${
              filters.grade === "GRADO_C"
                ? "bg-[#FFB627]/20 text-[#FFB627] border-[#FFB627]"
                : "bg-surface text-text-dim border-border hover:border-[#FFB627]/50"
            }`}
          >
            Grado C
          </button>
        </div>
        <button
          onClick={() => updateFilter("grade", "REPUESTOS")}
          className={`w-full px-2 py-1.5 rounded-md text-xs font-medium text-center transition-colors border ${
            filters.grade === "REPUESTOS"
              ? "bg-[#1B232F] text-text border-border-strong font-semibold"
              : "bg-surface/50 text-text-muted border-border hover:border-border-strong"
          }`}
        >
          Repuestos / Extracción
        </button>
      </div>

      {/* Socket Filter */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-text-dim block">
          Socket / Interfaz
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => updateFilter("socket", "todos")}
            className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border ${
              filters.socket === "todos"
                ? "bg-primary-soft text-primary border-primary font-bold"
                : "bg-surface text-text-dim border-border hover:border-border-strong"
            }`}
          >
            Todos
          </button>
          {PLATFORM_CONFIG.sockets.map((s) => (
            <button
              key={s}
              onClick={() => updateFilter("socket", s)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border ${
                filters.socket === s
                  ? "bg-primary-soft text-primary border-primary font-bold"
                  : "bg-surface text-text-dim border-border hover:border-border-strong"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Location in Cartagena Filter */}
      <div className="space-y-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-text-dim flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-accent" />
          <span>Ubicación en Cartagena</span>
        </label>
        <div className="space-y-1">
          <button
            onClick={() => updateFilter("neighborhood", "todos")}
            className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              filters.neighborhood === "todos"
                ? "bg-primary-soft text-primary border border-primary/40 font-semibold"
                : "text-text-dim hover:text-text hover:bg-surface border border-transparent"
            }`}
          >
            Toda la ciudad
          </button>
          {PLATFORM_CONFIG.neighborhoods.map((n) => (
            <button
              key={n}
              onClick={() => updateFilter("neighborhood", n)}
              className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filters.neighborhood === n
                  ? "bg-accent-soft text-accent border border-accent/40 font-semibold"
                  : "text-text-dim hover:text-text hover:bg-surface border border-transparent"
              }`}
            >
              Cartagena · {n}
            </button>
          ))}
        </div>
      </div>

      {/* Escrow badge summary */}
      <div className="p-3 rounded-lg bg-surface border border-primary/20 space-y-1.5 text-[11px]">
        <div className="font-semibold text-primary flex items-center gap-1">
          <span>Custodia de Pago Escrow</span>
        </div>
        <p className="text-text-muted leading-tight">
          Todos los componentes incluyen ventana de prueba de 48–72h con retención de fondos.
        </p>
      </div>
    </aside>
  );
}
