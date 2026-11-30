import { SITE_URL } from "@/lib/brand";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/en"],
      },
      {
        userAgent: "Googlebot-News",
        allow: ["/", "/news/", "/category/"],
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/news-sitemap.xml`],
    host: SITE_URL,
  };
}
