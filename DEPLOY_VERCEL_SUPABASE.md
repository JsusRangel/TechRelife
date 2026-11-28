# Guía de Despliegue: TechRelife en Supabase + Vercel

Sigue estos 3 pasos (toma ~5 minutos) para dejar TechRelife en producción con base de datos PostgreSQL real en Supabase y desplegado en Vercel.

---

## Paso 1: Crear las tablas y datos iniciales en Supabase

1. Ingresa a [https://supabase.com/dashboard](https://supabase.com/dashboard) y abre (o crea) tu proyecto `techrelife`.
2. En el menú lateral izquierdo, abre **SQL Editor** → **New query**.
3. Abre el archivo [`supabase/schema.sql`](./supabase/schema.sql), copia **todo** su contenido, pégalo en el editor SQL y haz clic en **Run**.
   - Esto crea las 6 tablas (`workshops`, `users`, `technical_services`, `products`, `orders`, `analytics_events`), índices, políticas RLS y carga los 4 talleres de Cartagena, 3 cuentas demo, 4 servicios y 12 componentes.
4. Ve a **Project Settings** → **API** y copia estos 3 valores:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon / public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`)

---

## Paso 2: Subir el código a GitHub (o desplegar directo con Vercel CLI)

### Opción A — Desde GitHub (Recomendado para deploys automáticos)
1. Crea un repositorio nuevo en GitHub llamado `techrelife`.
2. Desde PowerShell dentro de la carpeta del proyecto (`tech-relife - copia (2) (1)\tech-relife - copia (2)`):
   ```powershell
   git init
   git add .
   git commit -m "TechRelife MVP completo con Supabase, Escrow, Legal y Analitica"
   git branch -M main
   git remote add origin https://github.com/<TU_USUARIO>/techrelife.git
   git push -u origin main
   ```
3. Entra a [https://vercel.com/new](https://vercel.com/new), importa el repositorio `techrelife` y configura las variables de entorno del Paso 3 antes de dar clic en **Deploy**.

### Opción B — Directo desde tu PC con Vercel CLI
```powershell
npx vercel login
npx vercel --prod
```

---

## Paso 3: Variables de entorno en Vercel

En **Vercel → Project → Settings → Environment Variables**, agrega:

| Variable | Valor | Requerida |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` | Sí |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` (anon key) | Sí |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGci...` (service_role) | Recomendada |
| `AUTH_SECRET` | Cadena aleatoria larga (ej. `tr_ctg_2026_x9k2m8p4q7v1z5`) | Sí |
| `NEXT_PUBLIC_SITE_URL` | `https://tu-app.vercel.app` (URL final de Vercel) | Recomendada (SEO) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `G-XXXXXXXXXX` (tu flujo web de Google Analytics 4) | Opcional |

Después de agregar las variables, haz un **Redeploy** en Vercel.

---

## Verificación rápida para la sustentación

1. **Verificar conexión a Supabase:** inicia sesión como Admin (`/acceso` → 1 clic en *Admin Plataforma*, contraseña manual `TechRelife2026!`) y entra a `/admin` — el badge superior debe mostrar **"Conectado a Supabase PostgreSQL"**.
2. **Flujo Registro + Taller + Publicación:**
   - Crea una cuenta de Técnico en `/acceso` (aceptando Ley 1581).
   - Registra un taller en `/registrar-taller` → entra a `/admin` y apruébalo → publica una pieza en `/panel-taller` → verifícala en vivo en `/marketplace`.
3. **Flujo Compra + Derivaciones de Pasarela + Escrow:**
   - Selecciona un producto + servicio técnico en `/producto/[slug]`.
   - En `/checkout`, prueba primero **Rechazado** (verifica que conserva el carrito y alerta), luego **Pendiente (PSE)** o **Aprobado**.
   - En `/pedido/[id]`, valida el código Escrow de 6 dígitos, inicia la ventana 48–72h, abre una disputa o libera fondos y deja la **Reseña Doble**.
4. **Legal, SEO y Analítica:**
   - Revisa `/legal/privacidad`, `/legal/terminos`, `/legal/garantias`, `/sitemap.xml`, `/robots.txt` y la pestaña **Analítica & Impacto** en `/admin`.
