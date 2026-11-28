import {
  DeliveryMethod,
  DeliveryMethodType,
  ProductCategory,
  QualityGrade,
  CartagenaNeighborhood,
  SafeMeetingPoint,
  PaymentMethod,
} from "@/types/domain";

export const PLATFORM_CONFIG = {
  name: "TechRelife",
  slogan: "Plataforma de Economía Circular para Hardware Reacondicionado",
  city: "Cartagena de Indias, Colombia",
  currency: "COP",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://techrelife.vercel.app",

  // Legal & Multichannel Contact (Colombia)
  legal: {
    entityName: "TechRelife Colombia S.A.S. (Proyecto Académico — Universidad de Cartagena)",
    city: "Cartagena de Indias, D. T. y C., Bolívar, Colombia",
    address: "Campus Piedra de Bolívar, Av. del Consulado — Cartagena",
    privacyEmail: "privacidad@techrelife.co",
    supportEmail: "soporte@techrelife.co",
    supportWhatsapp: "+573008124490",
    supportWhatsappDisplay: "+57 300 812 4490",
    laws: {
      dataProtection: "Ley 1581 de 2012 y Decreto 1377 de 2013 (Habeas Data)",
      consumerStatute: "Ley 1480 de 2011 (Estatuto del Consumidor — Art. 47 y 51)",
      ecommerce: "Ley 527 de 1999 (Comercio Electrónico y Mensajes de Datos)",
    },
  },

  // Multichannel Acquisition
  channels: {
    whatsapp: "https://wa.me/573008124490?text=Hola%20TechRelife%2C%20quiero%20informaci%C3%B3n%20sobre%20hardware%20reacondicionado%20y%20t%C3%A9cnicos%20en%20Cartagena",
    instagram: "https://instagram.com/techrelife.ctg",
    tiktok: "https://tiktok.com/@techrelife.ctg",
    email: "mailto:soporte@techrelife.co",
  },

  // Escrow Window & Protections
  escrow: {
    windowLabel: "48–72 horas",
    minHours: 48,
    maxHours: 72,
    badgeText: "Custodia Escrow 48-72h",
    title: "Garantía con Pago en Custodia (Escrow)",
    description:
      "Tus fondos permanecen protegidos en una cuenta de custodia neutral. El técnico solo recibe el pago tras la ventana de prueba de 48–72 horas sin reclamaciones técnicas.",
    steps: [
      {
        step: 1,
        title: "Pago protegido",
        desc: "El comprador abona vía pasarela colombiana segura (PSE, Nequi o Tarjeta).",
      },
      {
        step: 2,
        title: "Custodia neutral",
        desc: "La plataforma retiene los fondos en cuenta de depósito neutral.",
      },
      {
        step: 3,
        title: "Entrega o servicio",
        desc: "El técnico verificado entrega el componente o ejecuta el servicio.",
      },
      {
        step: 4,
        title: "Periodo de prueba 48–72h",
        desc: "Pruebas de estrés térmico, eléctrico y rendimiento en tu equipo.",
      },
      {
        step: 5,
        title: "Liberación de fondos",
        desc: "Los fondos se transfieren al técnico si no hay discrepancia técnica.",
      },
    ],
  },

  // Commission rates applied per item (Plan de Marketing: 8-12% productos, 10-15% servicios, 0% Adopción Temprana y Escaparate Destacado)
  commissions: {
    productRate: 0.10, // 10%
    serviceRate: 0.12, // 12%
    earlyAdopterRate: 0.00, // 0% primeros 60 días / 50 técnicos
    featuredWorkshopRate: 0.00, // 0% plan Escaparate Destacado
    physicalProductsLabel: "10%",
    technicalServicesLabel: "12%",
    earlyAdopterLabel: "0% (Plan Adopción Temprana)",
    featuredWorkshopLabel: "0% (Plan Escaparate Destacado)",
  },

  // 4 Standard Quality Grades
  grades: {
    GRADO_A: {
      code: "GRADO_A" as QualityGrade,
      badge: "A",
      label: "Grado A",
      name: "Excelente Estado",
      description: "100% funcionalidad, cero o mínimos detalles estéticos.",
      color: "#00E5A0",
      pillClass: "border-[#00E5A0] bg-[#00E5A0]/15 text-[#00E5A0]",
    },
    GRADO_B: {
      code: "GRADO_B" as QualityGrade,
      badge: "B",
      label: "Grado B",
      name: "Buen Estado",
      description: "100% funcionalidad con marcas de uso o desgaste moderado.",
      color: "#4FC3F7",
      pillClass: "border-[#4FC3F7] bg-[#4FC3F7]/15 text-[#4FC3F7]",
    },
    GRADO_C: {
      code: "GRADO_C" as QualityGrade,
      badge: "C",
      label: "Grado C",
      name: "Aceptable / Funcional",
      description:
        "100% funcionalidad con desgaste estético evidente o reparaciones menores.",
      color: "#FFB627",
      pillClass: "border-[#FFB627] bg-[#FFB627]/15 text-[#FFB627]",
    },
    REPUESTOS: {
      code: "REPUESTOS" as QualityGrade,
      badge: "Rep.",
      label: "Repuestos",
      name: "Piezas para Extracción",
      description:
        "Componentes no funcionales destinados a técnicos para recuperación de circuitos e integrados.",
      color: "#A8B3C4",
      pillClass: "border-[#2E3848] bg-[#1B232F] text-[#A8B3C4]",
    },
  },

  // Delivery options in Cartagena
  deliveryMethods: [
    {
      id: "pickup-workshop",
      type: "WORKSHOP_PICKUP" as DeliveryMethodType,
      title: "Recolección en taller",
      description:
        "El comprador acude al establecimiento del técnico verificado en Cartagena.",
      cost: 0,
      estimatedTime: "Mismo día / Inmediato",
      icon: "Store",
    },
    {
      id: "safe-meeting-point",
      type: "SAFE_MEETING_POINT" as DeliveryMethodType,
      title: "Puntos de encuentro seguros",
      description:
        "Nodos neutros en centros comerciales o zonas universitarias (Mallplaza, Caribe Plaza, Unicartagena).",
      cost: 0,
      estimatedTime: "Coordinado en 24h",
      icon: "MapPin",
    },
    {
      id: "urban-courier",
      type: "URBAN_SHIPPING" as DeliveryMethodType,
      title: "Envíos urbanos / Mensajería local",
      description:
        "Despacho directo en Cartagena con número de guía y seguro ante pérdida.",
      cost: 8000,
      estimatedTime: "24–48 horas",
      icon: "Truck",
    },
  ] as DeliveryMethod[],

  urbanShippingCost: 8000,

  // Safe Meeting Points in Cartagena
  safeMeetingPoints: [
    {
      id: "caribe-plaza",
      name: "C.C. Caribe Plaza",
      address: "Calle 29D # 22-108, Pie de la Popa",
      neighborhood: "Pie de la Popa" as CartagenaNeighborhood,
    },
    {
      id: "mallplaza",
      name: "C.C. Mallplaza El Castillo",
      address: "Av. Pedro de Heredia, Cra. 13",
      neighborhood: "Centro" as CartagenaNeighborhood,
    },
    {
      id: "piedra-bolivar",
      name: "Zona Universitaria Piedra de Bolívar",
      address: "Campus Piedra de Bolívar - Unicartagena",
      neighborhood: "Zona Universitaria" as CartagenaNeighborhood,
    },
  ] as SafeMeetingPoint[],

  // Colombian Payment Gateway Methods (Wompi Sandbox Simulator)
  paymentMethods: [
    {
      id: "NEQUI" as PaymentMethod,
      name: "Nequi (Wompi Sandbox)",
      description: "Notificación push directa a tu celular en Colombia sin almacenar credenciales",
      icon: "Smartphone",
    },
    {
      id: "PSE" as PaymentMethod,
      name: "PSE / Débito Bancario (ACH Colombia)",
      description: "Débito seguro desde Bancolombia, Davivienda, Banco de Bogotá y más",
      icon: "Building2",
    },
    {
      id: "CREDIT_CARD" as PaymentMethod,
      name: "Tarjeta de Crédito / Débito (Tokenizada)",
      description: "Visa, Mastercard o Amex — nunca almacenamos datos de tarjeta (PCI-DSS)",
      icon: "CreditCard",
    },
  ],

  pseBanks: [
    "Bancolombia",
    "Davivienda",
    "Banco de Bogotá",
    "Nequi",
    "BBVA Colombia",
    "Banco de Occidente",
    "Nu Colombia",
  ],

  // Local Nodes in Cartagena
  neighborhoods: [
    "Centro",
    "La Castellana",
    "Pie de la Popa",
    "Zona Universitaria",
  ] as CartagenaNeighborhood[],

  // Product categories
  categories: [
    { id: "procesadores" as ProductCategory, label: "Procesadores (CPU)", icon: "Cpu" },
    { id: "graficas" as ProductCategory, label: "Tarjetas Gráficas (GPU)", icon: "Tv2" },
    { id: "ram" as ProductCategory, label: "Memorias RAM", icon: "MemoryStick" },
    { id: "placas" as ProductCategory, label: "Placas Madre", icon: "CircuitBoard" },
    { id: "almacenamiento" as ProductCategory, label: "Almacenamiento SSD/HDD", icon: "HardDrive" },
    { id: "fuentes" as ProductCategory, label: "Fuentes de Poder (PSU)", icon: "Zap" },
  ],

  // Sockets
  sockets: ["AM4", "AM5", "LGA1200", "LGA1700", "LGA1151"],

  // Technical specialties for workshop onboarding (US-02)
  workshopSpecialties: [
    "Microsoldadura SMD",
    "Reballing VRAM/GPU",
    "Validación de sockets AM4/AM5",
    "Diagnóstico térmico y osciloscopio",
    "Mantenimiento ultrasónico anti-salinidad",
    "Reparación de fuentes 80 Plus",
    "Clonación e integridad NVMe/RAM",
  ],
} as const;
