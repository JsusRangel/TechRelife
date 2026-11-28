import { Order } from "@/types/domain";

/**
 * Order Repository
 * Client-side persistence layer utilizing localStorage with async Promise signatures,
 * perfectly mirroring future Prisma/PostgreSQL repository methods.
 */

const STORAGE_KEY = "techrelife_orders_v1";

function getStoredOrders(): Order[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading orders from localStorage:", err);
    return [];
  }
}

function persistOrders(orders: Order[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch (err) {
    console.error("Error persisting orders to localStorage:", err);
  }
}

export async function saveOrder(order: Order): Promise<Order> {
  const orders = getStoredOrders();
  const existingIndex = orders.findIndex((o) => o.id === order.id);
  if (existingIndex > -1) {
    orders[existingIndex] = order;
  } else {
    orders.unshift(order);
  }
  persistOrders(orders);
  return order;
}

export async function findOrderById(id: string): Promise<Order | null> {
  const orders = getStoredOrders();
  const found = orders.find((o) => o.id === id);
  return found || null;
}

export async function findAllOrders(): Promise<Order[]> {
  return getStoredOrders();
}

export async function updateOrder(
  id: string,
  partial: Partial<Order>
): Promise<Order | null> {
  const orders = getStoredOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;

  const updated: Order = {
    ...orders[index],
    ...partial,
  };
  orders[index] = updated;
  persistOrders(orders);
  return updated;
}
