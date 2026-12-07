import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArchiveView from "@/components/news/ArchiveView";
import { useSearchParams } from "@/lib/router";

export default function ArchivePage() {
  const sp = useSearchParams();
  return (
    <>
      <Header />
      <main className="flex-1">
        <ArchiveView
          initialQuery={sp.get("q") || ""}
          initialDate={sp.get("date") || ""}
          initialCategory={sp.get("category") || ""}
        />
      </main>
      <Footer />
    </>
  );
}
