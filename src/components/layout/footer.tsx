import React from "react";
import Link from "next/link";
import { ShieldCheck, MapPin, Recycle, MessageCircle, Mail } from "lucide-react";
import { PLATFORM_CONFIG } from "@/config/platform.config";

export function Footer() {
  const { channels, legal } = PLATFORM_CONFIG;

  return (
    <footer className="w-full border-t border-border bg-bg-elev/90 relative overflow-hidden mt-auto">
      <div className="grid-bg opacity-30" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {/* Brand info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-primary flex items-center justify-center font-bold text-bg text-xs">
                TR
              </div>
              <span className="font-heading font-bold text-base tracking-wide text-text">
                TECH<span className="text-primary">RELIFE</span>
              </span>
            </div>
            <p className="text-xs text-text-dim leading-relaxed">
              Plataforma de Economía Circular para Hardware Reacondicionado. Mercado
              bilateral y escaparates de técnicos verificados en Cartagena de Indias.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-text-muted">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              <span>Cartagena · Bolívar, Colombia</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-dim">
              Explorar Plataforma
            </h4>
            <ul className="space-y-1.5 text-xs text-text-muted">
              <li>
                <Link href="/marketplace" className="hover:text-primary transition-colors">
                  Marketplace Global
                </Link>
              </li>
              <li>
                <Link href="/taller" className="hover:text-primary transition-colors">
                  Escaparates de Talleres
                </Link>
              </li>
              <li>
                <Link href="/registrar-taller" className="hover:text-primary transition-colors">
                  Registrar mi Taller
                </Link>
              </li>
              <li>
                <Link href="/escrow" className="hover:text-primary transition-colors">
                  Custodia de Pago Escrow
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Compliance Colombia */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-dim">
              Marco Legal (Colombia)
            </h4>
            <ul className="space-y-1.5 text-xs text-text-muted">
              <li>
                <Link href="/legal/privacidad" className="hover:text-primary transition-colors">
                  Protección de Datos (Ley 1581)
                </Link>
              </li>
              <li>
                <Link href="/legal/terminos" className="hover:text-primary transition-colors">
                  Términos y Condiciones (Ley 527)
                </Link>
              </li>
              <li>
                <Link href="/legal/garantias" className="hover:text-primary transition-colors">
                  Garantías y Retracto (Ley 1480)
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="hover:text-primary transition-colors">
                  Mapa del Sitio (SEO)
                </Link>
              </li>
            </ul>
          </div>

          {/* Multichannel & Escrow Guarantee */}
          <div className="space-y-3 p-3.5 rounded-lg bg-surface border border-border">
            <div className="flex items-center gap-1.5 text-primary text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Garantía Escrow 48–72h</span>
            </div>
            <p className="text-[11px] text-text-dim leading-snug">
              Atención multicanal en Cartagena y respaldo ante fallas técnicas durante la ventana de prueba.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={channels.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-primary-soft border border-primary/40 text-[11px] text-primary hover:bg-primary/20"
              >
                <MessageCircle className="w-3 h-3" />
                WhatsApp
              </a>
              <a
                href={channels.email}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-bg border border-border text-[11px] text-text-dim hover:text-text"
              >
                <Mail className="w-3 h-3" />
                {legal.supportEmail}
              </a>
            </div>
            <div className="pt-1 flex items-center gap-2 text-[10px] text-text-muted">
              <Recycle className="w-3.5 h-3.5 text-primary" />
              <span>ODS 12 · Economía Circular y Reducción de e-waste</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-text-muted">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>TechRelife © 2026 · Universidad de Cartagena · Comercio Electrónico</span>
          </div>
          <div className="font-mono text-[10px] text-text-faint">
            Ley 1581 de 2012 · Ley 1480 de 2011 · Custodia Escrow 48–72h
          </div>
        </div>
      </div>
    </footer>
  );
}
