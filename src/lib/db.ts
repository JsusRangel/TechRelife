import {
  AnalyticsEvent,
  AnalyticsEventName,
  AnalyticsSummary,
  DualReview,
  EscrowStatus,
  Order,
  OrderItem,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductFilterState,
  TechnicalService,
  UserAccount,
  UserRole,
  Workshop,
  WorkshopVerificationStatus,
} from "@/types/domain";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import {
  SEED_PRODUCTS,
  SEED_TECHNICAL_SERVICES,
  SEED_USER_ACCOUNTS,
  SEED_WORKSHOPS,
} from "@/repositories/seed.repository";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";
import { hashPassword, verifyPassword } from "@/lib/security";

// ============================================================================
// In-memory fallback store (used ONLY when Supabase env vars are not set yet)
// ============================================================================
interface FallbackUser extends UserAccount {
  passwordHash: string;
}

const DEMO_DEFAULT_HASH =
  "scrypt:techrelife2026seed:978af4fcffaef343cabb52af0bd6d33f55c0309944c96252231b92275e744c427bd87909b911b8c06f875170ce3326cad58a378da8be9cf8ea58c27163bcd9fc";

const globalForFallback = globalThis as unknown as {
  __techrelifeFallback?: {
    users: FallbackUser[];
    workshops: Workshop[];
    products: Product[];
    orders: Order[];
    events: AnalyticsEvent[];
  };
};

function getFallbackStore() {
  if (!globalForFallback.__techrelifeFallback) {
    globalForFallback.__techrelifeFallback = {
      users: SEED_USER_ACCOUNTS.map((u) => ({
        ...u,
        acceptedTermsAt: u.createdAt,
        passwordHash: DEMO_DEFAULT_HASH,
      })),
      workshops: SEED_WORKSHOPS.map((w) => ({ ...w })),
      products: SEED_PRODUCTS.map((p) => ({ ...p, isActive: p.isActive ?? true })),
      orders: [],
      events: [],
    };
  }
  return globalForFallback.__techrelifeFallback;
}

// ============================================================================
// Row Mappers (PostgreSQL snake_case <-> TypeScript camelCase)
// ============================================================================

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapWorkshopRow(row: any): Workshop {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    technicianName: row.technician_name,
    avatarUrl: row.avatar_url || undefined,
    isVerified: Boolean(row.is_verified),
    verificationStatus: row.verification_status,
    credentialsNote: row.credentials_note || undefined,
    rejectionReason: row.rejection_reason || undefined,
    rating: Number(row.rating ?? 5),
    reviewCount: Number(row.review_count ?? 0),
    completedJobs: Number(row.completed_jobs ?? 0),
    neighborhood: row.neighborhood,
    address: row.address,
    phone: row.phone || undefined,
    whatsapp: row.whatsapp || undefined,
    bio: row.bio || "",
    specialties: Array.isArray(row.specialties) ? row.specialties : [],
    serviceIds: Array.isArray(row.service_ids)
      ? row.service_ids
      : ["srv-diag-01", "srv-maint-02", "srv-repot-03"],
    planType: row.plan_type || "STANDARD",
  };
}

function mapProductRow(row: any): Product {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    brand: row.brand,
    model: row.model,
    socket: row.socket || undefined,
    formFactor: row.form_factor || undefined,
    grade: row.grade,
    price: Number(row.price),
    originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
    stock: Number(row.stock ?? 0),
    workshopId: row.workshop_id,
    distanceKm: Number(row.distance_km ?? 2.5),
    healthReport: row.health_report || {
      thermalTest: "Verificado en banco de pruebas",
      electricalTest: "Estable",
      pinsStatus: "Íntegro",
      score: 95,
      testedAt: new Date().toISOString(),
    },
    imageUrl: row.image_url || undefined,
    specs: row.specs || {},
    featured: Boolean(row.featured),
    isActive: row.is_active !== false,
  };
}

function mapUserRow(row: any): UserAccount {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    workshopId: row.workshop_id || undefined,
    avatarUrl: row.avatar_url || undefined,
    acceptedTermsAt: row.accepted_terms_at || undefined,
    createdAt: row.created_at,
  };
}

function mapServiceRow(row: any): TechnicalService {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    fixedPrice: Number(row.fixed_price),
    estimatedHours: Number(row.estimated_hours ?? 2),
    includesEscrowGuarantee: Boolean(row.includes_escrow_guarantee),
    iconName: row.icon_name || "Wrench",
  };
}

