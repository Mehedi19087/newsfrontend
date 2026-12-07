"use client";

import Link from "@/lib/router";
import { useState, useMemo } from "react";
import { Film, Play } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import VideoPlayer from "@/components/news/VideoPlayer";
import NewsState from "@/components/news/NewsState";
import { useNews } from "@/components/news/NewsProvider";
import { categoryDisplayName } from "@/lib/brand";

export default function TubePage() {
  const { articles, error } = useNews();
  const videos = useMemo(() => articles.filter((a) => a.videoUrl), [articles]);
  const [selectedId, setSelectedId] = useState("");
  const [catFilter, setCatFilter] = useState("");

  const videoCategories = useMemo(() => {
    const map = new Map();
    for (const v of videos) {
      if (v.category && !map.has(v.category)) {
        map.set(v.category, categoryDisplayName(v.category, v.categoryLabel));
      }
    }
    return [...map.entries()];
  }, [videos]);

  const filtered = useMemo(
    () => (catFilter ? videos.filter((v) => v.category === catFilter) : videos),
    [videos, catFilter]
  );

  const active = filtered.find((v) => v.id === selectedId) || filtered[0];

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#0F172A] text-white py-8">
        <div className="site-container">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-white/15">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#34D399]">
                <Film className="h-4 w-4 text-[#DC2626]" />
                পদ্মা মাল্টিমিডিয়া
              </span>
              <h1 className="mt-1 font-display-bn text-3xl font-black text-white">
                পদ্মা মাল্টিমিডিয়া · ভিডিও
              </h1>
            </div>

            {videoCategories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCatFilter("")}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                    !catFilter ? "bg-[#DC2626] text-white" : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  সব ভিডিও
                </button>
                {videoCategories.map(([slug, label]) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => setCatFilter(slug)}
                    className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                      catFilter === slug ? "bg-[#167A37] text-white" : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error ? (
            <NewsState error />
          ) : !active ? (
            <div className="rounded-xl border border-white/15 bg-white/5 p-10 text-center">
              <p className="text-base font-bold text-white">
                এই মুহূর্তে কোনো ভিডিও সংবাদ প্রকাশিত হয়নি।
              </p>
              <Link
                href="/"
                className="mt-4 inline-block rounded-lg bg-[#167A37] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#0F5C28]"
              >
                প্রচ্ছদে ফিরে যান
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-4">
                <VideoPlayer url={active.videoUrl} title={active.title} poster={active.image} />
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-[#34D399]">
                      {categoryDisplayName(active.category, active.categoryLabel)}
                    </span>
                    <h2 className="mt-1 font-display-bn text-2xl font-extrabold text-white">
                      {active.title}
                    </h2>
                  </div>
                  <Link
                    href={`/news/${encodeURIComponent(active.id)}`}
                    className="rounded-lg bg-[#167A37] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0F5C28]"
                  >
                    পূর্ণ প্রতিবেদন পড়ুন →
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left flex items-start gap-3 rounded-xl p-2.5 border transition-colors ${
                      item.id === active.id
                        ? "border-[#DC2626] bg-white/12"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="relative w-28 shrink-0 aspect-[1200/650] rounded overflow-hidden bg-black">
                      {item.image && (
                        <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                      )}
                      <span className="absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#DC2626] text-white">
                        <Play className="h-2.5 w-2.5 fill-current" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#34D399]">
                        {categoryDisplayName(item.category, item.categoryLabel)}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white line-clamp-2">{item.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
