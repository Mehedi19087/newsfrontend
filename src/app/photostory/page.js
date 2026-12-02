import Link from "next/link";
import { Camera } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import PhotoGallery from "@/components/PhotoGallery";
import NewsState from "@/components/news/NewsState";
import { getNewsDataset } from "@/lib/news";
import { SITE_URL } from "@/lib/brand";

export const metadata = {
  title: "ছবি-কথা ও ফটো গ্যালারি",
  description: "পদ্মা নিউজের দিনের সেরা ছবি ও ফটোস্টোরি।",
  alternates: { canonical: `${SITE_URL}/photostory` },
};

export default async function PhotostoryPage() {
  const { articles, error } = await getNewsDataset();
  const photoStories = articles.filter(
    (a) => a.category === "photostory" || (a.photos && a.photos.length > 0)
  );
  const pool =
    photoStories.length > 0 ? photoStories : articles.filter((a) => a.image).slice(0, 16);
  const featured = pool[0];
  const featuredPhotos =
    featured?.photos && featured.photos.length > 0
      ? featured.photos
      : pool.slice(0, 8).map((a) => ({ url: a.image, caption: a.title }));

  return (
    <>
      <Header />
      <main className="flex-1 site-container py-8">
        <div className="border-t-4 border-t-[#167A37] border-b border-b-[#e2e0d8] dark:border-b-[#24303e] pt-3 pb-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#DC2626] uppercase">
            <Camera className="h-4 w-4" />
            ফটো গ্যালারি
          </div>
          <h1 className="mt-1 font-display-bn text-3xl font-black text-[#111827] dark:text-white">
            ছবি-কথা ও ফটোস্টোরি
          </h1>
        </div>

        {error ? (
          <NewsState error />
        ) : pool.length === 0 ? (
          <NewsState emptyText="এখনো কোনো ফটোস্টোরি প্রকাশিত হয়নি।" />
        ) : (
          <div className="space-y-8">
            <PhotoGallery photos={featuredPhotos} title={featured.title} />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {pool.map((story) => (
                <Link
                  key={story.id}
                  href={`/news/${encodeURIComponent(story.id)}`}
                  className="group rounded-xl overflow-hidden border border-[#e2e0d8] dark:border-[#24303e] bg-white dark:bg-[#121a23] hover:shadow-md transition-all"
                >
                  <div className="aspect-[1200/650] overflow-hidden bg-black">
                    <img
                      src={story.image}
                      alt={story.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="font-display-bn text-sm font-bold leading-snug line-clamp-2 group-hover:text-[#167A37] dark:group-hover:text-[#34D399]">
                      {story.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