function mapOrderRow(row: any): Order {
  return {
    id: row.id,
    escrowCode: row.escrow_code,
    buyerUserId: row.buyer_user_id || undefined,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    buyerPhone: row.buyer_phone,
    buyerAddress: row.buyer_address || undefined,
    items: Array.isArray(row.items) ? row.items : [],
    deliveryMethod: row.delivery_method,
    safePointId: row.safe_point_id || undefined,
    safePointName: row.safe_point_name || undefined,
    subtotal: Number(row.subtotal),
    platformFee: Number(row.platform_fee),
    shippingCost: Number(row.shipping_cost ?? 0),
    total: Number(row.total),
    totalWorkshopPayout: Number(row.total_workshop_payout),
    escrowStatus: row.escrow_status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status || "APPROVED",
    paymentReference: row.payment_reference || `WMP-${row.id}`,
    acceptedTermsAt: row.accepted_terms_at || undefined,
    createdAt: row.created_at,
    deliveredAt: row.delivered_at || undefined,
    testingDeadline: row.testing_deadline || undefined,
    releasedAt: row.released_at || undefined,
    disputedAt: row.disputed_at || undefined,
    disputeReason: row.dispute_reason || undefined,
    disputeResolution: row.dispute_resolution || undefined,
    dualReview: row.dual_review || undefined,
    workshopId: row.workshop_id,
    workshopName: row.workshop_name,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

// ============================================================================
// USERS & AUTH
// ============================================================================

export async function dbGetUserById(id: string): Promise<UserAccount | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb.from("users").select("*").eq("id", id).maybeSingle();
    if (!error && data) return mapUserRow(data);
    if (!error && !data) return null;
  }
  const found = getFallbackStore().users.find((u) => u.id === id);
  if (!found) return null;
  const { passwordHash: _ph, ...safe } = found;
  void _ph;
  return safe;
}

export async function dbAuthenticateUser(
  email: string,
  password: string
): Promise<{ user: UserAccount | null; error?: string }> {
  const normalized = email.toLowerCase().trim();
  const sb = getSupabaseServerClient();

  if (sb) {
    const { data, error } = await sb
      .from("users")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();
    if (error) {
      console.error("Supabase login error:", error.message);
      return {
        user: null,
        error: `Error de base de datos (${error.message}). Verifica los permisos GRANT en Supabase.`,
      };
    }
    if (!data) {
      return { user: null, error: "Correo no registrado en TechRelife." };
    }
    if (!verifyPassword(password, data.password_hash)) {
      return { user: null, error: "Contraseña incorrecta." };
    }
    return { user: mapUserRow(data) };
  }

  const found = getFallbackStore().users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) {
    return { user: null, error: "Correo no registrado en TechRelife." };
  }
  if (!verifyPassword(password, found.passwordHash)) {
    return { user: null, error: "Contraseña incorrecta." };
  }
  const { passwordHash: _ph, ...safe } = found;
  void _ph;
  return { user: safe };
}

export async function dbRegisterUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  acceptedTerms: boolean;
}): Promise<{ user: UserAccount | null; error?: string }> {
  const normalized = input.email.toLowerCase().trim();
  if (!input.acceptedTerms) {
    return {
      user: null,
      error: "Debes aceptar la Política de Protección de Datos (Ley 1581) y los Términos.",
    };
  }
  if (input.password.length < 6) {
    return { user: null, error: "La contraseña debe tener al menos 6 caracteres." };
  }

  const now = new Date().toISOString();
  const id = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const passwordHash = hashPassword(input.password);
  const safeRole: UserRole = input.role === "TECHNICIAN" ? "TECHNICIAN" : "BUYER";

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: existing } = await sb
      .from("users")
      .select("id")
      .eq("email", normalized)
      .maybeSingle();
    if (existing) {
      return {
        user: null,
        error: "Ya existe una cuenta registrada con ese correo electrónico.",
      };
    }

    const { data, error } = await sb
      .from("users")
      .insert({
        id,
        name: input.name.trim(),
        email: normalized,
        password_hash: passwordHash,
        role: safeRole,
        accepted_terms_at: now,
        created_at: now,
      })
      .select("*")
      .single();

    if (error) {
      return { user: null, error: error.message };
    }
    return { user: mapUserRow(data) };
  }

  const store = getFallbackStore();
  if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
    return {
      user: null,
      error: "Ya existe una cuenta registrada con ese correo electrónico.",
    };
  }

  const created: FallbackUser = {
    id,
    name: input.name.trim(),
    email: normalized,
    role: safeRole,
    acceptedTermsAt: now,
    createdAt: now,
    passwordHash,
  };
  store.users.push(created);
  const { passwordHash: _ph, ...safe } = created;
  void _ph;
  return { user: safe };
}

