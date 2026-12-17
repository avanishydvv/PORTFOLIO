import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getPublicPortfolioBundle } from "@/lib/services/portfolioReader";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const bundle = await getPublicPortfolioBundle();
  const now = new Date();

  const projectRoutes: MetadataRoute.Sitemap = bundle.projects.map(
    (project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    })
  );

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectRoutes,
  ];
}
