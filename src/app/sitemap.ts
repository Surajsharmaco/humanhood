import type { MetadataRoute } from "next";
import { getDb, type CampaignRecord } from "@/lib/db";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/donate", changeFrequency: "weekly", priority: 0.95 },
    { path: "/animal-welfare", changeFrequency: "weekly", priority: 0.9 },
    { path: "/causes", changeFrequency: "weekly", priority: 0.9 },
    { path: "/volunteer", changeFrequency: "weekly", priority: 0.9 },
    { path: "/campaigns", changeFrequency: "weekly", priority: 0.85 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
    { path: "/impact", changeFrequency: "weekly", priority: 0.8 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.75 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.75 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
    { path: "/donation-refund-policy", changeFrequency: "yearly", priority: 0.4 },
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.path || "/"}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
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
