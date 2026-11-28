"use client";

import React, { useState, useMemo } from "react";
import { Product, Workshop, ProductFilterState } from "@/types/domain";
import { ProductCard } from "@/components/marketplace/product-card";
import { FilterSidebar } from "@/components/marketplace/filter-sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Cpu,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

interface MarketplaceViewProps {
  initialProducts: Product[];
  workshops: Workshop[];
}

export function MarketplaceView({
  initialProducts,
  workshops,
}: MarketplaceViewProps) {
  const [filters, setFilters] = useState<ProductFilterState>({
    search: "",
    category: "todas",
    grade: "todos",
    socket: "todos",
    neighborhood: "todos",
    sortBy: "relevance",
  });

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.category !== "todas") count++;
    if (filters.grade !== "todos") count++;
    if (filters.socket !== "todos") count++;
    if (filters.neighborhood !== "todos") count++;
    if (filters.search.trim().length > 0) count++;
    return count;
  }, [filters]);

  // Workshop lookup map
  const workshopMap = useMemo(() => {
    const map = new Map<string, Workshop>();
    workshops.forEach((w) => map.set(w.id, w));
    return map;
  }, [workshops]);

  // Client-side filtering & sorting
  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    // Search query
    if (filters.search.trim().length > 0) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          (p.socket && p.socket.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Category
    if (filters.category !== "todas") {
      list = list.filter((p) => p.category === filters.category);
    }

    // Quality Grade
    if (filters.grade !== "todos") {
      list = list.filter((p) => p.grade === filters.grade);
    }

    // Socket
    if (filters.socket !== "todos") {
      list = list.filter((p) => p.socket === filters.socket);
    }

    // Cartagena Neighborhood
    if (filters.neighborhood !== "todos") {
      list = list.filter((p) => {
        const w = workshopMap.get(p.workshopId);
        return w?.neighborhood === filters.neighborhood;
      });
    }

    // Sort
    switch (filters.sortBy) {
      case "price_asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "distance":
        list.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      case "rating":
        list.sort((a, b) => {
          const rA = workshopMap.get(a.workshopId)?.rating ?? 0;
          const rB = workshopMap.get(b.workshopId)?.rating ?? 0;
          return rB - rA;
        });
        break;
      case "relevance":
      default:
        list.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return b.healthReport.score - a.healthReport.score;
        });
        break;
    }

    return list;
  }, [initialProducts, filters, workshopMap]);

  return (
    <div className="space-y-6">
      {/* Top Search & Filter Bar */}
      <div className="p-4 rounded-xl bg-bg-card border border-border shadow-lg relative overflow-hidden">
        <div className="glow-primary opacity-20 -top-20 -right-20" />
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative z-10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Buscar componentes: socket AM4, RTX, DDR4, Samsung SSD..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              className="pl-9 h-11 bg-surface border-border focus-visible:ring-primary text-sm text-text placeholder:text-text-muted"
            />
            {filters.search && (
              <button
                onClick={() => setFilters((prev) => ({ ...prev, search: "" }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile filter sheet trigger */}
            <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden h-11 px-3 border-border bg-surface text-text gap-2"
                >
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                  <span>Filtrar componentes</span>
                  {activeFiltersCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-primary text-bg font-num font-bold text-[10px] flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[320px] sm:w-[380px] p-0 bg-bg-card border-r border-border-strong flex flex-col text-text overflow-hidden"
              >
                <SheetHeader className="p-4 border-b border-border bg-bg-elev/90">
                  <SheetTitle className="text-sm font-heading font-bold text-text flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-primary" />
                    <span>Filtros de Búsqueda</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto p-4">
                  <FilterSidebar
                    filters={filters}
                    onChange={(f) => {
                      setFilters(f);
                    }}
                    totalResults={filteredProducts.length}
                  />
                </div>
              </SheetContent>
            </Sheet>

            {/* Quick search button */}
            <Button
              variant="default"
              size="sm"
              className="h-11 px-5 font-bold"
              onClick={() => {
                // Focus / trigger
              }}
            >
              Buscar
            </Button>
          </div>
        </div>
      </div>

      {/* Main Layout: Sidebar + Grid */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Desktop Sidebar (Fixed on lg:) */}
        <div className="hidden lg:block shrink-0">
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            totalResults={filteredProducts.length}
          />
        </div>

        {/* Products Area */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          {/* Header row with count & sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-surface/50 border border-border text-xs">
            <div className="flex items-center gap-2 text-text">
              <span className="font-num font-bold text-primary text-sm">
                {filteredProducts.length}
              </span>
              <span className="text-text-dim">componentes testeados listados</span>
              <span className="text-text-muted hidden sm:inline">·</span>
              <span className="text-text-muted hidden sm:inline flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                Custodia Escrow 48-72h
              </span>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-text-muted" />
              <label htmlFor="sort-select" className="text-text-muted text-[11px]">
                Ordenar por:
              </label>
              <select
                id="sort-select"
                aria-label="Ordenar por"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as ProductFilterState["sortBy"],
                  }))
                }
                className="bg-bg-card border border-border text-text text-xs rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="relevance">Mejor coincidencia / Salud</option>
                <option value="rating">Mayor reputación del taller</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
                <option value="distance">Menor distancia (Cartagena)</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="p-12 rounded-xl bg-bg-card border border-border text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-surface border border-border mx-auto flex items-center justify-center text-text-muted">
                <Cpu className="w-6 h-6 opacity-40" />
              </div>
              <h3 className="font-heading font-semibold text-text text-base">
                No encontramos componentes con esos filtros
              </h3>
              <p className="text-xs text-text-dim max-w-sm mx-auto">
                Prueba relajando la categoría, el socket o cambiando el grado de calidad
                seleccionado.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setFilters({
                    search: "",
                    category: "todas",
                    grade: "todos",
                    socket: "todos",
                    neighborhood: "todos",
                    sortBy: "relevance",
                  })
                }
                className="gap-1 mt-2 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restablecer filtros
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  workshop={workshopMap.get(product.workshopId)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