export async function dbGetDemoUserByRole(role: UserRole): Promise<UserAccount> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("users")
      .select("*")
      .eq("role", role)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (data) return mapUserRow(data);
  }
  const store = getFallbackStore();
  const found =
    store.users.find((u) => u.role === role) ||
    store.users[0];
  const { passwordHash: _ph, ...safe } = found;
  void _ph;
  return safe;
}

export async function dbLinkWorkshopToUser(
  userId: string,
  workshopId: string
): Promise<UserAccount | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("users")
      .update({ workshop_id: workshopId })
      .eq("id", userId)
      .select("*")
      .maybeSingle();
    if (!error && data) return mapUserRow(data);
  }
  const store = getFallbackStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) return null;
  user.workshopId = workshopId;
  const { passwordHash: _ph, ...safe } = user;
  void _ph;
  return safe;
}

// ============================================================================
// WORKSHOPS
// ============================================================================

export async function dbGetAllWorkshops(): Promise<Workshop[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("workshops")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data.map(mapWorkshopRow);
  }
  return [...getFallbackStore().workshops];
}

export async function dbGetApprovedWorkshops(): Promise<Workshop[]> {
  const all = await dbGetAllWorkshops();
  return all.filter((w) => w.verificationStatus === "APPROVED");
}

export async function dbGetWorkshopByIdOrSlug(idOrSlug: string): Promise<Workshop | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("workshops")
      .select("*")
      .or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`)
      .limit(1)
      .maybeSingle();
    if (data) return mapWorkshopRow(data);
    return null;
  }
  const all = getFallbackStore().workshops;
  return all.find((w) => w.id === idOrSlug || w.slug === idOrSlug) || null;
}

export async function dbCreateWorkshop(
  data: Omit<
    Workshop,
    | "id"
    | "slug"
    | "rating"
    | "reviewCount"
    | "completedJobs"
    | "verificationStatus"
    | "isVerified"
  >
): Promise<Workshop> {
  const baseSlug = slugify(data.name) || "taller";
  const suffix = Math.random().toString(36).substring(2, 6);
  const slug = `${baseSlug}-${suffix}`;
  const id = `ws-${slug}`;

  const newWorkshop: Workshop = {
    ...data,
    id,
    slug,
    isVerified: false,
    verificationStatus: "PENDING",
    rating: 5.0,
    reviewCount: 0,
    completedJobs: 0,
    serviceIds: data.serviceIds?.length
      ? data.serviceIds
      : ["srv-diag-01", "srv-maint-02", "srv-repot-03"],
    planType: data.planType || "EARLY_ADOPTER",
  };

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: inserted, error } = await sb
      .from("workshops")
      .insert({
        id: newWorkshop.id,
        slug: newWorkshop.slug,
        name: newWorkshop.name,
        technician_name: newWorkshop.technicianName,
        avatar_url: newWorkshop.avatarUrl || null,
        is_verified: false,
        verification_status: "PENDING",
        credentials_note: newWorkshop.credentialsNote || null,
        rating: 5.0,
        review_count: 0,
        completed_jobs: 0,
        neighborhood: newWorkshop.neighborhood,
        address: newWorkshop.address,
        phone: newWorkshop.phone || null,
        whatsapp: newWorkshop.whatsapp || null,
        bio: newWorkshop.bio,
        specialties: newWorkshop.specialties,
        service_ids: newWorkshop.serviceIds,
        plan_type: newWorkshop.planType,
      })
      .select("*")
      .single();
    if (!error && inserted) return mapWorkshopRow(inserted);
  }

  getFallbackStore().workshops.unshift(newWorkshop);
  return newWorkshop;
}

export async function dbUpdateWorkshopStatus(
  id: string,
  status: WorkshopVerificationStatus,
  rejectionReason?: string
): Promise<Workshop | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("workshops")
      .update({
        verification_status: status,
        is_verified: status === "APPROVED",
        rejection_reason: status === "REJECTED" ? rejectionReason || null : null,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (!error && data) return mapWorkshopRow(data);
    return null;
  }

  const store = getFallbackStore();
  const idx = store.workshops.findIndex((w) => w.id === id);
  if (idx === -1) return null;
  store.workshops[idx] = {
    ...store.workshops[idx],
    verificationStatus: status,
    isVerified: status === "APPROVED",
    rejectionReason: status === "REJECTED" ? rejectionReason : undefined,
  };
  return store.workshops[idx];
}

// ============================================================================
// TECHNICAL SERVICES
// ============================================================================

export async function dbGetTechnicalServices(): Promise<TechnicalService[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("technical_services")
      .select("*")
      .order("code", { ascending: true });
    if (!error && data && data.length > 0) return data.map(mapServiceRow);
  }
  return [...SEED_TECHNICAL_SERVICES];
}

// ============================================================================
// PRODUCTS
// ============================================================================

export async function dbGetAllProducts(): Promise<Product[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("products")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (!error && data) return data.map(mapProductRow);
  }
  return [...getFallbackStore().products];
}

export async function dbGetPublicProducts(
  filters?: Partial<ProductFilterState>
): Promise<Product[]> {
  const [allProducts, approvedWorkshops] = await Promise.all([
    dbGetAllProducts(),
    dbGetApprovedWorkshops(),
  ]);

  const approvedIds = new Set(approvedWorkshops.map((w) => w.id));
  let results = allProducts.filter(
    (p) => p.isActive !== false && p.stock > 0 && approvedIds.has(p.workshopId)
  );

  if (filters) {
    if (filters.search?.trim()) {
      const q = filters.search.toLowerCase().trim();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          (p.socket && p.socket.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (filters.category && filters.category !== "todas") {
      results = results.filter((p) => p.category === filters.category);
    }
    if (filters.grade && filters.grade !== "todos") {
      results = results.filter((p) => p.grade === filters.grade);
    }
    if (filters.socket && filters.socket !== "todos") {
      results = results.filter((p) => p.socket === filters.socket);
    }
    if (filters.neighborhood && filters.neighborhood !== "todos") {
      const wsInZone = new Set(
        approvedWorkshops
          .filter((w) => w.neighborhood === filters.neighborhood)
          .map((w) => w.id)
      );
      results = results.filter((p) => wsInZone.has(p.workshopId));
    }
    switch (filters.sortBy) {
      case "price_asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "distance":
        results.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      case "relevance":
      default:
        results.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return b.healthReport.score - a.healthReport.score;
        });
        break;
    }
  }

  return results;
}

export async function dbGetProductByIdOrSlug(idOrSlug: string): Promise<Product | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("products")
      .select("*")
      .or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`)
      .limit(1)
      .maybeSingle();
    if (data) return mapProductRow(data);
    return null;
  }
  const all = getFallbackStore().products;
  return all.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

