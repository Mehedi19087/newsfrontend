import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArchiveView from "@/components/news/ArchiveView";
import { SITE_URL } from "@/lib/brand";

export const metadata = {
  title: "সর্বশেষ সংবাদ ও আর্কাইভ",
  description: "পদ্মা নিউজের সর্বশেষ সংবাদ ও সম্পূর্ণ ডিজিটাল আর্কাইভ।",
  alternates: { canonical: `${SITE_URL}/archive` },
};

export default async function ArchivePage({ searchParams }) {
  const sp = await searchParams;
  return (
    <>
      <Header />
      <main className="flex-1">
        <ArchiveView
          initialQuery={sp?.q || ""}
          initialDate={sp?.date || ""}
          initialCategory={sp?.category || ""}
        />
      </main>
      <Footer />
    </>
  );
}
