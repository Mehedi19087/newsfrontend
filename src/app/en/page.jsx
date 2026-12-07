import Link from "@/lib/router";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { BRAND } from "@/lib/brand";

export const metadata = {
  title: "English Edition",
  robots: { index: false, follow: true },
};

export default function EnglishEditionPage() {
  return (
    <>
      <Header />
      <main className="flex-1 site-container py-12 max-w-2xl text-center">
        <div className="rounded-2xl border border-[#e2e0d8] dark:border-[#24303e] border-t-4 border-t-[#167A37] bg-white dark:bg-[#121a23] p-8 shadow-xs">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#DC2626]">
            {BRAND.name}
          </p>
          <h1 className="mt-2 font-display-bn text-3xl font-black text-[#111827] dark:text-white">
            English Edition Coming Soon
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4b5563] dark:text-gray-300">
            Dedicated English-language reports are not yet published for this edition. You can read all live verified Bangla reports on the main edition now.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-block rounded-lg bg-[#167A37] px-6 py-2.5 text-xs font-extrabold text-white hover:bg-[#0F5C28]"
            >
              বাংলা মূল সংস্করণে ফিরে যান →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