export async function dbGetProductsByWorkshopId(workshopId: string): Promise<Product[]> {
  const all = await dbGetAllProducts();
  return all.filter((p) => p.workshopId === workshopId);
}

export async function dbCreateProduct(
  data: Omit<Product, "id" | "slug">
): Promise<Product> {
  const baseSlug = slugify(`${data.brand}-${data.model || data.title}`) || "componente";
  const suffix = Math.random().toString(36).substring(2, 6);
  const slug = `${baseSlug}-${suffix}`;
  const id = `prod-${slug}`;

  const newProduct: Product = {
    ...data,
    id,
    slug,
    isActive: data.stock > 0,
  };

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: inserted, error } = await sb
      .from("products")
      .insert({
        id: newProduct.id,
        slug: newProduct.slug,
        title: newProduct.title,
        category: newProduct.category,
        brand: newProduct.brand,
        model: newProduct.model,
        socket: newProduct.socket || null,
        form_factor: newProduct.formFactor || null,
        grade: newProduct.grade,
        price: newProduct.price,
        original_price: newProduct.originalPrice || null,
        stock: newProduct.stock,
        workshop_id: newProduct.workshopId,
        distance_km: newProduct.distanceKm,
        health_report: newProduct.healthReport,
        image_url: newProduct.imageUrl || null,
        specs: newProduct.specs,
        featured: Boolean(newProduct.featured),
        is_active: newProduct.stock > 0,
      })
      .select("*")
      .single();
    if (!error && inserted) return mapProductRow(inserted);
  }

  getFallbackStore().products.unshift(newProduct);
  return newProduct;
}

