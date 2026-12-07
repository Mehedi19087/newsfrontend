import { decodeSegment, inferReferrerType } from "@/lib/news-format";
import { newsRequest } from "@/lib/news";

const ALLOWED_SINGLE = new Set([
  "categories",
  "districts",
  "editorial-board",
  "articles",
  "ads",
]);
const ALLOWED_DETAIL = new Set([
  "categories",
  "editorial-board",
  "articles",
  "ads",
]);

async function proxy(request, { params }) {
  const path = (await params).path.map(decodeSegment);
  const read =
    request.method === "GET" &&
    ((path.length === 1 && ALLOWED_SINGLE.has(path[0])) ||
      (path.length === 2 && ALLOWED_DETAIL.has(path[0])));
  const track =
    request.method === "POST" &&
    path.length === 3 &&
    ((path[0] === "articles" && path[2] === "view") ||
      (path[0] === "ads" &&
        /^\d+$/.test(path[1]) &&
        ["impression", "click"].includes(path[2])));

  if (!read && !track) {
    return Response.json({ detail: "Not found" }, { status: 404 });
  }
  if (
    track &&
    request.headers.get("origin") &&
    request.headers.get("origin") !== new URL(request.url).origin
  ) {
    return Response.json({ detail: "Invalid origin" }, { status: 403 });
  }

  try {
    const suffix = new URL(request.url).search;
    let options = {};
    if (track) {
      if (path[2] === "view") {
        const body = await request.json().catch(() => ({}));
        const referrerUrl = String(body.referrer_url || "");
        const referrer =
          body.referrer || inferReferrerType(referrerUrl);
        options = {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            referrer,
            ...(referrerUrl ? { referrer_url: referrerUrl } : {}),
          }),
        };
      } else {
        options = {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        };
      }
    }
    const data = await newsRequest(
      path.map(encodeURIComponent).join("/") + "/" + suffix,
      options
    );
    return Response.json(data);
  } catch (error) {
    return Response.json(
      { detail: "News service is temporarily unavailable." },
      { status: error.status || 502 }
    );
  }
}

export const GET = proxy;
export const POST = proxy;
