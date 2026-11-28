-- ============================================================================
-- TechRelife — Esquema PostgreSQL + Semilla Inicial para Supabase
-- Universidad de Cartagena · Comercio Electrónico 2026
-- Ejecuta este archivo completo en Supabase -> SQL Editor -> New Query -> Run
-- Es 100% idempotente (puedes re-ejecutarlo sin duplicar datos).
-- ============================================================================

-- 1. Tabla de Talleres / Técnicos (Portal 02)
CREATE TABLE IF NOT EXISTS public.workshops (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  technician_name TEXT NOT NULL,
  avatar_url TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (verification_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  credentials_note TEXT,
  rejection_reason TEXT,
  rating NUMERIC(3, 2) NOT NULL DEFAULT 5.0,
  review_count INTEGER NOT NULL DEFAULT 0,
  completed_jobs INTEGER NOT NULL DEFAULT 0,
  neighborhood TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT,
  whatsapp TEXT,
  bio TEXT NOT NULL DEFAULT '',
  specialties JSONB NOT NULL DEFAULT '[]'::jsonb,
  service_ids JSONB NOT NULL DEFAULT '["srv-diag-01","srv-maint-02","srv-repot-03"]'::jsonb,
  plan_type TEXT NOT NULL DEFAULT 'STANDARD'
    CHECK (plan_type IN ('STANDARD', 'EARLY_ADOPTER', 'FEATURED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabla de Usuarios (Compradores, Técnicos, Administradores)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'BUYER'
    CHECK (role IN ('BUYER', 'TECHNICIAN', 'ADMIN')),
  workshop_id TEXT REFERENCES public.workshops(id) ON DELETE SET NULL,
  avatar_url TEXT,
  accepted_terms_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabla de Servicios Técnicos Estandarizados
CREATE TABLE IF NOT EXISTS public.technical_services (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  fixed_price INTEGER NOT NULL,
  estimated_hours INTEGER NOT NULL DEFAULT 2,
  includes_escrow_guarantee BOOLEAN NOT NULL DEFAULT TRUE,
  icon_name TEXT NOT NULL DEFAULT 'Wrench'
);

-- 4. Tabla de Productos / Componentes Reacondicionados (Portal 01)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  socket TEXT,
  form_factor TEXT,
  grade TEXT NOT NULL
    CHECK (grade IN ('GRADO_A', 'GRADO_B', 'GRADO_C', 'REPUESTOS')),
  price INTEGER NOT NULL,
  original_price INTEGER,
  stock INTEGER NOT NULL DEFAULT 1,
  workshop_id TEXT NOT NULL REFERENCES public.workshops(id) ON DELETE CASCADE,
  distance_km NUMERIC(5, 2) NOT NULL DEFAULT 2.5,
  health_report JSONB NOT NULL DEFAULT '{}'::jsonb,
  image_url TEXT,
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabla de Órdenes, Pagos y Custodia Escrow
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  escrow_code TEXT NOT NULL,
  buyer_user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  buyer_address TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  delivery_method TEXT NOT NULL,
  safe_point_id TEXT,
  safe_point_name TEXT,
  subtotal INTEGER NOT NULL,
  platform_fee INTEGER NOT NULL,
  shipping_cost INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  total_workshop_payout INTEGER NOT NULL,
  escrow_status TEXT NOT NULL DEFAULT 'PAID_IN_ESCROW'
    CHECK (escrow_status IN (
      'PENDING_PAYMENT',
      'PAYMENT_REJECTED',
      'PAID_IN_ESCROW',
      'DELIVERED_TESTING',
      'RELEASED',
      'DISPUTED',
      'REFUNDED'
    )),
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'APPROVED'
    CHECK (payment_status IN ('APPROVED', 'PENDING', 'REJECTED')),
  payment_reference TEXT NOT NULL,
  accepted_terms_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  delivered_at TIMESTAMPTZ,
  testing_deadline TIMESTAMPTZ,
  released_at TIMESTAMPTZ,
  disputed_at TIMESTAMPTZ,
  dispute_reason TEXT,
  dispute_resolution TEXT,
  dual_review JSONB,
  workshop_id TEXT NOT NULL,
  workshop_name TEXT NOT NULL
);

-- 6. Tabla de Eventos de Analítica e Impacto (Respaldo de KPIs + GA4)
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id TEXT PRIMARY KEY,
  event_name TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para rendimiento (< 3s en búsquedas y reportes)
CREATE INDEX IF NOT EXISTS idx_products_workshop ON public.products(workshop_id);
CREATE INDEX IF NOT EXISTS idx_products_category_grade ON public.products(category, grade);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_email ON public.orders(buyer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(escrow_status);
CREATE INDEX IF NOT EXISTS idx_analytics_event_name ON public.analytics_events(event_name);

-- Seguridad RLS y Permisos explícitos para roles anon / authenticated / service_role
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon, authenticated, service_role;

ALTER TABLE public.workshops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technical_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'workshops' AND policyname = 'allow_all_workshops') THEN
    CREATE POLICY allow_all_workshops ON public.workshops FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'allow_all_users') THEN
    CREATE POLICY allow_all_users ON public.users FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'technical_services' AND policyname = 'allow_all_services') THEN
    CREATE POLICY allow_all_services ON public.technical_services FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'allow_all_products') THEN
    CREATE POLICY allow_all_products ON public.products FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'orders' AND policyname = 'allow_all_orders') THEN
    CREATE POLICY allow_all_orders ON public.orders FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'analytics_events' AND policyname = 'allow_all_analytics') THEN
    CREATE POLICY allow_all_analytics ON public.analytics_events FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ============================================================================
