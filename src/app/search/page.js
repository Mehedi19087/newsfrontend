import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArchiveView from "@/components/news/ArchiveView";
import { SITE_URL } from "@/lib/brand";

export const metadata = {
  title: "সংবাদ অনুসন্ধান",
  description: "পদ্মা নিউজে যেকোনো সংবাদ, বিষয় বা প্রতিবেদন খুঁজুন।",
  alternates: { canonical: `${SITE_URL}/search` },
};

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <>
      <Header />
      <main className="flex-1">
        <ArchiveView
          initialQuery={sp?.q || ""}
          initialDate={sp?.date || ""}
          initialCategory={sp?.category || ""}
          heading="সংবাদ অনুসন্ধান"
          subheading="যেকোনো কীওয়ার্ড, বিভাগ বা তারিখ দিয়ে তাৎক্ষণিক খবর খুঁজুন।"
        />
      </main>
      <Footer />
    </>
  );
}
