"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Menu,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Sun,
  Moon,
  Rss,
} from "lucide-react";
import { useNews } from "@/components/news/NewsProvider";
import { useTheme } from "@/components/ThemeProvider";
import PublicAd from "@/components/news/PublicAd";
import {
  FacebookIcon,
  TwitterIcon,
  YouTubeIcon,
} from "@/components/common/SocialIcons";
import {
  BRAND,
  SITE_URL,
  categoryDisplayName,
  formatPadmaUtilityDate,
} from "@/lib/brand";
import { buildMenuRows } from "@/lib/sections";
import { DIVISIONS, districtsByDivision } from "@/lib/districts";

export default function Header({ showTicker = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const { categories = [], articles = [], dateLabel } = useNews();
  const { theme, toggleTheme } = useTheme();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [divisionOpen, setDivisionOpen] = useState(false);
  const [activeDivision, setActiveDivision] = useState(DIVISIONS[0].id);
  const [query, setQuery] = useState("");
  const [tickerIdx, setTickerIdx] = useState(0);
  const divisionRef = useRef(null);

  const { primary, secondary, all } = buildMenuRows(categories);

  const tickerStories = (() => {
    const breaking = articles.filter((a) => a.isLive);
    const base = breaking.length > 0 ? breaking : articles;
    return base.slice(0, 10);
  })();

  const formattedDate = formatPadmaUtilityDate() || dateLabel;

  useEffect(() => {
    if (!showTicker || tickerStories.length <= 1) return;
    const timer = window.setInterval(() => {
      setTickerIdx((i) => (i + 1) % tickerStories.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [showTicker, tickerStories.length]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (divisionRef.current && !divisionRef.current.contains(e.target)) {
        setDivisionOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return articles
      .filter((a) => {
        const cat = categoryDisplayName(a.category, a.categoryLabel).toLowerCase();
        return (
          (a.title || "").toLowerCase().includes(q) ||
          (a.subtitle || "").toLowerCase().includes(q) ||
          cat.includes(q)
        );
      })
      .slice(0, 6);
  })();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const currentTicker =
    tickerStories[tickerIdx % Math.max(1, tickerStories.length)];

  const divisionDistricts = districtsByDivision(activeDivision);

  return (
    <header className="w-full bg-white dark:bg-[#0b1117]">
      {/* Thin Decorative Skyline Strip matching classic Padma Header */}
      <div className="bg-[#f3f5f3] dark:bg-[#121a23] border-b border-[#e2e6e2] dark:border-[#24303e] overflow-hidden">
        <div className="site-container flex items-center justify-between h-6 text-[10px] text-[#4b5563] dark:text-gray-400">
          <div className="flex items-center gap-2 font-semibold">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            <span>{BRAND.domainLabel} · সরাসরি অনলাইন সংস্করণ</span>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <Link
              href="/newstoday"
              className="hover:text-[#167A37] font-semibold transition-colors"
            >
              আজকের সংবাদ
            </Link>
            <Link
              href="/archive-calendar"
              className="hover:text-[#167A37] font-semibold transition-colors"
            >
              আর্কাইভ
            </Link>
            <Link
              href="/rss.xml"
              className="inline-flex items-center gap-1 hover:text-[#167A37] font-semibold transition-colors"
            >
              <Rss className="h-2.5 w-2.5" /> RSS
            </Link>
          </div>
        </div>
      </div>

      {/* Top Forest Green Utility Strip */}
      <div className="bg-[#167A37] text-white">
        <div className="site-container flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs">
          <div className="flex items-center gap-2 sm:gap-3 font-medium">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#bbf7d0]" />
              <span>ঢাকা</span>
            </span>
            <span className="opacity-50">|</span>
            <span>{formattedDate}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 rounded bg-white/15 hover:bg-white/25 px-2.5 py-0.5 text-[11px] font-bold transition-colors"
            >
              <ShieldCheck className="h-3 w-3" />
              <span>এডিটরিয়াল ডেস্ক</span>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="থিম পরিবর্তন করুন"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition-colors"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
            <span className="hidden md:inline text-[11px] text-white/90 ml-1">
              শেয়ার করুন:
            </span>
            <div className="hidden sm:flex items-center gap-1.5">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  SITE_URL
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook-এ শেয়ার"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#167A37] hover:bg-[#DC2626] hover:text-white transition-colors"
              >
                <FacebookIcon className="h-3 w-3" />
              </a>
              <Link
                href="/tube"
                aria-label="ভিডিও"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#DC2626] hover:bg-[#DC2626] hover:text-white transition-colors"
              >
                <YouTubeIcon className="h-3.5 w-3.5" />
              </Link>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(BRAND.banglaName)}&url=${encodeURIComponent(SITE_URL)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X-এ শেয়ার"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#167A37] hover:bg-[#111827] hover:text-white transition-colors"
              >
                <TwitterIcon className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Masthead Logo + Leaderboard Ad Slot */}
      <div className="site-container py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center justify-between w-full md:w-auto">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="সব সংবাদের বিভাগ খুলুন"
            className="md:hidden inline-flex items-center gap-1.5 rounded border border-[#d1d5db] dark:border-[#374151] px-2.5 py-1.5 text-xs font-bold text-[#111827] dark:text-white"
          >
            <Menu className="h-4 w-4 text-[#167A37]" />
            <span>বিভাগ</span>
          </button>

          <Link
            href="/"
            className="inline-flex flex-col items-center md:items-start group"
          >
            <img
              src={BRAND.logoPath}
              alt={`${BRAND.name} (${BRAND.banglaName})`}
              className="h-11 sm:h-14 w-auto object-contain rounded dark:bg-white dark:px-2 dark:py-1"
            />
            <span className="mt-0.5 text-[11px] font-bold tracking-wide text-[#4b5563] dark:text-gray-400">
              {BRAND.domainLabel} · {BRAND.tagline}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="খুঁজুন"
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded border border-[#d1d5db] dark:border-[#374151] text-[#111827] dark:text-white"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        <div className="w-full md:max-w-[728px]">
          <PublicAd slot="BANNER_TOP" />
        </div>
      </div>

      {/* Sticky Signature Dual-Row Navigation Bar */}
      <div className="sticky top-0 z-40 shadow-xs bg-white dark:bg-[#121a23]">
        {/* Primary Row */}
        <nav
          aria-label="মূল বিভাগসমূহ"
          className="border-t-2 border-t-[#167A37] border-b border-b-[#e2e6e2] dark:border-b-[#24303e] bg-white dark:bg-[#121a23]"
        >
          <div className="site-container flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar py-1">
              <Link
                href="/"
                className={`shrink-0 px-3.5 py-1.5 text-[14px] font-extrabold rounded-xs transition-colors ${
                  pathname === "/"
                    ? "bg-[#167A37] text-white"
                    : "text-[#111827] dark:text-gray-100 hover:bg-[#167A37]/10 hover:text-[#167A37]"
                }`}
              >
                প্রচ্ছদ
              </Link>

              {primary.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                const isDistrictMenu =
                  item.slug === "bangladesh" || item.slug === "jela-songbad";

                if (isDistrictMenu && item.slug === "jela-songbad") {
                  return (
                    <div
                      key={item.slug}
                      ref={divisionRef}
                      className="relative shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() => setDivisionOpen((o) => !o)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-[14px] font-bold rounded-xs transition-colors ${
                          isActive || divisionOpen
                            ? "bg-[#167A37] text-white"
                            : "text-[#111827] dark:text-gray-100 hover:bg-[#167A37]/10 hover:text-[#167A37]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>

                      {divisionOpen && (
                        <div className="fixed sm:absolute left-4 right-4 sm:left-0 sm:right-auto top-32 sm:top-full mt-1 w-auto sm:w-[440px] rounded-lg border border-[#d1d5db] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-4 shadow-xl z-50">
                          <div className="flex items-center justify-between border-b border-[#e5e7eb] dark:border-[#24303e] pb-2 mb-3">
                            <span className="text-xs font-extrabold text-[#167A37]">
                              বিভাগ ও ৬৪ জেলার সংবাদ
                            </span>
                            <Link
                              href="/category/jela-songbad"
                              onClick={() => setDivisionOpen(false)}
                              className="text-xs font-bold text-[#DC2626] hover:underline"
                            >
                              সব জেলা দেখুন →
                            </Link>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {DIVISIONS.map((div) => (
                              <button
                                key={div.id}
                                type="button"
                                onClick={() => setActiveDivision(div.id)}
                                className={`rounded px-2.5 py-1 text-xs font-bold transition-colors ${
                                  activeDivision === div.id
                                    ? "bg-[#167A37] text-white"
                                    : "bg-[#f3f5f3] dark:bg-[#17212c] text-[#374151] dark:text-gray-200 hover:bg-[#167A37]/15"
                                }`}
                              >
                                {div.name}
                              </button>
                            ))}
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 max-h-44 overflow-y-auto">
                            {divisionDistricts.map((dist) => (
                              <Link
                                key={dist.slug}
                                href={`/category/jela-songbad?division=${encodeURIComponent(
                                  activeDivision
                                )}&district=${encodeURIComponent(dist.slug)}`}
                                onClick={() => setDivisionOpen(false)}
                                className="rounded border border-[#e5e7eb] dark:border-[#24303e] px-2 py-1 text-xs font-semibold text-[#111827] dark:text-gray-100 hover:border-[#167A37] hover:text-[#167A37] transition-colors truncate"
                              >
                                {dist.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.slug}
                    href={item.href}
                    className={`shrink-0 px-3 py-1.5 text-[14px] font-bold rounded-xs transition-colors ${
                      isActive
                        ? "bg-[#167A37] text-white"
                        : "text-[#111827] dark:text-gray-100 hover:bg-[#167A37]/10 hover:text-[#167A37]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((o) => !o)}
                aria-label="সংবাদ খুঁজুন"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#e2e6e2] dark:border-[#24303e] text-[#374151] dark:text-gray-200 hover:bg-[#167A37] hover:text-white transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="সব সংবাদের বিভাগ খুলুন"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#e2e6e2] dark:border-[#24303e] text-[#374151] dark:text-gray-200 hover:bg-[#167A37] hover:text-white transition-colors"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>
        </nav>

        {/* Secondary Compact Row (Signature Padma Sub-bar) */}
        {secondary.length > 0 && (
          <div className="bg-[#f4f6f4] dark:bg-[#17212c] border-b border-[#e2e6e2] dark:border-[#24303e]">
            <div className="site-container flex items-center gap-3 overflow-x-auto no-scrollbar py-1.5 text-[12.5px]">
              {secondary.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.slug}
                    href={item.href}
                    className={`shrink-0 font-semibold transition-colors ${
                      isActive
                        ? "text-[#DC2626] font-extrabold"
                        : "text-[#374151] dark:text-gray-300 hover:text-[#167A37]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <span className="shrink-0 text-[#cbd5e1] dark:text-gray-600">|</span>
              <Link
                href="/sitemap-page"
                className="shrink-0 font-bold text-[#167A37] hover:underline"
              >
                সব বিভাগ →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Expandable Live Search Bar */}
      {searchOpen && (
        <div className="border-b border-[#e2e6e2] dark:border-[#24303e] bg-[#f8faf8] dark:bg-[#121a23]">
          <div className="site-container py-3">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="সংবাদ, শিরোনাম বা বিষয়ের নাম লিখে খুঁজুন..."
                autoFocus
                className="flex-1 rounded border border-[#cbd5e1] dark:border-[#334155] bg-white dark:bg-[#0b1117] px-3.5 py-2 text-sm text-[#111827] dark:text-white focus:border-[#167A37] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded bg-[#167A37] px-4 py-2 text-sm font-bold text-white hover:bg-[#0F5C28]"
              >
                খুঁজুন
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="বন্ধ করুন"
                className="rounded border border-[#cbd5e1] dark:border-[#334155] p-2 text-[#4b5563] dark:text-gray-300"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {searchResults.map((a) => (
                  <Link
                    key={a.id}
                    href={`/news/${encodeURIComponent(a.id)}`}
                    onClick={() => setSearchOpen(false)}
                    className="rounded border border-[#e2e6e2] dark:border-[#24303e] bg-white dark:bg-[#0b1117] px-3 py-2 text-xs hover:border-[#167A37]"
                  >
                    <span className="font-bold text-[#167A37]">
                      {categoryDisplayName(a.category, a.categoryLabel)}
                    </span>
                    <p className="mt-0.5 font-semibold text-[#111827] dark:text-white line-clamp-1">
                      {a.title}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* শিরোনাম / Breaking News Ticker Strip */}
      {showTicker && currentTicker && (
        <div className="site-container pt-3">
          <div className="flex items-center border border-[#d1dbd1] dark:border-[#24303e] bg-[#f8faf8] dark:bg-[#121a23]">
            <span className="shrink-0 bg-[#167A37] px-3.5 py-2 text-xs font-extrabold text-white">
              শিরোনাম
            </span>
            <Link
              href={`/news/${encodeURIComponent(currentTicker.id)}`}
              className="flex-1 truncate px-3.5 py-1.5 text-sm font-bold text-[#111827] dark:text-gray-100 hover:text-[#DC2626] transition-colors"
            >
              {currentTicker.title}
            </Link>
            <div className="shrink-0 flex items-center border-l border-[#d1dbd1] dark:border-[#24303e]">
              <button
                type="button"
                aria-label="পূর্ববর্তী শিরোনাম"
                onClick={() =>
                  setTickerIdx(
                    (i) => (i - 1 + tickerStories.length) % tickerStories.length
                  )
                }
                className="p-2 text-[#4b5563] dark:text-gray-300 hover:bg-[#167A37] hover:text-white transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="পরবর্তী শিরোনাম"
                onClick={() =>
                  setTickerIdx((i) => (i + 1) % tickerStories.length)
                }
                className="p-2 text-[#4b5563] dark:text-gray-300 hover:bg-[#167A37] hover:text-white transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mega-Menu Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-full bg-white dark:bg-[#121a23] h-full shadow-2xl flex flex-col">
            <div className="bg-[#167A37] px-4 py-3 flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="rounded bg-white px-2 py-1"
              >
                <img
                  src={BRAND.logoPath}
                  alt={BRAND.name}
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="rounded bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-2 content-start">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="col-span-2 rounded border border-[#167A37] bg-[#167A37]/10 px-3 py-2 text-sm font-extrabold text-[#167A37]"
              >
                প্রচ্ছদ
              </Link>
              {all.map((item) => (
                <Link
                  key={item.slug}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="rounded border border-[#e5e7eb] dark:border-[#24303e] px-3 py-2 text-sm font-bold text-[#111827] dark:text-gray-100 hover:border-[#167A37] hover:text-[#167A37] truncate"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/sitemap-page"
                onClick={() => setDrawerOpen(false)}
                className="col-span-2 mt-2 rounded border border-[#e5e7eb] dark:border-[#24303e] px-3 py-2 text-sm font-bold text-center text-[#167A37] hover:bg-[#167A37]/10"
              >
                সম্পূর্ণ সাইট ম্যাপ →
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
