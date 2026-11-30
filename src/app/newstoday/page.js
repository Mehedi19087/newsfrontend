import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArchiveView from "@/components/news/ArchiveView";
import { publicationDate } from "@/lib/news-format";
import { SITE_URL } from "@/lib/brand";

export const metadata = {
  title: "আজকের সংবাদ",
  description: "বাংলাদেশ সময় অনুযায়ী আজ প্রকাশিত পদ্মা নিউজের সকল সংবাদ।",
  alternates: { canonical: `${SITE_URL}/newstoday` },
};

export default function NewsTodayPage() {
  const today = publicationDate(new Date().toISOString());
  return (
    <>
      <Header />
      <main className="flex-1">
        <ArchiveView
          initialDate={today}
          heading="আজকের সংবাদ"
          subheading="বাংলাদেশ সময় অনুযায়ী আজ প্রকাশিত সকল প্রতিবেদন।"
        />
      </main>
      <Footer />
    </>
  );
}
