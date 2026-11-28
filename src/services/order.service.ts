import {
  AnalyticsSummary,
  CartItem,
  DeliveryMethodType,
  DualReview,
  EscrowStatus,
  Order,
  PaymentMethod,
  PaymentStatus,
} from "@/types/domain";

export interface CreateOrderInput {
  buyerUserId?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerAddress?: string;
  deliveryMethod: DeliveryMethodType;
  safePointId?: string;
  paymentMethod: PaymentMethod;
  simulationOutcome?: PaymentStatus;
  acceptedTerms: boolean;
  items: CartItem[];
}

/**
 * Order & Analytics Service (Client-safe HTTP API layer -> Supabase PostgreSQL)
 */

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Error procesando la orden.");
  }
  return json.order;
}

export async function getOrderById(id: string): Promise<Order | null> {
  const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.order || null;
}

export async function getAllOrders(buyerEmail?: string): Promise<Order[]> {
  const qs = buyerEmail ? `?buyerEmail=${encodeURIComponent(buyerEmail)}` : "";
  const res = await fetch(`/api/orders${qs}`, { cache: "no-store" });
  if (!res.ok) return [];
  const json = await res.json();
  return json.orders || [];
}

export async function transitionEscrowStatus(
  id: string,
  newStatus: EscrowStatus,
  options?: { disputeReason?: string; disputeResolution?: string }
): Promise<Order | null> {
  const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      escrowStatus: newStatus,
      disputeReason: options?.disputeReason,
      disputeResolution: options?.disputeResolution,
    }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.order || null;
}

export async function submitDualReview(
  id: string,
  review: DualReview
): Promise<Order | null> {
  const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dualReview: review }),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error || "No se pudo registrar la reseña doble.");
  }
  const json = await res.json();
  return json.order || null;
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary | null> {
  const res = await fetch("/api/analytics", { cache: "no-store" });
  if (!res.ok) return null;
  const json = await res.json();
  return json.summary || null;
}
