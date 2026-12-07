"use client";

import Link from "@/lib/router";
import { useState, useMemo } from "react";
import { Clock, Flame, ArrowRight } from "lucide-react";
import PublicAd from "./PublicAd";
import {
  categoryDisplayName,
  formatRelativeBanglaTime,
  toBanglaDigits,
} from "@/lib/brand";

export default function NewsSidebar({ articles = [] }) {
  const [tab, setTab] = useState("popular"); // Default highlights BBC News Bangla পাঠকপ্রিয় খবর!

  const latest = useMemo(() => articles.slice(0, 7), [articles]);
  const popular = useMemo(() => {
    const scored = [...articles].sort((a, b) => (b.views || 0) - (a.views || 0));
    const hasRealViews = scored.some((a) => (a.views || 0) > 0);
    return (hasRealViews ? scored : articles).slice(0, 6);
  }, [articles]);

  return (
    <aside className="space-y-5">
      {/* Banglanews24 + BBC News Bangla Signature Tabbed Rail */}
      <div className="rounded-xl border border-[#e2e0d8] dark:border-[#24303e] bg-white dark:bg-[#121a23] overflow-hidden shadow-xs">
        <div className="grid grid-cols-2 border-b border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c]">
          <button
            type="button"
            onClick={() => setTab("popular")}
            className={`flex items-center justify-center gap-1.5 py-3 text-sm font-extrabold border-b-[3px] transition-colors ${
              tab === "popular"
                ? "border-b-[#DC2626] bg-white dark:bg-[#121a23] text-[#DC2626]"
                : "border-b-transparent text-[#4b5563] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white"
            }`}
          >
            <Flame className="h-4 w-4" />
            <span>পাঠকপ্রিয় খবর</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("latest")}
            className={`flex items-center justify-center gap-1.5 py-3 text-sm font-extrabold border-b-[3px] transition-colors ${
              tab === "latest"
                ? "border-b-[#167A37] bg-white dark:bg-[#121a23] text-[#167A37] dark:text-[#34D399]"
                : "border-b-transparent text-[#4b5563] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>সর্বশেষ</span>
          </button>
        </div>

        {tab === "popular" ? (
          /* BBC News বাংলা Inspired Bold Crimson Bangla Numerals (১, ২, ৩, ৪, ৫, ৬) */
          <ol className="divide-y divide-[#eceae2] dark:divide-[#24303e]">
            {popular.map((story, idx) => (
              <li key={story.id}>
                <Link
                  href={`/news/${encodeURIComponent(story.id)}`}
                  className="group flex items-start gap-3.5 px-4 py-3.5 hover:bg-[#FFF1F2]/60 dark:hover:bg-[#1a2430] transition-colors"
                >
                  <span className="font-display-bn text-[30px] leading-none font-black text-[#DC2626] shrink-0 w-7 text-center pt-0.5">
                    {toBanglaDigits(idx + 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display-bn text-[15px] font-bold leading-snug text-[#111827] dark:text-gray-100 group-hover:text-[#DC2626] line-clamp-3 transition-colors">
                      {story.title}
                    </h4>
                    <p className="mt-1.5 text-[11.5px] text-[#6b7280] dark:text-gray-400">
                      {categoryDisplayName(story.category, story.categoryLabel)} · {formatRelativeBanglaTime(story.publishedISO) || story.publishedAt}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          /* Banglanews24 Chronological Live Wire */
          <ul className="divide-y divide-[#eceae2] dark:divide-[#24303e]">
            {latest.map((story) => (
              <li key={story.id}>
                <Link
                  href={`/news/${encodeURIComponent(story.id)}`}
                  className="group flex items-start gap-3 px-4 py-3 hover:bg-[#ECFDF5]/60 dark:hover:bg-[#1a2430] transition-colors"
                >
                  {story.image ? (
                    <div className="w-20 shrink-0 aspect-[1200/650] overflow-hidden rounded bg-[#f3f2ec] dark:bg-[#1d2936]">
                      <img
                        src={story.image}
                        alt={story.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#167A37] shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[14px] font-bold leading-snug text-[#111827] dark:text-gray-100 group-hover:text-[#167A37] dark:group-hover:text-[#34D399] line-clamp-2 transition-colors">
                      {story.title}
                    </h4>
                    <p className="mt-1 text-[11px] text-[#6b7280] dark:text-gray-400">
                      {formatRelativeBanglaTime(story.publishedISO) || story.publishedAt}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="border-t border-[#eceae2] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] px-4 py-2.5 text-center">
          <Link
            href="/archive"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#167A37] dark:text-[#34D399] hover:text-[#DC2626] transition-colors"
          >
            <span>সকল সর্বশেষ সংবাদ দেখুন</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Live Backend Slot Ad */}
      <PublicAd slot="SIDEBAR" />
    </aside>
  );
}
