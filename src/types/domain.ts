/**
 * Domain Models for TechRelife
 * Strict contracts for hardware components, verified workshops, technical services, orders, and analytics.
 */

export type QualityGrade = "GRADO_A" | "GRADO_B" | "GRADO_C" | "REPUESTOS";

export type ProductCategory =
  | "procesadores"
  | "graficas"
  | "ram"
  | "placas"
  | "almacenamiento"
  | "fuentes";

export type CartagenaNeighborhood =
  | "Centro"
  | "La Castellana"
  | "Pie de la Popa"
  | "Zona Universitaria";

export interface HealthReport {
  thermalTest: string;
  electricalTest: string;
  pinsStatus: string;
  score: number; // 0 - 100
  testedByWorkshopId?: string;
  testedAt: string;
  notes?: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  category: ProductCategory;
  brand: string;
  model: string;
  socket?: string;
  formFactor?: string;
  grade: QualityGrade;
  price: number;
  originalPrice?: number;
  stock: number;
  workshopId: string;
  distanceKm: number;
  healthReport: HealthReport;
  imageUrl?: string;
  specs: Record<string, string>;
  featured?: boolean;
  isActive?: boolean;
}

export interface TechnicalService {
  id: string;
  code: "S1" | "S2" | "S3" | "S4";
  name: string;
  shortDescription: string;
  fullDescription: string;
  fixedPrice: number;
  estimatedHours: number;
  includesEscrowGuarantee: boolean;
  iconName: string;
}

export type UserRole = "BUYER" | "TECHNICIAN" | "ADMIN";

export type WorkshopVerificationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  workshopId?: string;
  avatarUrl?: string;
  acceptedTermsAt?: string;
  createdAt: string;
}

export interface Workshop {
  id: string;
  slug: string;
  name: string;
  technicianName: string;
  avatarUrl?: string;
  isVerified: boolean;
  verificationStatus: WorkshopVerificationStatus;
  credentialsNote?: string;
  rejectionReason?: string;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  neighborhood: CartagenaNeighborhood;
  address: string;
  phone?: string;
  whatsapp?: string;
  bio: string;
  specialties: string[];
  serviceIds: string[];
  planType?: "STANDARD" | "EARLY_ADOPTER" | "FEATURED";
}

export type DeliveryMethodType =
  | "WORKSHOP_PICKUP"
  | "SAFE_MEETING_POINT"
  | "URBAN_SHIPPING";

export type EscrowStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_REJECTED"
  | "PAID_IN_ESCROW"
  | "DELIVERED_TESTING"
  | "RELEASED"
  | "DISPUTED"
  | "REFUNDED";

export type PaymentMethod = "NEQUI" | "PSE" | "CREDIT_CARD";

export type PaymentStatus = "APPROVED" | "PENDING" | "REJECTED";

export interface SafeMeetingPoint {
  id: string;
  name: string;
  address: string;
  neighborhood: CartagenaNeighborhood;
}

export interface DualReview {
  productRating: number; // 1-5
  productComment: string;
  technicianRating: number; // 1-5
  technicianComment: string;
  submittedAt: string;
}

export interface OrderItem {
  id: string;
  type: "PRODUCT" | "SERVICE";
  productId?: string;
  serviceId?: string;
  title: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  commissionRate: number; // 0.10, 0.12, or 0.00
  commissionAmount: number; // subtotal * commissionRate
  netAmount: number; // subtotal - commissionAmount
  workshopId: string;
  workshopName: string;
  grade?: QualityGrade;
  socket?: string;
}

export interface Order {
  id: string;
  escrowCode: string; // 6-digit code e.g. "482910"
  buyerUserId?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerAddress?: string;
  items: OrderItem[];
  deliveryMethod: DeliveryMethodType;
  safePointId?: string;
  safePointName?: string;
  subtotal: number;
  platformFee: number;
  shippingCost: number;
  total: number;
  totalWorkshopPayout: number;
  escrowStatus: EscrowStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  acceptedTermsAt?: string;
  createdAt: string;
  deliveredAt?: string;
  testingDeadline?: string;
  releasedAt?: string;
  disputedAt?: string;
  disputeReason?: string;
  disputeResolution?: string;
  dualReview?: DualReview;
  workshopId: string;
  workshopName: string;
}

export interface DeliveryMethod {
  id: string;
  type?: DeliveryMethodType;
  title: string;
  description: string;
  cost: number;
  estimatedTime: string;
  icon: string;
}

export interface CartItem {
  id: string;
  type: "product" | "service";
  productId?: string;
  product?: Product;
  serviceId?: string;
  service?: TechnicalService;
  quantity: number;
  unitPrice: number;
  workshopId: string;
  workshopName: string;
}

export interface ProductFilterState {
  search: string;
  category: ProductCategory | "todas";
  grade: QualityGrade | "todos";
  socket: string | "todos";
  neighborhood: CartagenaNeighborhood | "todos";
  sortBy: "relevance" | "price_asc" | "price_desc" | "distance" | "rating";
}

export type AnalyticsEventName =
  | "page_view"
  | "sign_up"
  | "login"
  | "view_item"
  | "add_to_cart"
  | "begin_checkout"
  | "purchase"
  | "payment_pending"
  | "payment_rejected"
  | "dispute_opened"
  | "whatsapp_click";

export interface AnalyticsEvent {
  id: string;
  eventName: AnalyticsEventName;
  path: string;
  metadata?: Record<string, string | number | boolean | null>;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalEvents: number;
  pageViews: number;
  signUps: number;
  productViews: number;
  addToCartCount: number;
  checkoutStarts: number;
  purchases: number;
  pendingPayments: number;
  rejectedPayments: number;
  whatsappClicks: number;
  conversionRate: number;
  averageOrderValue: number;
  gmv: number;
  escrowHeldAmount: number;
  releasedAmount: number;
  totalCommissions: number;
  disputeRate: number;
  ga4Enabled: boolean;
  storageMode: "supabase" | "local";
}