-- SEMILLA INICIAL (Cartagena de Indias — 4 Talleres, 3 Cuentas Demo, 4 Servicios, 12 Productos)
-- Contraseña de las 3 cuentas demo: TechRelife2026!
-- ============================================================================

INSERT INTO public.technical_services (id, code, name, short_description, full_description, fixed_price, estimated_hours, includes_escrow_guarantee, icon_name)
VALUES
  ('srv-diag-01', 'S1', 'Diagnóstico general', 'Pruebas de rendimiento térmico y eléctrico del componente o equipo.', 'Evaluación completa de curvas de voltaje, test de estabilidad en banco de pruebas con osciloscopio y cámara térmica, detección de pistas abiertas o condensadores desvalorizados.', 15000, 2, true, 'Wrench'),
  ('srv-maint-02', 'S2', 'Mantenimiento preventivo', 'Limpieza ultrasónica y sustitución de compuestos térmicos.', 'Baño de ultrasonido con alcohol isopropílico para retirar corrosión salina típica de Cartagena, reemplazo de pasta térmica de alta conductividad (Thermal Grizzly o Artic MX-4) y thermal pads en VRM/VRAM.', 25000, 3, true, 'Sparkles'),
  ('srv-repot-03', 'S3', 'Repotenciación', 'Instalación de SSD, ampliación de RAM y actualización de BIOS.', 'Montaje de unidades de estado sólido NVMe/SATA, configuración de canales dual/quad channel en memoria RAM, clonación segura de datos y flasheo de la última versión estable de BIOS/UEFI.', 35000, 2, true, 'ArrowUpCircle'),
  ('srv-micro-04', 'S4', 'Reparación electrónica especializada / Microsoldadura', 'Microsoldadura, reballing, cambio de conectores e integrados.', 'Procedimientos avanzados bajo estación de aire caliente y microscopio trinocular: sustitución de controladores PWM, MOSFETs en corto, reconstrucción de pistas rotas, reballing de chips y cambio de puertos PCIe/HDMI.', 60000, 6, true, 'Cpu')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.workshops (id, slug, name, technician_name, is_verified, verification_status, credentials_note, rating, review_count, completed_jobs, neighborhood, address, phone, whatsapp, bio, specialties, service_ids, plan_type)
