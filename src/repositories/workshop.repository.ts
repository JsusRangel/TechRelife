import { Workshop, WorkshopVerificationStatus } from "@/types/domain";
import { SEED_WORKSHOPS } from "./seed.repository";

const STORAGE_KEY = "techrelife_workshops_v1";

function getStoredWorkshops(): Workshop[] {
  if (typeof window === "undefined") {
    return SEED_WORKSHOPS;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_WORKSHOPS));
      return SEED_WORKSHOPS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading workshops from localStorage:", err);
    return SEED_WORKSHOPS;
  }
}

function persistWorkshops(workshops: Workshop[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workshops));
  } catch (err) {
    console.error("Error persisting workshops to localStorage:", err);
  }
}

export async function getAllWorkshops(): Promise<Workshop[]> {
  return getStoredWorkshops();
}

export async function getApprovedWorkshops(): Promise<Workshop[]> {
  const all = getStoredWorkshops();
  return all.filter((w) => w.verificationStatus === "APPROVED");
}

export async function getWorkshopById(id: string): Promise<Workshop | null> {
  const all = getStoredWorkshops();
  return all.find((w) => w.id === id) || null;
}

export async function getWorkshopBySlug(slug: string): Promise<Workshop | null> {
  const all = getStoredWorkshops();
  return all.find((w) => w.slug === slug) || null;
}

export async function createWorkshop(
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
  const all = getStoredWorkshops();
  const slug = data.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const id = `ws-${slug}-${Math.random().toString(36).substring(2, 6)}`;

  const newWorkshop: Workshop = {
    ...data,
    id,
    slug,
    isVerified: false,
    verificationStatus: "PENDING",
    rating: 5.0,
    reviewCount: 0,
    completedJobs: 0,
    serviceIds: data.serviceIds || ["srv-diag-01", "srv-maint-02"],
    planType: data.planType || "STANDARD",
  };

  all.unshift(newWorkshop);
  persistWorkshops(all);
  return newWorkshop;
}

export async function updateWorkshopStatus(
  id: string,
  status: WorkshopVerificationStatus,
  rejectionReason?: string
): Promise<Workshop | null> {
  const all = getStoredWorkshops();
  const index = all.findIndex((w) => w.id === id);
  if (index === -1) return null;

  const current = all[index];
  const updated: Workshop = {
    ...current,
    verificationStatus: status,
    isVerified: status === "APPROVED",
    rejectionReason: status === "REJECTED" ? rejectionReason : undefined,
  };

  all[index] = updated;
  persistWorkshops(all);
  return updated;
}
