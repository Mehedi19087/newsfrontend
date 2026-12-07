import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ArchiveCalendar from "@/components/news/ArchiveCalendar";
import { publicationDate } from "@/lib/news-format";
import { SITE_URL } from "@/lib/brand";

export const metadata = {
  title: "আর্কাইভ ক্যালেন্ডার",
  description: "তারিখ অনুযায়ী পদ্মা নিউজের পুরনো সকল সংবাদ ব্রাউজ করুন।",
  alternates: { canonical: `${SITE_URL}/archive-calendar` },
};

export default function ArchiveCalendarPage() {
  const today = publicationDate(new Date().toISOString());
  return (
    <>
      <Header />
      <main className="flex-1 site-container py-8">
        <div className="text-center mb-6">
          <h1 className="font-display-bn text-3xl font-black text-[#111827] dark:text-white">
            সংবাদ আর্কাইভ ক্যালেন্ডার
          </h1>
          <p className="mt-1 text-sm text-[#4b5563] dark:text-gray-400">
            যেকোনো তারিখ বেছে নিয়ে সেদিনের সকল প্রকাশিত সংবাদ পড়ুন।
          </p>
        </div>
        <ArchiveCalendar today={today} />
      </main>
      <Footer />
    </>
  );
}