export async function dbUpdateProduct(
  id: string,
  updates: { stock?: number; isActive?: boolean; toggleActive?: boolean }
): Promise<Product | null> {
  const existing = await dbGetProductByIdOrSlug(id);
  if (!existing) return null;

  const nextStock =
    updates.stock !== undefined ? Math.max(0, updates.stock) : existing.stock;
  let nextActive = existing.isActive !== false;
  if (updates.toggleActive) {
    nextActive = !nextActive;
  } else if (updates.isActive !== undefined) {
    nextActive = updates.isActive;
  } else if (updates.stock !== undefined) {
    nextActive = nextStock > 0 ? nextActive || existing.stock === 0 : false;
  }

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("products")
      .update({ stock: nextStock, is_active: nextActive })
      .eq("id", existing.id)
      .select("*")
      .maybeSingle();
    if (!error && data) return mapProductRow(data);
    return null;
  }

  const store = getFallbackStore();
  const idx = store.products.findIndex((p) => p.id === existing.id);
  if (idx === -1) return null;
  store.products[idx] = {
    ...store.products[idx],
    stock: nextStock,
    isActive: nextActive,
  };
  return store.products[idx];
}

async function decrementStockForOrderItems(items: OrderItem[]): Promise<void> {
  for (const item of items) {
    if (item.type === "PRODUCT" && item.productId) {
      const product = await dbGetProductByIdOrSlug(item.productId);
      if (product) {
        const remaining = Math.max(0, product.stock - item.quantity);
        await dbUpdateProduct(product.id, {
          stock: remaining,
          isActive: remaining > 0 ? product.isActive !== false : false,
        });
      }
    }
  }
}

// ============================================================================
// ORDERS & ESCROW
// ============================================================================

