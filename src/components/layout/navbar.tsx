"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  ShoppingBag,
  ShieldCheck,
  Menu,
  X,
  Wrench,
  ShieldAlert,
  ChevronDown,
  ExternalLink,
} from "lucide-react";

const emptySubscribe = () => () => {};

export function Navbar() {
  const pathname = usePathname();
  const { itemCount, setIsOpen } = useCart();
  const { currentUser, initialized, loginAsDemo, logout, hydrateSession } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  const navLinks = [
    { href: "/", label: "Inicio" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/taller", label: "Escaparates" },
    { href: "/escrow", label: "Cómo funciona Escrow" },
    { href: "/mis-pedidos", label: "Mis Pedidos" },
    ...(mounted && currentUser?.role === "ADMIN"
      ? [{ href: "/admin", label: "Admin" }]
      : []),
    ...(mounted && currentUser?.role === "TECHNICIAN"
      ? [{ href: "/panel-taller", label: "Panel Taller" }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center font-bold text-bg text-sm tracking-tighter shadow-[0_0_12px_rgba(0,229,160,0.4)] group-hover:scale-105 transition-transform">
              TR
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-bold text-base tracking-wide text-text">
                  TECH<span className="text-primary">RELIFE</span>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              </div>
              <span className="text-[10px] text-text-muted font-mono tracking-wider uppercase -mt-0.5 hidden sm:block">
                Economía Circular
              </span>
            </div>
          </Link>

          {/* Location badge (Cartagena) */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border text-xs text-text-dim">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            <span className="font-medium text-text">Cartagena</span>
            <span className="text-text-muted">· Bolívar</span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? "text-primary bg-primary-soft border border-primary/40 font-semibold"
                    : "text-text-dim hover:text-text hover:bg-surface"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2.5">
          {/* Auth / Active User Pill */}
          {mounted && initialized && !currentUser && (
            <Link href="/acceso">
              <Button
                variant="default"
                size="sm"
                className="text-xs font-bold px-3 h-8"
              >
                Iniciar sesión
              </Button>
            </Link>
          )}

          {mounted && currentUser && (
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-surface border border-border hover:border-primary/50 text-xs transition-colors"
                title="Cuenta activa y cambio de rol"
              >
                {currentUser.role === "ADMIN" ? (
                  <ShieldAlert className="w-3.5 h-3.5 text-[#FF5A6A]" />
                ) : currentUser.role === "TECHNICIAN" ? (
                  <Wrench className="w-3.5 h-3.5 text-accent" />
                ) : (
                  <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                )}
                <span className="text-text font-medium text-[11px] hidden sm:inline max-w-[110px] truncate">
                  {currentUser.role === "ADMIN"
                    ? "Admin"
                    : currentUser.role === "TECHNICIAN"
                    ? "Técnico"
                    : currentUser.name.split(" ")[0]}
                </span>
                <ChevronDown className="w-3 h-3 text-text-muted" />
              </button>

              {roleDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 rounded-xl bg-bg-card border border-border shadow-2xl p-2 z-50 space-y-1 text-xs"
                  onClick={() => setRoleDropdownOpen(false)}
                >
                  <div className="px-2 py-1.5 border-b border-border mb-1">
                    <div className="text-xs font-bold text-text truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[10px] text-text-muted truncate">
                      {currentUser.email}
                    </div>
                  </div>
                  <div className="px-2 py-1 text-[10px] uppercase font-bold text-text-dim tracking-wider">
                    Cambiar Rol Demo
                  </div>
                  <button
                    onClick={() => loginAsDemo("BUYER")}
                    className={`w-full text-left px-2 py-1.5 rounded-md flex items-center justify-between ${
                      currentUser.role === "BUYER"
                        ? "bg-primary-soft text-primary font-bold"
                        : "text-text-dim hover:text-text hover:bg-surface"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                      Comprador Demo
                    </span>
                    {currentUser.role === "BUYER" && <span>✓</span>}
                  </button>
                  <button
                    onClick={() => loginAsDemo("TECHNICIAN")}
                    className={`w-full text-left px-2 py-1.5 rounded-md flex items-center justify-between ${
                      currentUser.role === "TECHNICIAN"
                        ? "bg-accent-soft text-accent font-bold"
                        : "text-text-dim hover:text-text hover:bg-surface"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-accent" />
                      Técnico Rangel Tech
                    </span>
                    {currentUser.role === "TECHNICIAN" && <span>✓</span>}
                  </button>
                  <button
                    onClick={() => loginAsDemo("ADMIN")}
                    className={`w-full text-left px-2 py-1.5 rounded-md flex items-center justify-between ${
                      currentUser.role === "ADMIN"
                        ? "bg-danger/20 text-danger font-bold"
                        : "text-text-dim hover:text-text hover:bg-surface"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-danger" />
                      Admin TechRelife
                    </span>
                    {currentUser.role === "ADMIN" && <span>✓</span>}
                  </button>
                  <div className="pt-1 border-t border-border mt-1 space-y-1">
                    <Link
                      href="/acceso"
                      className="block px-2 py-1 text-[11px] text-text-muted hover:text-primary"
                    >
                      Cambiar de cuenta →
                    </Link>
                    <button
                      onClick={() => logout()}
                      className="w-full text-left px-2 py-1 text-[11px] text-danger hover:bg-danger/10 rounded"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Escrow badge pill */}
          <Link
            href="/escrow"
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-soft/50 border border-primary/30 text-[11px] font-mono text-primary hover:bg-primary-soft transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            <span>Escrow 48-72h</span>
          </Link>

          {/* Cart Button with Dynamic Badge */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsOpen(true)}
            className="relative flex items-center gap-2 border-border-strong bg-surface hover:border-primary/50 text-text px-3"
            aria-label="Ver carrito"
          >
            <ShoppingBag className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline text-xs font-semibold">Carrito</span>
            {itemCount > 0 ? (
              <span className="font-num text-[10px] font-bold bg-primary text-bg px-1.5 py-0.2 rounded-full min-w-4 text-center">
                {itemCount}
              </span>
            ) : (
              <span className="font-num text-[10px] text-text-muted">0</span>
            )}
          </Button>

          {/* Featured workshop direct shortcut */}
          <Link href="/taller/rangel-tech" className="hidden xl:block">
            <Button variant="neonOutline" size="sm" className="text-xs">
              Ver Taller Rangel Tech
            </Button>
          </Link>

          {/* Mobile hamburger button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-text-dim hover:text-text"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-border bg-bg-card p-4 space-y-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-border text-xs text-text-dim mb-2">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            <span className="font-semibold text-text">Cartagena de Indias</span>
            <span className="text-text-muted">· Cobertura local activa</span>
          </div>
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "text-primary bg-primary-soft border border-primary/40 font-semibold"
                      : "text-text-dim hover:text-text hover:bg-surface"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="pt-2 border-t border-border flex items-center justify-between">
            <Link
              href="/taller/rangel-tech"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              Escaparate Rangel Tech <ExternalLink className="w-3 h-3" />
            </Link>
            <Badge variant="escrow">48-72h Escrow</Badge>
          </div>
        </div>
      )}
    </header>
  );
}
