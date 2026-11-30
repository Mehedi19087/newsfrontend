import { getNewsDataset } from "@/lib/news";
import { BRAND, SITE_URL } from "@/lib/brand";

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const { articles } = await getNewsDataset();
  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recent = articles.filter((a) => {
    const t = new Date(a.publishedISO || 0).getTime();
    return Number.isFinite(t) && t >= cutoff;
  });
  const list = (recent.length > 0 ? recent : articles.slice(0, 40)).slice(0, 1000);

  const urls = list
    .map((a) => {
      const loc = `${SITE_URL}/news/${encodeURIComponent(a.id)}`;
      const pubDate = a.publishedISO || new Date().toISOString();
      const imageBlock = a.image
        ? `\n    <image:image><image:loc>${escapeXml(a.image)}</image:loc><image:title>${escapeXml(a.title)}</image:title></image:image>`
        : "";
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(BRAND.name)}</news:name>
        <news:language>bn</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(pubDate)}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
    </news:news>${imageBlock}
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
