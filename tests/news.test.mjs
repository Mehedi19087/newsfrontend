import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeArticle,
  plainParagraphs,
  publicationDate,
  safeVideoUrl,
  decodeSegment,
  inferReferrerType,
} from "../src/lib/news-format.js";
import { getNewsDataset, getArticle, getCategoryArticles, getEditorialBoard } from "../src/lib/news.js";
import { navigationItems, isHomeCategory } from "../src/lib/navigation.js";

const category = { id: 1, name: "অর্থনীতি", slug: "business" };
const article = {
  id: 10,
  slug: "বাংলা-সংবাদ",
  title: "বাংলা সংবাদ",
  content: "<p>প্রথম প্যারা।</p>",
  category,
  author_label: "EDITOR",
  author_label_display: "সম্পাদক",
  author_name: "padmaadmin@gmail.com",
  featured_image: "https://api.padmanews24.com/media/articles/2026/12/bridge.jpg",
  status: "PUBLISHED",
  published_at: "2026-11-09T20:00:00Z",
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

// These checks protect the boundary between api.padmanews24.com and the public pages.
test("publication dates use Bangladesh time at the midnight boundary", () => {
  assert.equal(publicationDate("2026-11-09T20:00:00Z"), "2026-11-10");
  assert.equal(publicationDate("invalid"), "");
});

test("article text removes executable markup and preserves separate paragraphs", () => {
  assert.deepEqual(
    plainParagraphs("<p>প্রথম &amp; দ্বিতীয়</p><script>alert(1)</script><p>শেষ<br>লাইন</p>"),
    ["প্রথম & দ্বিতীয়", "শেষ", "লাইন"]
  );
});

test("normalization maps featured_image, author_label_display, and optional fields cleanly", () => {
  const data = normalizeArticle(article);
  assert.equal(data.image, "https://api.padmanews24.com/media/articles/2026/12/bridge.jpg");
  assert.equal(data.author, "সম্পাদক");
  assert.deepEqual(data.content, ["প্রথম প্যারা।"]);
  assert.equal(data.views, null);
});

test("referrer classification maps Facebook, Google, Direct, and Other sources", () => {
  assert.equal(inferReferrerType("https://l.facebook.com/x"), "FACEBOOK");
  assert.equal(inferReferrerType("https://www.google.com/search?q=padma"), "GOOGLE");
  assert.equal(inferReferrerType("https://www.padmanews24.com/"), "DIRECT");
  assert.equal(inferReferrerType(""), "DIRECT");
  assert.equal(inferReferrerType("https://example.org/ref"), "OTHER");
});

test("video embeds allow supported YouTube URLs and reject executable or unknown hosts", () => {
  assert.equal(safeVideoUrl("https://youtu.be/abc123"), "https://www.youtube-nocookie.com/embed/abc123");
  assert.equal(
    safeVideoUrl("https://www.youtube.com/watch?v=abc123"),
    "https://www.youtube-nocookie.com/embed/abc123"
  );
  assert.equal(safeVideoUrl("javascript:alert(1)"), "");
  assert.equal(safeVideoUrl("https://example.com/embed/a"), "");
});

test("saved menu categories use the right pages without duplicate utility links", () => {
  const categories = [
    { slug: "latest", name: "সর্বশেষ" },
    { slug: "bangladesh", name: "বাংলাদেশ" },
    { slug: "photostory", name: "ছবি" },
    { slug: "tube", name: "ভিডিও" },
    { slug: "newstoday", name: "আজকের সংবাদ" },
    { slug: "archive", name: "আর্কাইভ" },
  ];
  const items = navigationItems(categories);
  assert.deepEqual(
    items.map((i) => i.href),
    ["/archive", "/category/bangladesh", "/photostory", "/tube", "/newstoday", "/archive-calendar"]
  );
  assert.equal(new Set(items.map((i) => i.href)).size, categories.length);
  assert.deepEqual(navigationItems([]), []);
  assert.deepEqual(
    categories.filter((c) => isHomeCategory(c.slug)).map((c) => c.slug),
    ["bangladesh"]
  );
  assert.equal(isHomeCategory("jela-songbad"), false);
});

test("district pages request the backend district grouping instead of losing tagged stories", async (t) => {
  let requested = "";
  t.mock.method(globalThis, "fetch", async (url) => {
    requested = url;
    return json([{ ...article, districts: [{ name: "ঢাকা", slug: "dhaka" }] }]);
  });
  const data = await getCategoryArticles("jela-songbad", "dhaka");
  const url = new URL(requested);
  assert.equal(url.searchParams.get("category"), "jela-songbad");
  assert.equal(url.searchParams.get("district"), "dhaka");
  assert.equal(data.articles[0].category, "business");
  assert.equal(data.error, false);
});

test("Bangla route segments work in decoded and encoded forms", () => {
  assert.equal(decodeSegment(encodeURIComponent(article.slug)), article.slug);
  assert.equal(decodeSegment(article.slug), article.slug);
  assert.equal(decodeSegment("100%"), "100%");
});

test("dataset unwraps { data } categories, follows pagination without X-Tenant-Slug, and excludes drafts", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    requests.push({ url, options });
    if (url.includes("/categories/")) return json({ data: [category] });
    if (url.includes("/editorial-board/")) return json({ data: [{ id: 1, name: "সম্পাদক", role: "EIC" }] });
    if (url.includes("page=2"))
      return json({
        results: [{ ...article, id: 2, slug: "draft", status: "DRAFT" }],
        next: null,
      });
    return json({
      results: [article],
      next: "https://api.padmanews24.com/api/news/articles/?page=2",
    });
  });
  const data = await getNewsDataset();
  assert.equal(data.error, false);
  assert.equal(data.articles.length, 1);
  assert.equal(data.categories[0].slug, "business");
  assert.equal(requests.length, 3);
  assert.ok(requests.every(({ options }) => !("X-Tenant-Slug" in (options.headers || {}))));

  const board = await getEditorialBoard();
  assert.equal(board.length, 1);
});

test("failed news requests produce an error state with no sample news", async (t) => {
  t.mock.method(globalThis, "fetch", async () => json({ detail: "unavailable" }, 503));
  const data = await getNewsDataset();
  assert.equal(data.error, true);
  assert.deepEqual(data.articles, []);
  assert.deepEqual(data.categories, []);
});

test("detail lookups unwrap { data }, encode a Bangla slug once, and distinguish missing from failed", async (t) => {
  let requested = "";
  t.mock.method(globalThis, "fetch", async (url) => {
    requested = url;
    return json({ data: article });
  });
  const data = await getArticle(encodeURIComponent(article.slug));
  assert.equal(data.article.id, article.slug);
  assert.equal(data.article.title, article.title);
  assert.ok(requested.endsWith(encodeURIComponent(article.slug) + "/"));
  globalThis.fetch = async () => json({}, 404);
  assert.equal((await getArticle("missing")).notFound, true);
  globalThis.fetch = async () => json({}, 503);
  assert.equal((await getArticle("failed")).error, true);
});
