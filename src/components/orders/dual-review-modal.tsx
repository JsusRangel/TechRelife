"use client";

import React, { useState } from "react";
import { DualReview } from "@/types/domain";
import { Button } from "@/components/ui/button";
import { Star, ShieldCheck, CheckCircle2, X } from "lucide-react";

interface DualReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (review: DualReview) => Promise<void>;
  productTitle: string;
  technicianName: string;
}

export function DualReviewModal({
  isOpen,
  onClose,
  onSubmit,
  productTitle,
  technicianName,
}: DualReviewModalProps) {
  const [productRating, setProductRating] = useState(5);
  const [productComment, setProductComment] = useState("");
  const [technicianRating, setTechnicianRating] = useState(5);
  const [technicianComment, setTechnicianComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await onSubmit({
        productRating,
        productComment: productComment.trim() || "Hardware recibido en excelente estado operativo.",
        technicianRating,
        technicianComment:
          technicianComment.trim() || "Atención técnica rápida y rigurosa en el protocolo.",
        submittedAt: new Date().toISOString(),
      });
      onClose();
    } catch (err) {
      console.error("Error submitting review:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in-0">
      <div className="w-full max-w-lg rounded-xl bg-bg-card border border-border shadow-2xl p-6 text-text space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-text-muted hover:text-text p-1 rounded-md"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Custodia Escrow Completada</span>
          </div>
          <h3 className="text-lg font-heading font-bold text-text">
            Calificación Dual TechRelife
          </h3>
          <p className="text-xs text-text-dim">
            Evalúa por separado el estado del hardware y la atención profesional del técnico verificado.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Section 1: Product Review */}
          <div className="p-4 rounded-lg bg-surface border border-border space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-text">
                  1. Estado del Componente
                </h4>
                <p className="text-[11px] text-text-muted truncate max-w-[280px]">
                  {productTitle}
                </p>
              </div>
              {/* Star Rating */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setProductRating(star)}
                    className="p-0.5 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= productRating
                          ? "fill-[#FFB627] text-[#FFB627]"
                          : "text-border fill-transparent"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              placeholder="¿Qué tal las temperaturas, frecuencias y estado físico? (ej. Pasta térmica fresca, cero ruidos eléctricos...)"
              value={productComment}
              onChange={(e) => setProductComment(e.target.value)}
              className="w-full bg-bg border border-border rounded-md p-2.5 text-xs text-text placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary h-18 resize-none"
            />
          </div>

          {/* Section 2: Technician Review */}
          <div className="p-4 rounded-lg bg-surface border border-border space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-text">
                  2. Atención y Diagnóstico Técnico
                </h4>
                <p className="text-[11px] text-text-muted truncate max-w-[280px]">
                  Técnico: {technicianName}
                </p>
              </div>
              {/* Star Rating */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setTechnicianRating(star)}
                    className="p-0.5 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= technicianRating
                          ? "fill-[#00E5A0] text-[#00E5A0]"
                          : "text-border fill-transparent"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              placeholder="¿Cómo fue la entrega, puntualidad y asesoría técnica? (ej. Excelente trato, me explicó las curvas de voltaje...)"
              value={technicianComment}
              onChange={(e) => setTechnicianComment(e.target.value)}
              className="w-full bg-bg border border-border rounded-md p-2.5 text-xs text-text placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary h-18 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="default"
              size="sm"
              disabled={isSubmitting}
              className="gap-1.5 font-bold"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? "Guardando..." : "Publicar Reseña Doble"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
