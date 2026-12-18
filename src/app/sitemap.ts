import type { MetadataRoute } from "next";
import { getDb, type CampaignRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/causes",
    "/animal-welfare",
    "/impact",
    "/campaigns",
    "/donate",
    "/volunteer",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/donation-refund-policy",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/donate" ? 0.9 : 0.8,
  }));

  try {
    const db = getDb();
    const campaigns = db
      .prepare("SELECT slug, updated_at FROM campaigns WHERE status != 'draft'")
      .all() as unknown as Array<Pick<CampaignRecord, "slug" | "updated_at">>;

    for (const c of campaigns) {
      entries.push({
        url: `${baseUrl}/campaigns/${c.slug}`,
        lastModified: new Date(c.updated_at || Date.now()),
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  } catch {
    // Fallback gracefully if DB isn't initialized during static build
  }

  return entries;
}
