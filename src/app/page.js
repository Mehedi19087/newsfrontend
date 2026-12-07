import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import PublicAd from "@/components/news/PublicAd";
import EditorialStory from "@/components/news/EditorialStory";
import HeroMultimediaSidebar from "@/components/news/HeroMultimediaSidebar";
import NewsState from "@/components/news/NewsState";
import JsonLd from "@/components/seo/JsonLd";
import { getNewsDataset } from "@/lib/news";
import { BRAND, SITE_URL } from "@/lib/brand";
import { groupArticlesByCategory, takeCategoryStories } from "@/lib/sections";

export const metadata = {
  alternates: {
    canonical: SITE_URL,
    types: {
      "application/rss+xml": [
        { url: `${SITE_URL}/rss.xml`, title: `${BRAND.banglaName} RSS Feed` },
      ],
    },
  },
};

function SectionHeader({ title, href, red = false }) {
  return (
    <div className={`padma-sec-header ${red ? "is-red" : ""}`}>
      <h2 className="padma-sec-badge">{title}</h2>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#167A37] dark:text-[#4ade80] hover:underline pb-1"
        >
          <span>সব দেখুন</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

function SplitOnePlusFive({ title, href, stories = [] }) {
  if (!stories.length) return null;
  const [lead, ...rest] = stories;
  return (
    <section aria-label={title}>
      <SectionHeader title={title} href={href} />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-6">
          <EditorialStory story={lead} variant="card" summary />
        </div>
        <div className="md:col-span-6 divide-y divide-[#e5e7eb] dark:divide-[#24303e]">
          {rest.slice(0, 5).map((story) => (
            <EditorialStory
              key={story.id}
              story={story}
              variant="compactThumb"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CompactPairColumn({ title, href, stories = [] }) {
  if (!stories.length) return null;
  const [lead, ...rest] = stories;
  return (
    <section aria-label={title}>
      <SectionHeader title={title} href={href} />
      <EditorialStory story={lead} variant="card" summary />
      {rest.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[#e5e7eb] dark:border-[#24303e] divide-y divide-[#e5e7eb] dark:divide-[#24303e]">
          {rest.slice(0, 4).map((story) => (
            <EditorialStory
              key={story.id}
              story={story}
              variant="compactThumb"
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default async function HomePage() {
  const { articles, categories, error } = await getNewsDataset();

  const catName = (slug, fallback) =>
    categories.find((c) => c.slug === slug)?.name || fallback;

  const byCategory = groupArticlesByCategory(articles);

  const topHeadlinesSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${BRAND.banglaName} — প্রধান সংবাদ`,
    url: SITE_URL,
    numberOfItems: Math.min(articles.length, 12),
    itemListElement: articles.slice(0, 12).map((a, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/news/${encodeURIComponent(a.id)}`,
      name: a.title,
    })),
  };

  // Hero distribution: Main Lead (#0), Sub-leads (#1..#2), Middle 6 Compact (#3..#8)
  const heroUsed = new Set();
  const lead = articles.find((a) => a.image) || articles[0];
  if (lead) heroUsed.add(lead.id);
  const subLead = articles.find((a) => !heroUsed.has(a.id));
  if (subLead) heroUsed.add(subLead.id);
  const subLead2 = articles.find((a) => !heroUsed.has(a.id));
  if (subLead2) heroUsed.add(subLead2.id);
  const middleSix = articles
    .filter((a) => !heroUsed.has(a.id))
    .slice(0, 6);
  for (const s of middleSix) heroUsed.add(s.id);

  // Special Top Strip (Red Header) — fresh stories not in Hero
  const freshStrip = articles
    .filter((a) => !heroUsed.has(a.id))
    .slice(0, 3);

  // Primary Category Sections from real API categories
  const bangladeshStories = takeCategoryStories(byCategory, "bangladesh", 3);
  const sportsStories = takeCategoryStories(byCategory, "sports", 6);
  const cultureStories = takeCategoryStories(byCategory, "culture", 6);
  const businessStories = takeCategoryStories(byCategory, "business", 5);
  const lifestyleStories = takeCategoryStories(byCategory, "lifestyle", 5);
  const politicsStories = takeCategoryStories(byCategory, "politics", 6);
  const worldStories = takeCategoryStories(byCategory, "world", 5);
  const techStories = takeCategoryStories(byCategory, "tech", 5);

  // Right Sidebar Stacked API Sections
  const districtStories = (() => {
    const direct = takeCategoryStories(byCategory, "jela-songbad", 6);
    if (direct.length > 0) return direct;
    return articles
      .filter((a) => Array.isArray(a.districts) && a.districts.length > 0)
      .slice(0, 6);
  })();
  const opinionStories = takeCategoryStories(byCategory, "opinion", 7);
  const photoSpotlights = (() => {
    const photoCat = takeCategoryStories(byCategory, "photostory", 4);
    if (photoCat.length >= 2) return photoCat;
    return articles.filter((a) => a.image && !heroUsed.has(a.id)).slice(4, 8);
  })();
  const sidebarTech = techStories.slice(0, 5);
  const sidebarPoliticsMore = (byCategory.get("politics") || []).slice(6, 11);
  const sidebarWorldMore = (byCategory.get("world") || []).slice(5, 10);

  // Video / Photo bottom showcase strictly from API articles
  const videoStories = articles.filter((a) => a.videoUrl).slice(0, 3);
  const mediaStrip =
    videoStories.length > 0
      ? videoStories
      : articles.filter((a) => a.image).slice(8, 11);

  // Any extra dynamic backend categories created in Admin panel
  const handledSlugs = new Set([
    "latest",
    "bangladesh",
    "sports",
    "culture",
    "business",
    "lifestyle",
    "politics",
    "world",
    "tech",
    "jela-songbad",
    "opinion",
    "photostory",
    "tube",
    "newstoday",
    "archive",
  ]);
  const extraCategories = categories.filter(
    (c) => !handledSlugs.has(c.slug) && (byCategory.get(c.slug)?.length || 0) > 0
  );

  return (
    <>
      {articles.length > 0 && <JsonLd data={topHeadlinesSchema} />}
      <Header showTicker />

      <main className="flex-1 site-container py-4 sm:py-5">
        <h1 className="sr-only">
          {BRAND.banglaName} ({BRAND.name}) — {BRAND.tagline}
        </h1>

        {error && <NewsState error />}
        {!error && !articles.length && <NewsState />}

        {articles.length > 0 && (
          <>
            {/* BAND 1: CLASSIC 3-COLUMN HERO + VIDEO/AUDIO & TABBED SIDEBAR */}
            <section aria-label="প্রধান সংবাদ" className="pb-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Main Lead + Sub-leads */}
                <div className="lg:col-span-4 space-y-3.5">
                  {lead && <EditorialStory story={lead} variant="lead" summary priority />}
                  {subLead && <EditorialStory story={subLead} variant="sublead" />}
                  {subLead2 && <EditorialStory story={subLead2} variant="sublead" />}
                </div>

                {/* Middle Column: 6 Compact Horizontal Stories */}
                <div className="lg:col-span-4 divide-y divide-[#e5e7eb] dark:divide-[#24303e] lg:border-x lg:border-[#e5e7eb] dark:lg:border-[#24303e] lg:px-4">
                  {middleSix.map((story) => (
                    <EditorialStory
                      key={story.id}
                      story={story}
                      variant="compactThumb"
                    />
                  ))}
                </div>

                {/* Right Column: Video + Audio + 3-Tab Box */}
                <div className="lg:col-span-4">
                  <HeroMultimediaSidebar articles={articles} />
                </div>
              </div>
            </section>

            {/* BAND 2: MAIN BODY (8 COLS) + STACKED TOPIC SIDEBAR (4 COLS) */}
            <PublicAd slot="HOME_IN_FEED" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT / MAIN 8-COLUMN FLOW */}
              <div className="lg:col-span-8 space-y-7">
                {/* Red Header Feature Strip */}
                {freshStrip.length > 0 && (
                  <section aria-label="সর্বশেষ বিশেষ">
                    <SectionHeader
                      title={catName("latest", "সর্বশেষ সংবাদ")}
                      href="/archive"
                      red
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {freshStrip.map((story) => (
                        <EditorialStory key={story.id} story={story} />
                      ))}
                    </div>
                  </section>
                )}

                {/* বাংলাদেশ (3-Col Grid) */}
                {bangladeshStories.length > 0 && (
                  <section aria-label={catName("bangladesh", "বাংলাদেশ")}>
                    <SectionHeader
                      title={catName("bangladesh", "বাংলাদেশ")}
                      href="/category/bangladesh"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {bangladeshStories.map((story) => (
                        <EditorialStory key={story.id} story={story} />
                      ))}
                    </div>
                  </section>
                )}

                {/* খেলা (1+5 Split) */}
                <SplitOnePlusFive
                  title={catName("sports", "খেলা")}
                  href="/category/sports"
                  stories={sportsStories}
                />

                {/* বিনোদন (1+5 Split) */}
                <SplitOnePlusFive
                  title={catName("culture", "বিনোদন")}
                  href="/category/culture"
                  stories={cultureStories}
                />

                {/* Pair 1: অর্থনীতি | জীবনযাপন */}
                {(businessStories.length > 0 || lifestyleStories.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <CompactPairColumn
                      title={catName("business", "অর্থনীতি")}
                      href="/category/business"
                      stories={businessStories}
                    />
                    <CompactPairColumn
                      title={catName("lifestyle", "জীবনযাপন")}
                      href="/category/lifestyle"
                      stories={lifestyleStories}
                    />
                  </div>
                )}

                {/* রাজনীতি (1+5 Split) */}
                <SplitOnePlusFive
                  title={catName("politics", "রাজনীতি")}
                  href="/category/politics"
                  stories={politicsStories}
                />

                {/* Pair 2: আন্তর্জাতিক | প্রযুক্তি */}
                {(worldStories.length > 0 || techStories.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <CompactPairColumn
                      title={catName("world", "আন্তর্জাতিক")}
                      href="/category/world"
                      stories={worldStories}
                    />
                    <CompactPairColumn
                      title={catName("tech", "প্রযুক্তি")}
                      href="/category/tech"
                      stories={techStories}
                    />
                  </div>
                )}

                {/* Dynamic Admin Categories */}
                {extraCategories.map((cat) => (
                  <section key={cat.slug} aria-label={cat.name}>
                    <SectionHeader
                      title={cat.name}
                      href={`/category/${encodeURIComponent(cat.slug)}`}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {(byCategory.get(cat.slug) || []).slice(0, 3).map((story) => (
                        <EditorialStory key={story.id} story={story} />
                      ))}
                    </div>
                  </section>
                ))}

                {/* Bottom 3-Col Multimedia Strip */}
                {mediaStrip.length > 0 && (
                  <section aria-label="ভিডিও ও ছবির গল্প">
                    <SectionHeader
                      title={videoStories.length > 0 ? "ভিডিও গ্যালারি" : "ছবির গল্প"}
                      href={videoStories.length > 0 ? "/tube" : "/photostory"}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {mediaStrip.map((story) => (
                        <EditorialStory key={story.id} story={story} />
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* RIGHT 4-COLUMN STACKED SIDEBAR MODULES */}
              <div className="lg:col-span-4 space-y-7">
                {/* সারাদেশ / জেলা সংবাদ */}
                {districtStories.length > 0 && (
                  <section aria-label={catName("jela-songbad", "জেলা সংবাদ")}>
                    <SectionHeader
                      title={catName("jela-songbad", "জেলা সংবাদ")}
                      href="/category/jela-songbad"
                    />
                    <div className="divide-y divide-[#e5e7eb] dark:divide-[#24303e]">
                      {districtStories.map((story) => (
                        <EditorialStory
                          key={story.id}
                          story={story}
                          variant="compactThumb"
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Real Backend Sidebar Ad Slot */}
                <PublicAd slot="SIDEBAR" />

                {/* মতামত */}
                {opinionStories.length > 0 && (
                  <section aria-label={catName("opinion", "মতামত")}>
                    <SectionHeader
                      title={catName("opinion", "মতামত")}
                      href="/category/opinion"
                    />
                    <div className="divide-y divide-[#e5e7eb] dark:divide-[#24303e]">
                      {opinionStories.map((story) => (
                        <EditorialStory
                          key={story.id}
                          story={story}
                          variant="compactThumb"
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* ছবিতে শিরোনাম (2x2 Grid) */}
                {photoSpotlights.length > 0 && (
                  <section aria-label="ছবিতে শিরোনাম">
                    <SectionHeader title="ছবিতে শিরোনাম" href="/photostory" />
                    <div className="grid grid-cols-2 gap-3">
                      {photoSpotlights.map((story) => (
                        <EditorialStory key={story.id} story={story} />
                      ))}
                    </div>
                  </section>
                )}

                {/* প্রযুক্তি বার */}
                {sidebarTech.length > 0 && (
                  <section aria-label="তথ্যপ্রযুক্তি">
                    <SectionHeader
                      title={catName("tech", "তথ্যপ্রযুক্তি")}
                      href="/category/tech"
                    />
                    <div className="divide-y divide-[#e5e7eb] dark:divide-[#24303e]">
                      {sidebarTech.map((story) => (
                        <EditorialStory
                          key={`${story.id}-sb`}
                          story={story}
                          variant="compactThumb"
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* রাজনীতি আরও */}
                {sidebarPoliticsMore.length > 0 && (
                  <section aria-label="রাজনীতি আরও">
                    <SectionHeader
                      title={`${catName("politics", "রাজনীতি")} শীর্ষ`}
                      href="/category/politics"
                    />
                    <div className="divide-y divide-[#e5e7eb] dark:divide-[#24303e]">
                      {sidebarPoliticsMore.map((story) => (
                        <EditorialStory
                          key={`${story.id}-pol-sb`}
                          story={story}
                          variant="compactThumb"
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* আন্তর্জাতিক আরও */}
                {sidebarWorldMore.length > 0 && (
                  <section aria-label="আন্তর্জাতিক আরও">
                    <SectionHeader
                      title={`${catName("world", "আন্তর্জাতিক")} শীর্ষ`}
                      href="/category/world"
                    />
                    <div className="divide-y divide-[#e5e7eb] dark:divide-[#24303e]">
                      {sidebarWorldMore.map((story) => (
                        <EditorialStory
                          key={`${story.id}-wld-sb`}
                          story={story}
                          variant="compactThumb"
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
            <PublicAd slot="HOME_BOTTOM" />
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
