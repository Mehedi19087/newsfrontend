import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArchiveView from "@/components/news/ArchiveView";
import { useSearchParams } from "@/lib/router";

export default function SearchPage() {
  const sp = useSearchParams();
  return (
    <>
      <Header />
      <main className="flex-1">
        <ArchiveView
          initialQuery={sp.get("q") || ""}
          initialDate={sp.get("date") || ""}
          initialCategory={sp.get("category") || ""}
          heading="সংবাদ অনুসন্ধান"
          subheading="যেকোনো কীওয়ার্ড, বিভাগ বা তারিখ দিয়ে তাৎক্ষণিক খবর খুঁজুন।"
        />
      </main>
      <Footer />
    </>
  );
}