export async function dbCreateOrder(input: {
  buyerUserId?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerAddress?: string;
  deliveryMethod: Order["deliveryMethod"];
  safePointId?: string;
  paymentMethod: PaymentMethod;
  simulationOutcome?: PaymentStatus;
  acceptedTerms: boolean;
  items: {
    type: "product" | "service";
    productId?: string;
    serviceId?: string;
    title: string;
    quantity: number;
    unitPrice: number;
    workshopId: string;
    workshopName: string;
    grade?: Product["grade"];
    socket?: string;
  }[];
}): Promise<Order> {
  const allWorkshops = await dbGetAllWorkshops();
  const workshopMap = new Map(allWorkshops.map((w) => [w.id, w]));

  const orderItems: OrderItem[] = input.items.map((item) => {
    const workshop = workshopMap.get(item.workshopId);
    const isZeroCommission =
      workshop?.planType === "EARLY_ADOPTER" || workshop?.planType === "FEATURED";

    let commissionRate = 0;
    if (isZeroCommission) {
      commissionRate = 0;
    } else if (item.type === "product") {
      commissionRate = PLATFORM_CONFIG.commissions.productRate; // 10%
    } else {
      commissionRate = PLATFORM_CONFIG.commissions.serviceRate; // 12%
    }

    const itemSubtotal = item.unitPrice * item.quantity;
    const commissionAmount = Math.round(itemSubtotal * commissionRate);
    const netAmount = itemSubtotal - commissionAmount;

    return {
      id: `ord-item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type: item.type === "product" ? "PRODUCT" : "SERVICE",
      productId: item.productId,
      serviceId: item.serviceId,
      title: item.title,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: itemSubtotal,
      commissionRate,
      commissionAmount,
      netAmount,
      workshopId: item.workshopId,
      workshopName: item.workshopName,
      grade: item.grade,
      socket: item.socket,
    };
  });

  const subtotal = orderItems.reduce((acc, i) => acc + i.subtotal, 0);
  const platformFee = orderItems.reduce((acc, i) => acc + i.commissionAmount, 0);
  const totalWorkshopPayout = orderItems.reduce((acc, i) => acc + i.netAmount, 0);

  const hasPhysical = orderItems.some((i) => i.type === "PRODUCT");
  const shippingCost =
    hasPhysical && input.deliveryMethod === "URBAN_SHIPPING"
      ? PLATFORM_CONFIG.urbanShippingCost
      : 0;
  const total = subtotal + shippingCost;

  const paymentStatus: PaymentStatus = input.simulationOutcome || "APPROVED";
  const escrowStatus: EscrowStatus =
    paymentStatus === "APPROVED"
      ? "PAID_IN_ESCROW"
      : paymentStatus === "PENDING"
      ? "PENDING_PAYMENT"
      : "PAYMENT_REJECTED";

  const orderId = `TR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const escrowCode = Math.floor(100000 + Math.random() * 900000).toString();
  const paymentReference = `WMP-${input.paymentMethod}-${Date.now().toString().slice(-6)}`;
  const safePoint = PLATFORM_CONFIG.safeMeetingPoints.find(
    (sp) => sp.id === input.safePointId
  );

  const primaryWorkshop = orderItems[0]
    ? { id: orderItems[0].workshopId, name: orderItems[0].workshopName }
    : { id: "ws-general", name: "Red de Talleres TechRelife" };

  const now = new Date().toISOString();

  const newOrder: Order = {
    id: orderId,
    escrowCode,
    buyerUserId: input.buyerUserId,
    buyerName: input.buyerName.trim(),
    buyerEmail: input.buyerEmail.toLowerCase().trim(),
    buyerPhone: input.buyerPhone.trim(),
    buyerAddress: input.buyerAddress?.trim() || undefined,
    items: orderItems,
    deliveryMethod: input.deliveryMethod,
    safePointId: input.safePointId,
    safePointName: safePoint?.name,
    subtotal,
    platformFee,
    shippingCost,
    total,
    totalWorkshopPayout,
    escrowStatus,
    paymentMethod: input.paymentMethod,
    paymentStatus,
    paymentReference,
    acceptedTermsAt: input.acceptedTerms ? now : undefined,
    createdAt: now,
    workshopId: primaryWorkshop.id,
    workshopName: primaryWorkshop.name,
  };

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("orders")
      .insert({
        id: newOrder.id,
        escrow_code: newOrder.escrowCode,
        buyer_user_id: newOrder.buyerUserId || null,
        buyer_name: newOrder.buyerName,
        buyer_email: newOrder.buyerEmail,
        buyer_phone: newOrder.buyerPhone,
        buyer_address: newOrder.buyerAddress || null,
        items: newOrder.items,
        delivery_method: newOrder.deliveryMethod,
        safe_point_id: newOrder.safePointId || null,
        safe_point_name: newOrder.safePointName || null,
        subtotal: newOrder.subtotal,
        platform_fee: newOrder.platformFee,
        shipping_cost: newOrder.shippingCost,
        total: newOrder.total,
        total_workshop_payout: newOrder.totalWorkshopPayout,
        escrow_status: newOrder.escrowStatus,
        payment_method: newOrder.paymentMethod,
        payment_status: newOrder.paymentStatus,
        payment_reference: newOrder.paymentReference,
        accepted_terms_at: newOrder.acceptedTermsAt || null,
        created_at: newOrder.createdAt,
        workshop_id: newOrder.workshopId,
        workshop_name: newOrder.workshopName,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (paymentStatus === "APPROVED") {
      await decrementStockForOrderItems(orderItems);
    }

    return mapOrderRow(data);
  }

  getFallbackStore().orders.unshift(newOrder);
  if (paymentStatus === "APPROVED") {
    await decrementStockForOrderItems(orderItems);
  }
  return newOrder;
}

export async function dbGetAllOrders(buyerEmail?: string): Promise<Order[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    let query = sb.from("orders").select("*").order("created_at", { ascending: false });
    if (buyerEmail) {
      query = query.eq("buyer_email", buyerEmail.toLowerCase().trim());
    }
    const { data, error } = await query;
    if (!error && data) return data.map(mapOrderRow);
  }
  const all = getFallbackStore().orders;
  if (buyerEmail) {
    const norm = buyerEmail.toLowerCase().trim();
    return all.filter((o) => o.buyerEmail.toLowerCase() === norm);
  }
  return [...all];
}

export async function dbGetOrderById(id: string): Promise<Order | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb.from("orders").select("*").eq("id", id).maybeSingle();
    if (data) return mapOrderRow(data);
    return null;
  }
  return getFallbackStore().orders.find((o) => o.id === id) || null;
}

export async function dbUpdateOrder(
  id: string,
  action: {
    escrowStatus?: EscrowStatus;
    paymentStatus?: PaymentStatus;
    disputeReason?: string;
    disputeResolution?: string;
    dualReview?: DualReview;
  }
): Promise<Order | null> {
  const existing = await dbGetOrderById(id);
  if (!existing) return null;

  const now = new Date();
  const nowIso = now.toISOString();

  // Check if confirming a pending payment -> deduct stock now
  const confirmingPendingPayment =
    existing.escrowStatus === "PENDING_PAYMENT" && action.escrowStatus === "PAID_IN_ESCROW";

  const dbPatch: Record<string, unknown> = {};
  const memPatch: Partial<Order> = {};

  if (action.escrowStatus) {
    dbPatch.escrow_status = action.escrowStatus;
    memPatch.escrowStatus = action.escrowStatus;

    if (action.escrowStatus === "PAID_IN_ESCROW") {
      dbPatch.payment_status = "APPROVED";
      memPatch.paymentStatus = "APPROVED";
    } else if (action.escrowStatus === "DELIVERED_TESTING") {
      const deadline = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();
      dbPatch.delivered_at = nowIso;
      dbPatch.testing_deadline = deadline;
      memPatch.deliveredAt = nowIso;
      memPatch.testingDeadline = deadline;
    } else if (action.escrowStatus === "RELEASED") {
      dbPatch.released_at = nowIso;
      memPatch.releasedAt = nowIso;
      if (action.disputeResolution) {
        dbPatch.dispute_resolution = action.disputeResolution;
        memPatch.disputeResolution = action.disputeResolution;
      }
    } else if (action.escrowStatus === "DISPUTED") {
      const reason =
        action.disputeReason ||
        "Falla técnica reportada por el comprador durante la ventana de prueba.";
      dbPatch.disputed_at = nowIso;
      dbPatch.dispute_reason = reason;
      memPatch.disputedAt = nowIso;
      memPatch.disputeReason = reason;
    } else if (action.escrowStatus === "REFUNDED") {
      dbPatch.dispute_resolution =
        action.disputeResolution || "Reembolso aprobado al comprador tras arbitraje técnico.";
      memPatch.disputeResolution = dbPatch.dispute_resolution as string;
    }
  }

  if (action.paymentStatus) {
    dbPatch.payment_status = action.paymentStatus;
    memPatch.paymentStatus = action.paymentStatus;
  }

  if (action.dualReview) {
    const reviewWithDate: DualReview = {
      ...action.dualReview,
      submittedAt: nowIso,
    };
    dbPatch.dual_review = reviewWithDate;
    memPatch.dualReview = reviewWithDate;
  }

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("orders")
      .update(dbPatch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error || !data) return null;

    if (confirmingPendingPayment) {
      await decrementStockForOrderItems(existing.items);
    }
    if (action.dualReview && !existing.dualReview) {
      await updateWorkshopRatingFromReview(
        existing.workshopId,
        action.dualReview.technicianRating
      );
    }
    return mapOrderRow(data);
  }

  const store = getFallbackStore();
  const idx = store.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  store.orders[idx] = { ...store.orders[idx], ...memPatch };
  if (confirmingPendingPayment) {
    await decrementStockForOrderItems(existing.items);
  }
  if (action.dualReview && !existing.dualReview) {
    await updateWorkshopRatingFromReview(
      existing.workshopId,
      action.dualReview.technicianRating
    );
  }
  return store.orders[idx];
}

