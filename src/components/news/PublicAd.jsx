"use client";
import { useEffect, useRef, useState } from "react";
import { safeUrl } from "@/lib/news-format";

export default function PublicAd({ slot = "BANNER_TOP" }) {
  const [ad, setAd] = useState(null);
  const anchor = useRef(null);
  const impressed = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/news/ads?slot=${encodeURIComponent(slot)}`, {
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.results || [];
        setAd(list[0] || null);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [slot]);

  useEffect(() => {
    if (!ad || !anchor.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && impressed.current !== ad.id) {
          impressed.current = ad.id;
          fetch(`/api/news/ads/${ad.id}/impression`, { method: "POST" }).catch(() => {});
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(anchor.current);
    return () => observer.disconnect();
  }, [ad]);

  if (!ad || !safeUrl(ad.image_url) || !safeUrl(ad.target_url)) return null;

  const isBanner = slot === "BANNER_TOP";

  return (
    <aside
      aria-label="Advertisement"
      className={`public-ad ${
        isBanner
          ? "w-full border-b border-[#e2e6e2] dark:border-[#24303e] bg-[#f8faf8]/70 dark:bg-[#121a23] py-3"
          : "my-4 border border-[#e2e6e2] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-3"
      }`}
    >
      <div className={isBanner ? "site-container flex flex-col items-center" : "flex flex-col items-center"}>
        <span className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A756B] dark:text-gray-400">
          Advertisement
        </span>
        <a
          ref={anchor}
          href={safeUrl(ad.target_url)}
          target="_blank"
          rel="noopener sponsored"
          aria-label={`${ad.title || "Advertisement"} — Sponsored`}
          onClick={() => {
            fetch(`/api/news/ads/${ad.id}/click`, {
              method: "POST",
              keepalive: true,
            }).catch(() => {});
          }}
          className="block overflow-hidden"
        >
          <img
            src={safeUrl(ad.image_url)}
            alt={ad.title || "Advertisement"}
            loading="lazy"
            className={
              isBanner
                ? "max-h-[110px] w-auto max-w-full object-contain"
                : "w-full h-auto max-w-[320px] object-contain"
            }
          />
        </a>
      </div>
    </aside>
  );
}
