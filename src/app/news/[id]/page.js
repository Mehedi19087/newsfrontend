import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, User, MapPin } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import PublicAd from "@/components/news/PublicAd";
import ArticleReader from "@/components/news/ArticleReader";
import ArticleTools from "@/components/ArticleTools";
import PhotoGallery from "@/components/PhotoGallery";
import VideoPlayer from "@/components/news/VideoPlayer";
import EditorialStory from "@/components/news/EditorialStory";
import NewsSidebar from "@/components/news/NewsSidebar";
import NewsState from "@/components/news/NewsState";
import JsonLd from "@/components/seo/JsonLd";
import { getArticle, getNewsDataset } from "@/lib/news";
import {
  BRAND,
  SITE_URL,
  categoryDisplayName,
  formatBanglaDateTime,
  getPillar,
} from "@/lib/brand";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { article } = await getArticle(id);
  if (!article) {
    return {
      title: "সংবাদ পাওয়া যায়নি",
      robots: { index: false, follow: true },
    };
  }
  const canonical = `${SITE_URL}/news/${encodeURIComponent(article.id)}`;
  const description = article.subtitle || article.content[0] || BRAND.description;
  const ogImg = article.image || `${SITE_URL}${BRAND.ogImagePath}`;

  return {
    title: article.title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.title,
      description,
      siteName: BRAND.name,
      locale: "bn_BD",
      publishedTime: article.publishedISO || undefined,
      section:
        categoryDisplayName(article.category, article.categoryLabel) ||
        undefined,
      authors: article.author ? [article.author] : [BRAND.banglaName],
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 650,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: [ogImg],
    },
  };
}

