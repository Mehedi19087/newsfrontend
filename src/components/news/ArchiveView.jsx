"use client";

import { useState, useMemo } from "react";
import { Search, Filter, Calendar, RotateCcw } from "lucide-react";
import { useNews } from "@/components/news/NewsProvider";
import EditorialStory from "@/components/news/EditorialStory";
import NewsState from "@/components/news/NewsState";
import { categoryDisplayName, toBanglaDigits } from "@/lib/brand";

export default function ArchiveView({
  initialQuery = "",
  initialDate = "",
  initialCategory = "",
  heading = "সর্বশেষ সংবাদ ও আর্কাইভ",
  subheading = "শিরোনাম, বিভাগ বা তারিখ অনুযায়ী পদ্মা নিউজের সকল প্রকাশিত সংবাদ খুঁজুন।",
}) {
  const { articles, categories, error } = useNews();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [date, setDate] = useState(initialDate);
  const [visible, setVisible] = useState(16);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (category && a.category !== category) return false;
      if (date && a.publicationDate !== date) return false;
      if (q) {
        const displayCat = categoryDisplayName(a.category, a.categoryLabel || "");
        const hay = `${a.title} ${a.subtitle || ""} ${displayCat} ${a.categoryLabel || ""} ${a.author || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, query, category, date]);

  const reset = () => {
    setQuery("");
    setCategory("");
    setDate("");
    setVisible(16);
  };

  return (
    <div className="site-container py-6 sm:py-8">
      <div className="border-t-4 border-t-[#167A37] border-b border-b-[#e2e0d8] dark:border-b-[#24303e] pt-3 pb-4 mb-6">
        <h1 className="font-display-bn text-3xl sm:text-4xl font-black text-[#111827] dark:text-white">
          {heading}
        </h1>
        <p className="mt-1.5 text-sm text-[#4b5563] dark:text-gray-400">{subheading}</p>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-7 rounded-xl border border-[#e2e0d8] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center shadow-xs">
        <div className="md:col-span-5 relative">
          <Search className="h-4 w-4 text-[#167A37] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(16);
            }}
            placeholder="কীওয়ার্ড বা শিরোনাম লিখুন..."
            className="w-full rounded-lg border border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#167A37]"
          />
        </div>

        <div className="md:col-span-3 relative">
          <Filter className="h-4 w-4 text-[#167A37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setVisible(16);
            }}
            aria-label="বিভাগ"
            className="w-full rounded-lg border border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#167A37]"
          >
            <option value="">সকল বিভাগ</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {categoryDisplayName(c.slug, c.name)}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 relative">
          <Calendar className="h-4 w-4 text-[#167A37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setVisible(16);
            }}
            aria-label="তারিখ"
            className="w-full rounded-lg border border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#167A37]"
          />
        </div>

        <div className="md:col-span-1 flex justify-end">
          <button
            type="button"
            onClick={reset}
            title="ফিল্টার রিসেট করুন"
            className="w-full md:w-auto inline-flex items-center justify-center gap-1 rounded-lg border border-[#e2e0d8] dark:border-[#24303e] px-3 py-2 text-xs font-bold hover:border-[#DC2626] hover:text-[#DC2626] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="md:hidden">রিসেট</span>
          </button>
        </div>
      </div>

      <p className="mb-4 text-xs font-bold text-[#4b5563] dark:text-gray-400">
        মোট পাওয়া গেছে: {toBanglaDigits(filtered.length)}টি সংবাদ
      </p>

      {error ? (
        <NewsState error />
      ) : filtered.length === 0 ? (
        <NewsState emptyText="আপনার অনুসন্ধানের সাথে মিলে এমন কোনো সংবাদ পাওয়া যায়নি।" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.slice(0, visible).map((story) => (
              <EditorialStory key={story.id} story={story} />
            ))}
          </div>

          {visible < filtered.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + 16)}
                className="rounded-lg bg-[#167A37] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#0F5C28] transition-colors"
              >
                আরও সংবাদ দেখুন ({toBanglaDigits(filtered.length - visible)}টি বাকি)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
