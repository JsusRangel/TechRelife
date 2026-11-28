import {
  Product,
  ProductFilterState,
  TechnicalService,
  Workshop,
  WorkshopVerificationStatus,
} from "@/types/domain";
import { SEED_TECHNICAL_SERVICES } from "@/repositories/seed.repository";

/**
 * Catalog Service (Client-safe HTTP API layer -> Supabase PostgreSQL)
 */

export async function getProducts(
  filters?: Partial<ProductFilterState>
): Promise<Product[]> {
  const res = await fetch("/api/products", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  let results: Product[] = data.products || [];

  if (!filters) return results;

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

  return results;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const res = await fetch(`/api/products/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.product || null;
}

export async function getProductById(id: string): Promise<Product | null> {
  return getProductBySlug(id);
}

export async function getProductsByWorkshopId(workshopId: string): Promise<Product[]> {
  const res = await fetch(
    `/api/products?workshopId=${encodeURIComponent(workshopId)}`,
    { cache: "no-store" }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return data.products || [];
}

export async function createProduct(
  data: Omit<Product, "id" | "slug">
): Promise<Product> {
  const res = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Error publicando el componente.");
  }
  return json.product;
}

export async function toggleProductActive(id: string): Promise<Product | null> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ toggleActive: true }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.product || null;
}

export async function updateProductStock(
  id: string,
  stock: number
): Promise<Product | null> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stock }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.product || null;
}

export async function getWorkshops(): Promise<Workshop[]> {
  const res = await fetch("/api/workshops", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return data.workshops || [];
}

export async function getAllWorkshopsForAdmin(): Promise<Workshop[]> {
  const res = await fetch("/api/workshops?all=1", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return data.workshops || [];
}

export async function getWorkshopBySlug(slug: string): Promise<Workshop | null> {
  const res = await fetch(`/api/workshops/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.workshop || null;
}

export async function getWorkshopById(id: string): Promise<Workshop | null> {
  return getWorkshopBySlug(id);
}

export async function registerWorkshop(
  data: Omit<
    Workshop,
    | "id"
    | "slug"
    | "rating"
    | "reviewCount"
    | "completedJobs"
    | "verificationStatus"
    | "isVerified"
  > & { userId?: string }
): Promise<Workshop> {
  const res = await fetch("/api/workshops", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Error registrando el taller.");
  }
  return json.workshop;
}

export async function reviewWorkshopVerification(
  id: string,
  status: WorkshopVerificationStatus,
  rejectionReason?: string
): Promise<Workshop | null> {
  const res = await fetch(`/api/workshops/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, rejectionReason }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.workshop || null;
}

export async function getTechnicalServices(): Promise<TechnicalService[]> {
  return [...SEED_TECHNICAL_SERVICES];
}

export async function getTechnicalServicesByWorkshop(
  workshop: Workshop
): Promise<TechnicalService[]> {
  return SEED_TECHNICAL_SERVICES.filter((svc) =>
    workshop.serviceIds.includes(svc.id)
  );
}
