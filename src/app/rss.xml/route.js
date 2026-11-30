import { getNewsDataset } from "@/lib/news";
import { BRAND, SITE_URL, categoryDisplayName } from "@/lib/brand";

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
  const latest = articles.slice(0, 40);

  const items = latest
    .map((a) => {
      const link = `${SITE_URL}/news/${encodeURIComponent(a.id)}`;
      const pubDate = a.publishedISO ? new Date(a.publishedISO).toUTCString() : new Date().toUTCString();
      const desc = a.subtitle || a.title;
      const media = a.image
        ? `\n      <media:content url="${escapeXml(a.image)}" medium="image" width="1200" height="650" />`
        : "";
      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <category>${escapeXml(categoryDisplayName(a.category, a.categoryLabel) || "সংবাদ")}</category>
      <description>${escapeXml(desc)}</description>${media}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(`${BRAND.banglaName} — ${BRAND.name}`)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(BRAND.description)}</description>
    <language>bn-bd</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
