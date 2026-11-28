import type { MetadataRoute } from "next";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import { dbGetApprovedWorkshops, dbGetPublicProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = PLATFORM_CONFIG.siteUrl;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/marketplace`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/taller`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/escrow`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/legal/privacidad`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/legal/terminos`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/legal/garantias`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const [products, workshops] = await Promise.all([
    dbGetPublicProducts(),
    dbGetApprovedWorkshops(),
  ]);

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${baseUrl}/producto/${p.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const workshopRoutes: MetadataRoute.Sitemap = workshops.map((w) => ({
    url: `${baseUrl}/taller/${w.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...productRoutes, ...workshopRoutes];
}