VALUES
  (
    'ws-rangel-tech', 'rangel-tech', 'Taller Rangel Tech', 'Ing. Álvaro Rangel', true, 'APPROVED',
    'Ingeniero Electrónico egresado de Unicartagena. Certificado IPC-7711/7721 en retrabajo y microsoldadura SMD. Banco de pruebas con osciloscopio Rigol y cámara térmica FLIR.',
    4.9, 128, 47, 'Centro', 'Calle del Cuartel #36-12, Centro Histórico', '+57 (605) 664-9281', '+57 300 812 4490',
    'Ingeniero electrónico con 12 años de trayectoria en banco de pruebas y recuperación de placas madre, sockets AM4/AM5 y tarjetas de video de alta gama. Taller pionero del programa de economía circular TechRelife en Cartagena.',
    '["Microsoldadura SMD","Reballing VRAM/GPU","Validación de sockets AM4","Diagnóstico térmico"]'::jsonb,
    '["srv-diag-01","srv-maint-02","srv-repot-03","srv-micro-04"]'::jsonb,
    'FEATURED'
  ),
  (
    'ws-electropopa', 'electropopa-tech', 'ElectroPopa Tech', 'Carlos Mendoza', true, 'APPROVED',
    'Técnico especialista en mantenimiento por ultrasonido y protección salina. 8 años en servicio técnico en Pie de la Popa.',
    4.8, 94, 38, 'Pie de la Popa', 'Av. Pedro de Heredia #29-45, Pie de la Popa', '+57 (605) 656-1140', '+57 312 450 7821',
    'Laboratorio especializado en mantenimiento preventivo, control de humedad marina e inspección de módulos de memoria y unidades de estado sólido de alto rendimiento.',
    '["Mantenimiento ultrasónico","Test de integridad RAM","Clonación de almacenamiento NVMe"]'::jsonb,
    '["srv-diag-01","srv-maint-02","srv-repot-03"]'::jsonb,
    'STANDARD'
  ),
  (
    'ws-silicon-castellana', 'silicon-castellana', 'Silicon Castellana Lab', 'Mario Morales', true, 'APPROVED',
    'Certificación CompTIA A+ y banco de estrés térmico continuo para GPU/PSU bajo FurMark y OCCT.',
    4.9, 82, 41, 'La Castellana', 'C.C. Paseo de la Castellana, Local 114', '+57 (605) 651-7890', '+57 315 901 3320',
    'Centro certificado de diagnóstico para hardware gamer y estaciones de trabajo. Pruebas de estrés continuo bajo FurMark, OCCT y Cinebench con emisión de certificado de salud.',
    '["Tarjetas gráficas RTX / Radeon","Placas madre gaming","Fuentes certificadas 80 Plus"]'::jsonb,
    '["srv-diag-01","srv-maint-02","srv-repot-03","srv-micro-04"]'::jsonb,
    'STANDARD'
  ),
  (
    'ws-microtech-universidad', 'microtech-universidad', 'Microtech Universidad', 'Sandra Gómez', true, 'APPROVED',
    'Tecnóloga en electrónica industrial con estación de recuperación de circuitos en campus Piedra de Bolívar.',
    4.7, 65, 29, 'Zona Universitaria', 'Av. El Consulado, Frente al Campus Piedra de Bolívar', '+57 (605) 669-0211', '+57 318 644 1902',
    'Enfocada en democratizar el acceso al cómputo reacondicionado de calidad para estudiantes e investigadores. Especialista en optimización de presupuesto, ensamble y repuestos de segunda vida.',
    '["Repotenciación estudiantil","Recuperación de componentes","Diagnóstico rápido de CPU/RAM"]'::jsonb,
    '["srv-diag-01","srv-maint-02","srv-repot-03"]'::jsonb,
    'EARLY_ADOPTER'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (id, name, email, password_hash, role, workshop_id, accepted_terms_at, created_at)
VALUES
  (
    'usr-buyer-01', 'Carlos Santander (Comprador Demo)', 'comprador@techrelife.co',
    'scrypt:techrelife2026seed:978af4fcffaef343cabb52af0bd6d33f55c0309944c96252231b92275e744c427bd87909b911b8c06f875170ce3326cad58a378da8be9cf8ea58c27163bcd9fc',
    'BUYER', NULL, '2026-01-10T10:00:00.000Z', '2026-01-10T10:00:00.000Z'
  ),
  (
    'usr-tech-01', 'Ing. Álvaro Rangel (Técnico Demo)', 'alvaro.rangel@rangeltech.co',
    'scrypt:techrelife2026seed:978af4fcffaef343cabb52af0bd6d33f55c0309944c96252231b92275e744c427bd87909b911b8c06f875170ce3326cad58a378da8be9cf8ea58c27163bcd9fc',
    'TECHNICIAN', 'ws-rangel-tech', '2026-01-08T09:30:00.000Z', '2026-01-08T09:30:00.000Z'
  ),
  (
    'usr-admin-01', 'Administrador TechRelife', 'admin@techrelife.co',
    'scrypt:techrelife2026seed:978af4fcffaef343cabb52af0bd6d33f55c0309944c96252231b92275e744c427bd87909b911b8c06f875170ce3326cad58a378da8be9cf8ea58c27163bcd9fc',
    'ADMIN', NULL, '2026-01-01T08:00:00.000Z', '2026-01-01T08:00:00.000Z'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.products (id, slug, title, category, brand, model, socket, form_factor, grade, price, original_price, stock, workshop_id, distance_km, health_report, specs, featured, is_active)
VALUES
  (
    'prod-ryzen-3600', 'ryzen-5-3600', 'Ryzen 5 3600', 'procesadores', 'AMD', 'Ryzen 5 3600 6C/12T 4.2GHz', 'AM4', NULL, 'GRADO_A', 180000, 320000, 3, 'ws-rangel-tech', 2.1,
    '{"thermalTest":"Delta térmico de 64°C bajo carga Cinebench R23 (10 min continuo).","electricalTest":"Voltaje nominal estable a 1.25V en todos los núcleos.","pinsStatus":"1331 pines intactos, sin desalineación ni sulfatación.","score":98,"testedByWorkshopId":"ws-rangel-tech","testedAt":"2026-11-18","notes":"Pasta térmica renovada, incluye empaque protector antiestático."}'::jsonb,
    '{"Núcleos / Hilos":"6 / 12","Frecuencia base / Boost":"3.6 GHz / 4.2 GHz","Caché L3":"32 MB","TDP":"65W","Socket":"AM4"}'::jsonb,
    true, true
  ),
  (
    'prod-rtx-3060ti', 'rtx-3060-ti', 'RTX 3060 Ti', 'graficas', 'NVIDIA / EVGA', 'EVGA GeForce RTX 3060 Ti XC 8GB GDDR6', NULL, 'Dual Slot', 'GRADO_B', 650000, 1100000, 2, 'ws-silicon-castellana', 3.4,
    '{"thermalTest":"71°C en hotspot bajo FurMark 1440p (15 min). Curva de ventiladores silenciosa.","electricalTest":"Líneas de 12V PCIe dentro del margen del 2%. Sin coil whine.","pinsStatus":"Conector PCIe dorado sin desgaste. Puertos DP y HDMI probados 4K@120Hz.","score":91,"testedByWorkshopId":"ws-silicon-castellana","testedAt":"2026-11-20","notes":"Leves marcas de polvo en disipador, thermal pads nuevos cambiados hace 5 días."}'::jsonb,
    '{"Memoria VRAM":"8 GB GDDR6","Bus de memoria":"256-bit","Interfaz":"PCIe 4.0 x16","Salidas de video":"3x DP 1.4a, 1x HDMI 2.1","Alimentación":"1x 8-pin"}'::jsonb,
    true, true
  ),
  (
    'prod-kingston-16gb', 'kingston-16gb', 'Kingston 16GB', 'ram', 'Kingston', 'Fury Beast DDR4 3200MHz CL16', NULL, 'DIMM 288-pin', 'GRADO_A', 95000, 160000, 4, 'ws-electropopa', 1.8,
    '{"thermalTest":"Disipador de aluminio negro opera a 38°C en carga continua MemTest86.","electricalTest":"Perfil XMP 2.0 3200MHz a 1.35V verificado sin errores tras 4 pasadas.","pinsStatus":"Contactos dorados impecables, sin rayones ni residuos.","score":99,"testedByWorkshopId":"ws-electropopa","testedAt":"2026-11-21","notes":"Módulo único de 16GB, compatible con doble canal AMD/Intel."}'::jsonb,
    '{"Capacidad":"16 GB (1x16GB)","Velocidad":"DDR4 3200 MT/s","Latencia":"CL16-18-18","Voltaje":"1.35V"}'::jsonb,
    true, true
  ),
  (
    'prod-msi-b450', 'msi-b450-tomahawk', 'MSI B450 Tomahawk', 'placas', 'MSI', 'B450 TOMAHAWK MAX II', 'AM4', 'ATX', 'GRADO_B', 130000, 240000, 2, 'ws-rangel-tech', 2.7,
    '{"thermalTest":"VRMs con disipador extendido estables a 55°C bajo Ryzen 7 3700X.","electricalTest":"Todas las fases de alimentación limpias, sin fluctuaciones de rizado.","pinsStatus":"Socket AM4 y ranuras PCIe/RAM probadas sin pines doblados.","score":90,"testedByWorkshopId":"ws-rangel-tech","testedAt":"2026-11-19","notes":"BIOS actualizada a la versión más reciente con soporte para Ryzen serie 5000."}'::jsonb,
    '{"Formato":"ATX","Socket":"AM4 (Soporte serie 1000 a 5000)","Ranuras RAM":"4x DDR4 hasta 4133MHz (OC)","Almacenamiento":"1x M.2 NVMe PCIe 3.0 x4, 6x SATA III","Audio":"Realtek ALC892 7.1 canales"}'::jsonb,
    true, true
  ),
  (
    'prod-samsung-1tb', 'ssd-samsung-1tb', 'SSD Samsung 1TB', 'almacenamiento', 'Samsung', 'Samsung 970 EVO Plus NVMe M.2 1TB', NULL, 'M.2 2280', 'GRADO_A', 110000, 210000, 5, 'ws-rangel-tech', 0.9,
    '{"thermalTest":"Temperatura en lectura continua: 48°C (con disipador pasivo).","electricalTest":"Controlador Phoenix probado al 100% sin sectores reasignados.","pinsStatus":"Conector M.2 de 75 pines como nuevo.","score":97,"testedByWorkshopId":"ws-rangel-tech","testedAt":"2026-11-22","notes":"Salud SMART según CrystalDiskInfo: 98% de vida útil restante. 12TB escritos de 600TBW."}'::jsonb,
    '{"Capacidad":"1000 GB (1 TB)","Interfaz":"PCIe Gen 3.0 x4, NVMe 1.3","Lectura secuencial":"Hasta 3.500 MB/s","Escritura secuencial":"Hasta 3.300 MB/s"}'::jsonb,
    true, true
  ),
  (
    'prod-intel-10400', 'intel-i5-10400', 'Intel i5-10400', 'procesadores', 'Intel', 'Core i5-10400 6C/12T Comet Lake', 'LGA1200', NULL, 'GRADO_C', 220000, 380000, 2, 'ws-microtech-universidad', 5.2,
    '{"thermalTest":"Opera a 74°C con cooler de stock. Requiere pasta térmica fresca.","electricalTest":"Gráficos integrados Intel UHD 630 funcionan al 100%.","pinsStatus":"Almohadillas de contacto LGA con ligeras marcas de inserción pero 100% conductivas.","score":83,"testedByWorkshopId":"ws-microtech-universidad","testedAt":"2026-11-17","notes":"El IHS presenta rayones superficiales por cooler previo. Funcionalidad intacta al 100%."}'::jsonb,
    '{"Núcleos / Hilos":"6 / 12","Frecuencia base / Turbo":"2.9 GHz / 4.3 GHz","Gráficos integrados":"Intel UHD Graphics 630","Socket":"LGA1200","TDP":"65W"}'::jsonb,
    true, true
  ),
  (
    'prod-ryzen-3700x', 'ryzen-7-3700x', 'Ryzen 7 3700X', 'procesadores', 'AMD', 'Ryzen 7 3700X 8C/16T', 'AM4', NULL, 'GRADO_A', 280000, 480000, 2, 'ws-rangel-tech', 2.1,
    '{"thermalTest":"Prueba de estrés Prime95 en 68°C con disipador torre.","electricalTest":"Curva V/F óptima en los 8 núcleos físicos.","pinsStatus":"Todos los pines dorados rectos y certificados.","score":97,"testedByWorkshopId":"ws-rangel-tech","testedAt":"2026-11-21"}'::jsonb,
    '{"Núcleos / Hilos":"8 / 16","Frecuencia":"3.6 GHz a 4.4 GHz Boost","Caché":"36 MB Total","Socket":"AM4"}'::jsonb,
    false, true
  ),
  (
    'prod-ssd-kingston-480', 'ssd-kingston-480gb', 'SSD Kingston 480GB', 'almacenamiento', 'Kingston', 'Kingston A400 SATA 3 2.5"', NULL, '2.5" SATA', 'GRADO_A', 70000, 125000, 3, 'ws-rangel-tech', 2.1,
    '{"thermalTest":"32°C en operación estándar.","electricalTest":"SATA 6Gb/s estable sin caídas de bus.","pinsStatus":"Conector SATA de alimentación y datos firme.","score":96,"testedByWorkshopId":"ws-rangel-tech","testedAt":"2026-11-19","notes":"96% de salud SMART."}'::jsonb,
    '{"Capacidad":"480 GB","Velocidad":"Lectura 500 MB/s, Escritura 450 MB/s","Interfaz":"SATA III 6Gb/s"}'::jsonb,
    false, true
  ),
  (
    'prod-placa-b450-gaming', 'placa-msi-b450-gaming', 'Placa MSI B450 Gaming Plus', 'placas', 'MSI', 'B450 Gaming Plus MAX', 'AM4', 'ATX', 'GRADO_B', 95000, 180000, 2, 'ws-rangel-tech', 2.1,
    '{"thermalTest":"VRM a 58°C en carga continua.","electricalTest":"Puertos USB y jack de audio frontal/trasero probados.","pinsStatus":"Socket AM4 en perfecto estado.","score":89,"testedByWorkshopId":"ws-rangel-tech","testedAt":"2026-11-20"}'::jsonb,
    '{"Socket":"AM4","Chipset":"AMD B450","RAM":"4x DDR4 hasta 4133MHz"}'::jsonb,
    false, true
  ),
  (
    'prod-asus-repuestos', 'placa-asus-rog-b550-repuestos', 'ASUS ROG B550 (Repuestos / VRM)', 'placas', 'ASUS', 'ROG Strix B550-F Gaming (Piezas)', 'AM4', 'ATX', 'REPUESTOS', 45000, 380000, 2, 'ws-rangel-tech', 2.1,
    '{"thermalTest":"No enciende por cortocircuito en línea secundaria de 3.3V.","electricalTest":"Fases VRM, disipadores macizos de aluminio y chip de audio ALC1220 intactos para trasplante.","pinsStatus":"Socket AM4 con pestaña plástica rota pero pines metálicos sanos.","score":45,"testedByWorkshopId":"ws-rangel-tech","testedAt":"2026-11-15","notes":"Destinado a técnicos de microsoldadura para recuperar integrados DrMOS y condensadores."}'::jsonb,
    '{"Estado":"No funcional (Donante de componentes)","Partes útiles":"12+2 fases VRM, audio SupremeFX, disipadores M.2"}'::jsonb,
    false, true
  ),
  (
    'prod-gtx-1660-super', 'gtx-1660-super', 'ZOTAC GTX 1660 Super 6GB', 'graficas', 'NVIDIA / ZOTAC', 'ZOTAC GAMING GeForce GTX 1660 Super Twin Fan 6GB', NULL, 'Dual Fan', 'GRADO_B', 420000, 750000, 2, 'ws-silicon-castellana', 3.4,
    '{"thermalTest":"68°C máx en benchmark Superposition 1080p Extreme.","electricalTest":"Consumo de 125W estable bajo conector 8 pines.","pinsStatus":"Ventiladores lubricados y conector PCIe sin desgaste.","score":92,"testedByWorkshopId":"ws-silicon-castellana","testedAt":"2026-11-20"}'::jsonb,
    '{"VRAM":"6 GB GDDR6","Bus":"192-bit","Puertos":"3x DP 1.4, 1x HDMI 2.0b"}'::jsonb,
    false, true
  ),
  (
    'prod-psu-corsair-750', 'fuente-corsair-rm750x', 'Corsair RM750x 750W 80+ Gold', 'fuentes', 'Corsair', 'RM750x Full Modular 750W Gold', NULL, 'ATX', 'GRADO_A', 195000, 380000, 2, 'ws-silicon-castellana', 3.4,
    '{"thermalTest":"Modo Zero RPM funcionando correctamente.","electricalTest":"Voltajes 12V (12.08V), 5V (5.02V), 3.3V (3.31V) con tester digital.","pinsStatus":"Todos los cables modulares completos y pines en excelente estado.","score":99,"testedByWorkshopId":"ws-silicon-castellana","testedAt":"2026-11-18"}'::jsonb,
    '{"Potencia":"750 Watts","Eficiencia":"80 PLUS Gold Certificada","Modularidad":"100% Modular","Ventilador":"135mm con rodamientos magnéticos"}'::jsonb,
    false, true
  )
ON CONFLICT (id) DO NOTHING;