async function updateWorkshopRatingFromReview(
  workshopId: string,
  newRating: number
): Promise<void> {
  const ws = await dbGetWorkshopByIdOrSlug(workshopId);
  if (!ws) return;
  const nextCount = ws.reviewCount + 1;
  const nextRating = Number(
    ((ws.rating * ws.reviewCount + newRating) / nextCount).toFixed(2)
  );
  const nextJobs = ws.completedJobs + 1;

  const sb = getSupabaseServerClient();
  if (sb) {
    await sb
      .from("workshops")
      .update({
        rating: nextRating,
        review_count: nextCount,
        completed_jobs: nextJobs,
      })
      .eq("id", ws.id);
    return;
  }

  const mem = getFallbackStore().workshops.find((w) => w.id === ws.id);
  if (mem) {
    mem.rating = nextRating;
    mem.reviewCount = nextCount;
    mem.completedJobs = nextJobs;
  }
}

// ============================================================================
// ANALYTICS & KPIs (US-37 / CE_final_project.pdf)
// ============================================================================

export async function dbRecordAnalyticsEvent(input: {
  eventName: AnalyticsEventName;
  path: string;
  metadata?: Record<string, string | number | boolean | null>;
}): Promise<void> {
  const evt: AnalyticsEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    eventName: input.eventName,
    path: input.path || "/",
    metadata: input.metadata || {},
    createdAt: new Date().toISOString(),
  };

  const sb = getSupabaseServerClient();
  if (sb) {
    await sb.from("analytics_events").insert({
      id: evt.id,
      event_name: evt.eventName,
      path: evt.path,
      metadata: evt.metadata,
      created_at: evt.createdAt,
    });
    return;
  }

  const store = getFallbackStore();
  store.events.unshift(evt);
  if (store.events.length > 500) store.events.length = 500;
}

