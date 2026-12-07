import Link from "@/lib/router";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { BRAND, SITE_URL } from "@/lib/brand";

export const metadata = {
  title: "প্রিন্ট সংস্করণ",
  description: `${BRAND.banglaName}-এর ডিজিটাল আর্কাইভ ও প্রিন্ট সংস্করণ তথ্য।`,
  alternates: { canonical: `${SITE_URL}/print` },
};

export default function PrintPage() {
  return (
    <>
      <Header />
      <main className="flex-1 site-container py-12 max-w-2xl text-center">
        <div className="rounded-2xl border border-[#e2e0d8] dark:border-[#24303e] border-t-4 border-t-[#167A37] bg-white dark:bg-[#121a23] p-8 shadow-xs">
          <h1 className="font-display-bn text-3xl font-black text-[#111827] dark:text-white">
            প্রিন্ট সংস্করণ
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4b5563] dark:text-gray-300">
            {BRAND.banglaName}-এর ই-পেপার / প্রিন্ট সংস্করণ এখনো যুক্ত হয়নি। প্রতিদিনের সকল প্রকাশিত প্রতিবেদন দেখতে আজকের সংবাদ অথবা আর্কাইভ ক্যালেন্ডার ভিজিট করুন।
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/newstoday"
              className="rounded-lg bg-[#167A37] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#0F5C28]"
            >
              আজকের সংবাদ দেখুন
            </Link>
            <Link
              href="/archive-calendar"
              className="rounded-lg border border-[#e2e0d8] dark:border-[#24303e] px-5 py-2.5 text-xs font-extrabold hover:border-[#167A37]"
            >
              আর্কাইভ ক্যালেন্ডার
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
