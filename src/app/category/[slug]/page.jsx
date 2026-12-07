import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Link, { useParams, useSearchParams } from "@/lib/router";
import { ChevronRight } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import PublicAd from "@/components/news/PublicAd";
import EditorialStory from "@/components/news/EditorialStory";
import NewsSidebar from "@/components/news/NewsSidebar";
import NewsState from "@/components/news/NewsState";
import RegionFilterBar from "@/components/news/RegionFilterBar";
import JsonLd from "@/components/seo/JsonLd";
import NotFound from "@/app/not-found";
import { useNews } from "@/components/news/NewsProvider";
import { getCategoryArticles } from "@/lib/news";
import { decodeSegment } from "@/lib/news-format";
import { categoryHref } from "@/lib/navigation";
import {
  districtBySlug,
  districtsByDivision,
  divisionById,
} from "@/lib/districts";
import { BRAND, SITE_URL, getPillar, toBanglaDigits } from "@/lib/brand";

const LEGACY_REDIRECTS = {
  national: "bangladesh",
  sport: "sports",
  glitz: "culture",
  samagrabangladesh: "jela-songbad",
};

const SPECIAL_SLUGS = ["latest", "photostory", "tube", "newstoday", "archive"];

export default function CategoryPage() {
  const params = useParams();
  const sp = useSearchParams();
  const rawSlug = decodeSegment(params.slug || "");
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const division = decodeSegment(sp.get("division") || "");
  const district = decodeSegment(sp.get("district") || "");
  const upazila = decodeSegment(sp.get("upazila") || "");

  const dataset = useNews();
  const isRegional = rawSlug === "jela-songbad" || Boolean(district) || Boolean(division);
  const [regionalState, setRegionalState] = useState({ articles: [], error: false, loading: isRegional });

  useEffect(() => {
    if (!isRegional || !rawSlug) return;
    let active = true;
    setRegionalState((prev) => ({ ...prev, loading: true }));
    getCategoryArticles(rawSlug, district).then((res) => {
      if (active) setRegionalState({ articles: res.articles, error: res.error, loading: false });
    });
    return () => {
      active = false;
    };
  }, [isRegional, rawSlug, district]);

  if (SPECIAL_SLUGS.includes(rawSlug)) {
    return <Navigate to={categoryHref(rawSlug)} replace />;
  }

  const backendCategory = dataset.categories.find((c) => c.slug === rawSlug);

  if (dataset.loading && !backendCategory) {
    return (
      <>
        <Header />
        <main className="flex-1 site-container py-12 text-center text-sm text-neutral-500">
          সংবাদ লোড হচ্ছে…
        </main>
        <Footer />
      </>
    );
  }

  if (!backendCategory) {
    const mapped = LEGACY_REDIRECTS[rawSlug.toLowerCase()];
    if (mapped && dataset.categories.some((c) => c.slug === mapped)) {
      return <Navigate to={`/category/${encodeURIComponent(mapped)}`} replace />;
    }
    return <NotFound />;
  }

  const sectionName = backendCategory.name;
  const activeDivision = division ? divisionById(division) : null;
  const activeDistrict = district ? districtBySlug(district) : null;

  let list = [];
  let loadError = dataset.error;
  let regionNote = "";

  if (isRegional) {
    let regionalList = regionalState.articles;
    loadError = regionalState.error;

    if (upazila && regionalList.length > 0) {
      const upazilaKey = upazila.replace(/\s*সদর\s*$/u, "").trim();
      const upazilaMatches = regionalList.filter((a) => {
        const hay = `${a.title || ""} ${a.subtitle || ""}`;
        return hay.includes(upazila) || (upazilaKey && hay.includes(upazilaKey));
      });
      if (upazilaMatches.length > 0) {
        regionalList = upazilaMatches;
      } else {
        regionNote = `${upazila} উপজেলার নির্দিষ্ট প্রতিবেদন এখনো যুক্ত হয়নি — নিচে ${
          activeDistrict?.name || "সংশ্লিষ্ট জেলার"
        } সাম্প্রতিক সংবাদ দেখানো হচ্ছে।`;
      }
    } else if (!district && division && regionalList.length > 0) {
      const divDistricts = districtsByDivision(division);
      const slugSet = new Set(divDistricts.map((d) => d.slug));
      const names = divDistricts.map((d) => d.name);
      const divMatches = regionalList.filter((a) => {
        if ((a.districts || []).some((d) => slugSet.has(d.slug))) return true;
        const hay = `${a.title || ""} ${a.subtitle || ""}`;
        return names.some((n) => hay.includes(n));
      });
      if (divMatches.length > 0) {
        regionalList = divMatches;
      } else if (activeDivision) {
        regionNote = `${activeDivision.name} বিভাগের নির্দিষ্ট ট্যাগকৃত সংবাদ এখনো সীমিত — নিচে সাম্প্রতিক সংবাদ দেখানো হচ্ছে।`;
      }
    }

    list = regionalList;
  } else {
    list = dataset.articles.filter((a) => a.category === rawSlug);
  }

  const perPage = 12;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const slice = list.slice((currentPage - 1) * perPage, currentPage * perPage);
  const pillar = getPillar(rawSlug);
  const canonical = `${SITE_URL}/category/${encodeURIComponent(rawSlug)}`;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${sectionName} — ${BRAND.banglaName}`,
    url: canonical,
    inLanguage: "bn-BD",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: slice.length,
      itemListElement: slice.map((a, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}/news/${encodeURIComponent(a.id)}`,
        name: a.title,
      })),
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "প্রচ্ছদ", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: sectionName, item: canonical },
    ],
  };

  const pageHref = (p) => {
    const q = new URLSearchParams();
    if (division) q.set("division", division);
    if (district) q.set("district", district);
    if (upazila) q.set("upazila", upazila);
    if (p > 1) q.set("page", String(p));
    const qs = q.toString();
    return `/category/${encodeURIComponent(rawSlug)}${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <JsonLd data={collectionSchema} />
      <JsonLd data={breadcrumbSchema} />
      <Header />
      <PublicAd slot="BANNER_TOP" />

      <main className="flex-1 site-container py-6 sm:py-8">
        <div
          className="border-t-4 border-b border-b-[#e2e6e2] dark:border-b-[#24303e] pt-3 pb-4 mb-6"
          style={{ borderTopColor: pillar.accent }}
        >
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[#6b7280] dark:text-gray-400 mb-2">
            <Link href="/" className="hover:text-[#167A37]">
              প্রচ্ছদ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/category/${encodeURIComponent(rawSlug)}`}
              className="font-bold text-[#111827] dark:text-white hover:text-[#167A37]"
            >
              {sectionName}
            </Link>
            {activeDivision && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-bold text-[#167A37] dark:text-[#4ade80]">
                  {activeDivision.name} বিভাগ
                </span>
              </>
            )}
            {activeDistrict && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-bold text-[#167A37] dark:text-[#4ade80]">
                  {activeDistrict.name}
                </span>
              </>
            )}
            {upazila && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-bold text-[#DC2626]">{upazila}</span>
              </>
            )}
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <h1 className="font-display-bn text-3xl sm:text-4xl font-black text-[#111827] dark:text-white">
              {sectionName}
              {activeDistrict
                ? ` · ${activeDistrict.name}`
                : activeDivision
                ? ` · ${activeDivision.name} বিভাগ`
                : ""}
              {upazila ? ` · ${upazila}` : ""}
            </h1>
            <span className="text-xs font-bold text-[#6b7280] dark:text-gray-400">
              মোট সংবাদ: {toBanglaDigits(list.length)}টি
            </span>
          </div>
        </div>

        {rawSlug === "jela-songbad" && (
          <RegionFilterBar
            initialDivision={division}
            initialDistrict={district}
            initialUpazila={upazila}
          />
        )}

        {regionNote && (
          <div className="mb-5 rounded border border-[#167A37]/30 bg-[#f0fdf4] dark:bg-[#167A37]/20 px-4 py-2.5 text-xs font-semibold text-[#167A37] dark:text-[#bbf7d0]">
            {regionNote}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            {loadError ? (
              <NewsState error />
            ) : slice.length === 0 ? (
              <NewsState emptyText="এই বিভাগে এখনো কোনো সংবাদ প্রকাশিত হয়নি।" />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {slice.map((story, idx) => (
                    <EditorialStory
                      key={story.id}
                      story={story}
                      summary={idx < 2}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="পৃষ্ঠা নেভিগেশন"
                    className="mt-8 flex items-center justify-center gap-2"
                  >
                    {currentPage > 1 && (
                      <Link
                        href={pageHref(currentPage - 1)}
                        className="rounded border border-[#e2e6e2] dark:border-[#24303e] bg-white dark:bg-[#121a23] px-4 py-2 text-xs font-bold hover:border-[#167A37]"
                      >
                        ← পূর্ববর্তী
                      </Link>
                    )}
                    <span className="px-3 py-2 text-xs font-extrabold text-[#4b5563] dark:text-gray-300">
                      পৃষ্ঠা {toBanglaDigits(currentPage)} / {toBanglaDigits(totalPages)}
                    </span>
                    {currentPage < totalPages && (
                      <Link
                        href={pageHref(currentPage + 1)}
                        className="rounded bg-[#167A37] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F5C28]"
                      >
                        পরবর্তী →
                      </Link>
                    )}
                  </nav>
                )}
              </>
            )}
          </div>

          <div className="lg:col-span-4">
            <NewsSidebar articles={dataset.articles} />
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
