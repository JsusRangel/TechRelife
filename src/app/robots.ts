import type { MetadataRoute } from "next";
import { PLATFORM_CONFIG } from "@/config/platform.config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = PLATFORM_CONFIG.siteUrl;
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/marketplace", "/taller", "/producto", "/escrow", "/legal"],
        disallow: ["/api/", "/admin", "/panel-taller"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
