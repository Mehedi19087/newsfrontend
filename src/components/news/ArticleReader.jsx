"use client";

import { useEffect } from "react";
import { inferReferrerType } from "@/lib/news-format";

export function formatTime(value) {
  if (!Number.isFinite(value) || value < 0) return "00:00";
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(
    Math.floor(value % 60)
  ).padStart(2, "0")}`;
}

/**
 * Tracks browser article views via POST /api/news/articles/{slug}/view.
 */
export default function ArticleReader({ id }) {
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const referrerUrl = document.referrer || "";
    const referrer = inferReferrerType(referrerUrl);
    fetch(`/api/news/articles/${encodeURIComponent(id)}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        referrer,
        ...(referrerUrl ? { referrer_url: referrerUrl } : {}),
      }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [id]);

  return null;
}
