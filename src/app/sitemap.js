import { getNewsDataset } from "@/lib/news";
import { SITE_URL } from "@/lib/brand";

export default async function sitemap() {
  const { categories, articles } = await getNewsDataset();
  const now = new Date();

  const staticRoutes = [
    "",
    "/archive",
    "/archive-calendar",
    "/newstoday",
    "/photostory",
    "/tube",
    "/sitemap-page",
    "/about",
    "/contact",
    "/advertise",
    "/privacy",
    "/cookies",
    "/terms",
    "/dmca",
    "/ethics",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "always" : "weekly",
    priority: path === "" ? 1.0 : 0.7,
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${SITE_URL}/category/${encodeURIComponent(c.slug)}`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.85,
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${SITE_URL}/news/${encodeURIComponent(a.id)}`,
    lastModified: a.publishedISO ? new Date(a.publishedISO) : now,
    changeFrequency: "daily",
    priority: 0.8,
    ...(a.image ? { images: [a.image] } : {}),
  }));

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