export default async function NewsDetailPage({ params }) {
  const { id } = await params;
  const [{ article, error, notFound: missing }, dataset] = await Promise.all([
    getArticle(id),
    getNewsDataset(),
  ]);

  if (missing) notFound();

  if (error || !article) {
    return (
      <>
        <Header />
        <main className="flex-1 site-container py-10">
          <NewsState error />
        </main>
        <Footer />
      </>
    );
  }

  const pillar = getPillar(article.category);
  const canonical = `${SITE_URL}/news/${encodeURIComponent(article.id)}`;
  const related = dataset.articles
    .filter((a) => a.id !== article.id && a.category === article.category)
    .slice(0, 6);
  const fallbackRelated =
    related.length >= 3
      ? related
      : [
          ...related,
          ...dataset.articles.filter(
            (a) => a.id !== article.id && !related.some((r) => r.id === a.id)
          ),
        ].slice(0, 6);

  const newsArticleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    headline: article.title,
    description: article.subtitle || article.content[0] || BRAND.description,
    image: [article.image || `${SITE_URL}${BRAND.ogImagePath}`],
    datePublished: article.publishedISO || undefined,
    dateModified: article.publishedISO || undefined,
    inLanguage: "bn-BD",
    articleSection:
      categoryDisplayName(article.category, article.categoryLabel) || "সংবাদ",
    author: {
      "@type": "Person",
      name: article.author || BRAND.banglaName,
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: BRAND.name,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}${BRAND.emblemPath}`,
      },
    },
    ...(article.audioUrl
      ? {
          audio: {
            "@type": "AudioObject",
            contentUrl: article.audioUrl,
            encodingFormat: "audio/mpeg",
          },
        }
      : {}),
    ...(article.videoUrl
      ? {
          video: {
            "@type": "VideoObject",
            name: article.title,
            description: article.subtitle || article.title,
            thumbnailUrl: article.image || `${SITE_URL}${BRAND.ogImagePath}`,
            contentUrl: article.videoUrl,
            uploadDate: article.publishedISO || undefined,
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "প্রচ্ছদ", item: SITE_URL },
      ...(article.category
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: categoryDisplayName(article.category, article.categoryLabel),
              item: `${SITE_URL}/category/${encodeURIComponent(article.category)}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: article.category ? 3 : 2,
        name: article.title,
        item: canonical,
      },
    ],
  };

  return (
    <>
      <JsonLd data={newsArticleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <Header />
      <PublicAd slot="BANNER_TOP" />

      <main className="flex-1 site-container py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Article Column */}
          <article className="lg:col-span-8">
            {/* Breadcrumb */}
            <nav
              aria-label="ব্রেডক্রাম্ব"
              className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#6b7280] dark:text-gray-400 mb-4"
            >
              <Link href="/" className="hover:text-[#006A4E] dark:hover:text-[#34D399]">
                প্রচ্ছদ
              </Link>
              {article.category && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <Link
                    href={`/category/${encodeURIComponent(article.category)}`}
                    style={{ color: pillar.accent }}
                    className="font-bold hover:underline"
                  >
                    {categoryDisplayName(article.category, article.categoryLabel)}
                  </Link>
                </>
              )}
            </nav>

            {/* Category Tag & Headline */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className="rounded px-2.5 py-1 text-xs font-extrabold text-white"
                style={{ backgroundColor: pillar.accent }}
              >
                {categoryDisplayName(article.category, article.categoryLabel)}
              </span>
              {article.isLive && (
                <span className="rounded bg-[#F42A41] px-2.5 py-1 text-xs font-extrabold text-white">
                  ব্রেকিং নিউজ
                </span>
              )}
            </div>

            <h1 className="font-display-bn text-2xl sm:text-4xl font-black leading-[1.3] text-[#111827] dark:text-white">
              {article.title}
            </h1>

            {/* Meta + Share/Font Tools Bar */}
            <div className="mt-5 py-3.5 border-y border-[#e2e0d8] dark:border-[#24303e] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#4b5563] dark:text-gray-300">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#111827] dark:text-white">
                  <User className="h-4 w-4 text-[#006A4E] dark:text-[#34D399]" />
                  {article.author}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#F42A41]" />
                  প্রকাশ: {formatBanglaDateTime(article.publishedISO) || article.publishedAt}
                </span>
              </div>
              <ArticleTools id={article.id} title={article.title} />
            </div>

            {/* District Tags (if tagged) */}
            {article.districts && article.districts.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <MapPin className="h-4 w-4 text-[#006A4E] dark:text-[#34D399]" />
                {article.districts.map((d) => (
                  <Link
                    key={d.slug || d.name}
                    href={`/category/jela-songbad?district=${encodeURIComponent(d.slug || d.name)}`}
                    className="rounded-full bg-[#ECFDF5] dark:bg-[#006A4E]/25 px-3 py-0.5 text-xs font-bold text-[#006A4E] dark:text-[#34D399] hover:bg-[#006A4E] hover:text-white transition-colors"
                  >
                    {d.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Featured Media (Video, PhotoGallery, or 1200x650 Hero Image) */}
            <div className="mt-6">
              {article.videoUrl ? (
                <VideoPlayer
                  url={article.videoUrl}
                  title={article.title}
                  poster={article.image}
                />
              ) : article.photos && article.photos.length > 1 ? (
                <PhotoGallery photos={article.photos} title={article.title} />
              ) : article.image ? (
                <figure className="rounded-xl overflow-hidden border border-[#e2e0d8] dark:border-[#24303e] bg-white dark:bg-[#121a23]">
                  <div className="aspect-[1200/650] w-full overflow-hidden bg-[#f3f2ec] dark:bg-[#17212c]">
                    <img
                      src={article.image}
                      alt={article.caption || article.title}
                      width={1200}
                      height={650}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {(article.caption || article.photoCredit) && (
                    <figcaption className="px-4 py-2.5 text-xs text-[#4b5563] dark:text-gray-400 border-t border-[#e2e0d8] dark:border-[#24303e]">
                      {article.caption}
                      {article.photoCredit && ` · ছবি: ${article.photoCredit}`}
                    </figcaption>
                  )}
                </figure>
              ) : null}
            </div>

            {/* Audio Edition + AI Summary ("সংবাদটি এক নজরে") + View Tracker */}
            <ArticleReader
              id={article.id}
              audioUrl={article.audioUrl}
              audioStatus={article.audioStatus}
              audioDelayed={article.audioDelayed}
              summary={article.aiSummary}
            />

            {/* Full Bangla Long-Read Body */}
            <div className="journal-article-body mt-6 space-y-5">
              {article.content.length > 0 ? (
                article.content.map((para, idx) => (
                  <div key={idx}>
                    <p>{para}</p>
                    {idx === 1 && (
                      <div className="my-6">
                        <PublicAd slot="IN_ARTICLE" />
                      </div>
                    )}
                  </div>
                ))
              ) : (
                article.subtitle && <p>{article.subtitle}</p>
              )}
            </div>

            {/* Related Stories */}
            {fallbackRelated.length > 0 && (
              <section
                aria-label="আরও পড়ুন"
                className="mt-12 pt-8 border-t-2 border-t-[#006A4E]"
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display-bn text-2xl font-black text-[#111827] dark:text-white flex items-center gap-2">
                    <span className="h-6 w-1.5 rounded-full bg-[#F42A41]" />
                    এই বিভাগের আরও সংবাদ
                  </h2>
                  {article.category && (
                    <Link
                      href={`/category/${encodeURIComponent(article.category)}`}
                      className="text-xs font-extrabold text-[#006A4E] dark:text-[#34D399] hover:underline"
                    >
                      সব দেখুন →
                    </Link>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {fallbackRelated.map((story) => (
                    <EditorialStory key={story.id} story={story} />
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Right Sidebar */}
          <div className="lg:col-span-4">
            <NewsSidebar articles={dataset.articles} />
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
