import { categoryHref } from "./navigation.js";

/**
 * Pure API-backed category helpers for PADMA NEWS.
 * Strictly displays only categories and utility routes backed by the 45-API contract.
 */
export const UTILITY_LINKS = [
  { label: "আজকের সংবাদ", href: "/newstoday", slug: "newstoday" },
  { label: "ভিডিও", href: "/tube", slug: "tube" },
  { label: "ছবি গ্যালারি", href: "/photostory", slug: "photostory" },
  { label: "আর্কাইভ", href: "/archive-calendar", slug: "archive" },
];

export function buildMenuRows(apiCategories = []) {
  const seen = new Set();
  const dynamic = [];

  for (const cat of apiCategories) {
    if (!cat?.slug || seen.has(cat.slug)) continue;
    seen.add(cat.slug);
    dynamic.push({
      slug: cat.slug,
      label: cat.name || cat.slug,
      href: categoryHref(cat.slug),
    });
  }

  for (const util of UTILITY_LINKS) {
    if (!seen.has(util.slug)) {
      seen.add(util.slug);
      dynamic.push(util);
    }
  }

  // Row 1: Primary editorial bar (Prochhod + top 10 live API categories)
  const primaryCount = 10;
  const primary = dynamic.slice(0, primaryCount);
  const secondary = dynamic.slice(primaryCount);

  return { primary, secondary, all: dynamic };
}

export function groupArticlesByCategory(articles = []) {
  const map = new Map();
  for (const article of articles) {
    const slug = article?.category;
    if (!slug) continue;
    if (!map.has(slug)) map.set(slug, []);
    map.get(slug).push(article);
  }
  return map;
}

export function takeCategoryStories(byCategory, slug, limit = 6, excludeIds = null) {
  const list = byCategory.get(slug) || [];
  const out = [];
  for (const item of list) {
    if (excludeIds && excludeIds.has(item.id)) continue;
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}
