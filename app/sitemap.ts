import type { MetadataRoute } from "next";
import { DEFAULT_ARTICLES } from "@/lib/articles";
import { getArticlesFromDb } from "@/lib/server/repositories";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

function toValidDate(value?: string, fallback: Date = new Date("2026-10-08")): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let articles: typeof DEFAULT_ARTICLES = [];
  try {
    articles = getArticlesFromDb(false);
  } catch {
    articles = [];
  }
  const publishedArticles = (articles.length > 0 ? articles : DEFAULT_ARTICLES).filter(
    (a) => a.status === "published"
  );

  const staticLastMod = new Date("2026-12-19");

  const articleRoutes: MetadataRoute.Sitemap = publishedArticles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: toValidDate(article.updatedAt || article.publishedAt, staticLastMod),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    // 1. Primary Homepage
    {
      url: SITE_URL,
      lastModified: staticLastMod,
      changeFrequency: "daily",
      priority: 1.0,
    },

    // 2. Core Group Entity Pages
    {
      url: `${SITE_URL}/entities`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/entities/express-topexpress`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/entities/logistics-dailyshipping`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/entities/trading-topontech`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/entities/agro-toponagro`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/entities/consultancy-toponsolution`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.85,
    },

    // 3. Corporate Hub Pages
    {
      url: `${SITE_URL}/services`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/articles`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...articleRoutes,
    {
      url: `${SITE_URL}/gallery`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    },

    // 4. Executive & Leadership Information
    {
      url: `${SITE_URL}/about/about-ceo`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/about/message`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/about/journey`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about/values`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about/milestones`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
