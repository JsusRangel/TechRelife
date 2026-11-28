import { AnalyticsEventName } from "@/types/domain";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const LOCAL_ANALYTICS_KEY = "techrelife_analytics_v1";

/**
 * Fires an analytics event to:
 * 1. Google Analytics 4 (gtag.js) if NEXT_PUBLIC_GA_MEASUREMENT_ID is configured
 * 2. TechRelife backend (/api/analytics) -> Supabase PostgreSQL for real-time KPI dashboard
 * 3. Local fallback queue if offline/local
 */
export function trackEvent(
  eventName: AnalyticsEventName,
  metadata?: Record<string, string | number | boolean | null>
): void {
  if (typeof window === "undefined") return;

  const path = window.location.pathname;

  // 1. Send to Google Analytics 4 (GA4)
  if (typeof window.gtag === "function") {
    try {
      window.gtag("event", eventName, {
        page_path: path,
        currency: "COP",
        ...metadata,
      });
    } catch {
      // Ignore GA4 blocked by adblockers
    }
  }

  // 2. Persist in backend (/api/analytics -> Supabase)
  const payload = {
    eventName,
    path,
    metadata: metadata || {},
  };

  try {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Fallback to localStorage only on network failure
      saveLocalEvent(payload);
    });
  } catch {
    saveLocalEvent(payload);
  }
}

function saveLocalEvent(payload: {
  eventName: AnalyticsEventName;
  path: string;
  metadata: Record<string, string | number | boolean | null>;
}) {
  try {
    const raw = localStorage.getItem(LOCAL_ANALYTICS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift({
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...payload,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(LOCAL_ANALYTICS_KEY, JSON.stringify(list.slice(0, 500)));
  } catch {
    // Ignore storage quota errors
  }
}
