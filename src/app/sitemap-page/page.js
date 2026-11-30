import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getNewsDataset } from "@/lib/news";
import { buildMenuRows } from "@/lib/sections";
import { DIVISIONS, districtsByDivision } from "@/lib/districts";

export const metadata = {
  title: "সাইট ম্যাপ",
  description: `${BRAND.banglaName}-এর সকল সংবাদের বিভাগ, ৮ বিভাগ ও ৬৪ জেলা এবং নীতিমালার সম্পূর্ণ তালিকা।`,
  alternates: { canonical: `${SITE_URL}/sitemap-page` },
};

export default async function HtmlSitemapPage() {
  const { categories } = await getNewsDataset();
  const { all } = buildMenuRows(categories);

  return (
    <>
      <Header />
      <main className="flex-1 site-container py-8 max-w-5xl space-y-8">
        <div className="border-t-4 border-t-[#167A37] border-b border-b-[#e2e6e2] dark:border-b-[#24303e] pt-3 pb-4">
          <h1 className="font-display-bn text-3xl font-black text-[#111827] dark:text-white">
            সাইট ম্যাপ
          </h1>
          <p className="mt-1 text-sm text-[#4b5563] dark:text-gray-400">
            {BRAND.banglaName}-এর সকল লাইভ সংবাদ বিভাগ, ৮ বিভাগ, ৬৪ জেলা ও নীতিমালার তালিকা।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-lg border border-[#e2e6e2] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-5">
            <h2 className="font-display-bn text-lg font-extrabold text-[#167A37] dark:text-[#4ade80] mb-3">
              সকল সংবাদের বিভাগ ও সেবা
            </h2>
            <ul className="grid grid-cols-2 gap-2.5 text-sm">
              {all.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    className="font-semibold hover:text-[#167A37] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#e2e6e2] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-5">
            <h2 className="font-display-bn text-lg font-extrabold text-[#167A37] dark:text-[#4ade80] mb-3">
              নীতিমালা ও তথ্য
            </h2>
            <ul className="grid grid-cols-2 gap-2.5 text-sm">
              {[
                ["আমাদের পরিচয় (About)", "/about"],
                ["যোগাযোগ (Contact)", "/contact"],
                ["বিজ্ঞাপন (Advertisement)", "/advertise"],
                ["গোপনীয়তা নীতিমালা (Privacy)", "/privacy"],
                ["কুকি নীতিমালা (Cookies)", "/cookies"],
                ["ব্যবহারের শর্তাবলি (Terms)", "/terms"],
                ["ডিএমসিএ (DMCA)", "/dmca"],
                ["কোড অব এথিক্স", "/ethics"],
                ["আর্কাইভ ক্যালেন্ডার", "/archive-calendar"],
                ["প্রিন্ট সংস্করণ", "/print"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="font-semibold hover:text-[#167A37] transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="rounded-lg border border-[#e2e6e2] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-5 space-y-4">
          <h2 className="font-display-bn text-lg font-extrabold text-[#167A37] dark:text-[#4ade80]">
            সারাদেশ (৮ বিভাগ · ৬৪ জেলা)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DIVISIONS.map((div) => (
              <div
                key={div.id}
                className="rounded border border-[#e2e6e2] dark:border-[#24303e] p-3 bg-[#f8faf8] dark:bg-[#17212c]"
              >
                <Link
                  href={`/category/jela-songbad?division=${encodeURIComponent(div.id)}`}
                  className="text-sm font-extrabold text-[#167A37] dark:text-[#4ade80] hover:text-[#DC2626]"
                >
                  {div.name} বিভাগ
                </Link>
                <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                  {districtsByDivision(div.id).map((d) => (
                    <Link
                      key={d.slug}
                      href={`/category/jela-songbad?division=${encodeURIComponent(
                        div.id
                      )}&district=${encodeURIComponent(d.slug)}`}
                      className="rounded bg-white dark:bg-[#121a23] border border-[#e2e6e2] dark:border-[#24303e] px-2 py-0.5 hover:border-[#167A37] hover:text-[#167A37] transition-colors"
                    >
                      {d.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