export async function dbGetAnalyticsSummary(): Promise<AnalyticsSummary> {
  const orders = await dbGetAllOrders();

  let events: { event_name: string }[] = [];
  let supabaseHealthy = false;
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("analytics_events")
      .select("event_name")
      .order("created_at", { ascending: false })
      .limit(2000);
    if (!error && data) {
      events = data;
      supabaseHealthy = true;
    } else if (error) {
      console.error("Supabase analytics health error:", error.message);
    }
  } else {
    events = getFallbackStore().events.map((e) => ({ event_name: e.eventName }));
  }

  const countEvent = (name: AnalyticsEventName) =>
    events.filter((e) => e.event_name === name).length;

  const pageViews = countEvent("page_view");
  const signUps = countEvent("sign_up");
  const productViews = countEvent("view_item");
  const addToCartCount = countEvent("add_to_cart");
  const checkoutStarts = countEvent("begin_checkout");
  const whatsappClicks = countEvent("whatsapp_click");

  const validOrders = orders.filter(
    (o) => o.escrowStatus !== "PAYMENT_REJECTED" && o.escrowStatus !== "PENDING_PAYMENT"
  );
  const pendingPayments = orders.filter((o) => o.escrowStatus === "PENDING_PAYMENT").length;
  const rejectedPayments = orders.filter((o) => o.escrowStatus === "PAYMENT_REJECTED").length;

  const purchases = validOrders.length;
  const gmv = validOrders.reduce((acc, o) => acc + o.total, 0);
  const averageOrderValue = purchases > 0 ? Math.round(gmv / purchases) : 0;

  const escrowHeldAmount = validOrders
    .filter((o) =>
      ["PAID_IN_ESCROW", "DELIVERED_TESTING", "DISPUTED"].includes(o.escrowStatus)
    )
    .reduce((acc, o) => acc + o.total, 0);

  const releasedAmount = validOrders
    .filter((o) => o.escrowStatus === "RELEASED")
    .reduce((acc, o) => acc + o.totalWorkshopPayout, 0);

  const totalCommissions = validOrders
    .filter((o) => o.escrowStatus === "RELEASED")
    .reduce((acc, o) => acc + o.platformFee, 0);

  const disputedOrders = validOrders.filter(
    (o) => o.escrowStatus === "DISPUTED" || o.escrowStatus === "REFUNDED"
  ).length;
  const disputeRate =
    purchases > 0 ? Number(((disputedOrders / purchases) * 100).toFixed(1)) : 0;

  const denom = Math.max(productViews, pageViews, 1);
  const conversionRate =
    purchases > 0 ? Number(((purchases / denom) * 100).toFixed(1)) : 0;

  return {
    totalEvents: events.length,
    pageViews,
    signUps,
    productViews,
    addToCartCount,
    checkoutStarts,
    purchases,
    pendingPayments,
    rejectedPayments,
    whatsappClicks,
    conversionRate,
    averageOrderValue,
    gmv,
    escrowHeldAmount,
    releasedAmount,
    totalCommissions,
    disputeRate,
    ga4Enabled: Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
    storageMode: isSupabaseConfigured() && supabaseHealthy ? "supabase" : "local",
  };
}
