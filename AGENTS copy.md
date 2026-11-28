# AGENTS.md — Reglas de Arquitectura y Diseño para TechRelife

## 1. Regla Cero: Prohibido Hardcodear
- **NUNCA** escribas listas de productos, precios, talleres, servicios técnicos, categorías o filtros directamente dentro de archivos `.tsx` de interfaz (`components/` o `app/`).
- Todo dato debe provenir de contratos tipados en `src/types/domain.ts` y consumirse a través de funciones asíncronas en `src/services/` (ej. `getProducts()`, `getWorkshopBySlug()`).
- En esta fase de maquetado, `src/services/` leerá desde un repositorio desacoplado (`src/repositories/mock-data.ts`) con la misma firma asíncrona (`Promise<T>`) que tendrá Prisma/PostgreSQL en la Fase 2, para cambiar la fuente de datos sin tocar la UI.
- Los textos de interfaz estáticos, comisiones y configuraciones de negocio (ej. ventana Escrow 48-72h, porcentajes de comisión) deben vivir en `src/config/platform.config.ts`.

## 2. Sistema de Diseño ("Eco-Carbón")
- Respeta estrictamente los tokens visuales definidos en `_references/comercp.html`:
  - Fondo base (`--bg`): `#0B0F14`
  - Fondo elevado (`--bg-elev`): `#121821`
  - Superficie de tarjetas (`--bg-card`): `#161D27`
  - Superficie secundaria (`--surface`): `#1B232F`
  - Bordes (`--border` / `--border-strong`): `#232C3A` / `#2E3848`
  - Primario (`--primary` - Verde Neón): `#00E5A0` (tinte suave `#00E5A022`)
  - Acento (`--accent` - Cian): `#4FC3F7` (tinte suave `#4FC3F722`)
  - Alerta / Grado C (`--warn`): `#FFB627`
  - Peligro / Disputa (`--danger`): `#FF5A6A`
  - Texto principal / secundario / tenue: `#F1F5F9` / `#A8B3C4` / `#6B7689`
- Tipografías (Google Fonts vía `next/font/google`):
  - Títulos: `Space Grotesk`
  - Cuerpo: `Inter`
  - Cifras, precios en COP, distancias y métricas: `JetBrains Mono` con `tabular-nums`.

## 3. Reglas de Dominio TechRelife
- Todos los precios se formatean mediante un helper centralizado `formatCOP(amount: number)` (ej. `$ 180.000`).
- Clasificación obligatoria de componentes en 4 estados: `GRADO_A`, `GRADO_B`, `GRADO_C`, `REPUESTOS`, cada uno con su badge de color semántico.
- Los flujos de compra unen producto físico + servicio técnico opcional del mismo taller bajo protección **Escrow (48-72h)**.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
