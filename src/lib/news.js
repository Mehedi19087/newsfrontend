import { cache } from "react";
import { normalizeArticle, decodeSegment } from "./news-format.js";
import { categoryOrder } from "./navigation.js";

export const API_BASE = (
  process.env.NEWS_API_BASE_URL ||
  "https://api.padmanews24.com"
).replace(/\/+$/, "");

export function unwrapRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  if (payload && Array.isArray(payload.results)) return payload.results;
  return [];
}

export async function newsRequest(path, options = {}) {
  const cleanPath = String(path || "").replace(/^\/+/, "");
  const response = await fetch(`${API_BASE}/api/news/${cleanPath}`, {
    ...options,
    headers: { ...options.headers },
    cache: "no-store",
    signal: options.signal || AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    const error = new Error(`News request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

async function list(path) {
  let data = await newsRequest(path);
  const rows = [...unwrapRows(data)];
  const visited = new Set();
  while (data?.next && !visited.has(data.next)) {
    visited.add(data.next);
    const next = new URL(data.next, API_BASE);
    if (next.origin !== new URL(API_BASE).origin || !next.pathname.startsWith("/api/news/")) break;
    data = await newsRequest(next.pathname.slice("/api/news/".length) + next.search);
    rows.push(...unwrapRows(data));
  }
  return rows;
}

export const getNewsDataset = cache(async () => {
  const results = await Promise.allSettled([list("categories/"), list("articles/")]);
  const categories =
    results[0].status === "fulfilled"
      ? results[0].value.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          serial: c.serial ?? null,
          subcategories: [],
        }))
      : [];
  categories.sort((a, b) => {
    const sa = typeof a.serial === "number" ? a.serial : null;
    const sb = typeof b.serial === "number" ? b.serial : null;
    if (sa !== null && sb !== null && sa !== sb) return sa - sb;
    if (sa !== null && sb === null) return -1;
    if (sa === null && sb !== null) return 1;
    return (
      (categoryOrder.indexOf(a.slug) < 0 ? 99 : categoryOrder.indexOf(a.slug)) -
      (categoryOrder.indexOf(b.slug) < 0 ? 99 : categoryOrder.indexOf(b.slug))
    );
  });
  const articles =
    results[1].status === "fulfilled"
      ? results[1].value
          .filter((a) => !a.status || a.status === "PUBLISHED")
          .map(normalizeArticle)
          .sort((a, b) => new Date(b.publishedISO) - new Date(a.publishedISO))
      : [];
  return {
    categories,
    articles,
    dateLabel: new Date().toLocaleDateString("bn-BD", {
      timeZone: "Asia/Dhaka",
      dateStyle: "full",
    }),
    error: results.some((r) => r.status === "rejected"),
  };
});

export const getArticle = cache(async (slug) => {
  try {
    const payload = await newsRequest(
      `articles/${encodeURIComponent(decodeSegment(slug))}/`
    );
    const raw =
      payload &&
      typeof payload === "object" &&
      payload.data &&
      typeof payload.data === "object" &&
      !Array.isArray(payload.data)
        ? payload.data
        : payload;
    return {
      article: normalizeArticle(raw),
      error: false,
    };
  } catch (error) {
    return {
      article: null,
      error: error.status !== 404,
      notFound: error.status === 404,
    };
  }
});

export const getCategoryArticles = cache(async (slug, district = "") => {
  const query = new URLSearchParams({
    category: slug,
    ...(district ? { district } : {}),
  });
  try {
    const rows = await list(`articles/?${query}`);
    return {
      articles: rows
        .filter((a) => !a.status || a.status === "PUBLISHED")
        .map(normalizeArticle),
      error: false,
    };
  } catch {
    return { articles: [], error: true };
  }
});

export const getEditorialBoard = cache(async () => {
  try {
    return await list("editorial-board/");
  } catch {
    return [];
  }
});

export const getDistrictsList = cache(async () => {
  try {
    return await list("districts/");
  } catch {
    return [];
  }
});
