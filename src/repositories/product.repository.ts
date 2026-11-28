import { Product } from "@/types/domain";
import { SEED_PRODUCTS } from "./seed.repository";

const STORAGE_KEY = "techrelife_products_v1";

function getStoredProducts(): Product[] {
  if (typeof window === "undefined") {
    return SEED_PRODUCTS;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_PRODUCTS));
      return SEED_PRODUCTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading products from localStorage:", err);
    return SEED_PRODUCTS;
  }
}

function persistProducts(products: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    console.error("Error persisting products to localStorage:", err);
  }
}

export async function getAllProducts(): Promise<Product[]> {
  return getStoredProducts();
}

export async function getActiveProducts(): Promise<Product[]> {
  const all = getStoredProducts();
  return all.filter((p) => p.isActive !== false);
}

export async function getProductById(id: string): Promise<Product | null> {
  const all = getStoredProducts();
  return all.find((p) => p.id === id) || null;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = getStoredProducts();
  return all.find((p) => p.slug === slug) || null;
}

export async function getProductsByWorkshopId(workshopId: string): Promise<Product[]> {
  const all = getStoredProducts();
  return all.filter((p) => p.workshopId === workshopId);
}

export async function createProduct(
  data: Omit<Product, "id" | "slug">
): Promise<Product> {
  const all = getStoredProducts();
  const slug = `${data.brand}-${data.model || data.title}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const id = `prod-${slug}-${Math.random().toString(36).substring(2, 6)}`;

  const newProduct: Product = {
    ...data,
    id,
    slug,
    isActive: true,
  };

  all.unshift(newProduct);
  persistProducts(all);
  return newProduct;
}

export async function toggleProductActive(id: string): Promise<Product | null> {
  const all = getStoredProducts();
  const index = all.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const current = all[index];
  const updated: Product = {
    ...current,
    isActive: current.isActive === false ? true : false,
  };

  all[index] = updated;
  persistProducts(all);
  return updated;
}

export async function updateProductStock(
  id: string,
  stock: number
): Promise<Product | null> {
  const all = getStoredProducts();
  const index = all.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const updated: Product = {
    ...all[index],
    stock: Math.max(0, stock),
    isActive: stock > 0 ? (all[index].isActive ?? true) : false,
  };

  all[index] = updated;
  persistProducts(all);
  return updated;
}
