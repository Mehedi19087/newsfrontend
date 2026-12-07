import Link from "@/lib/router";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1 site-container py-16 text-center max-w-lg">
        <p className="font-display-bn text-6xl font-black text-[#DC2626]">৪০৪</p>
        <h1 className="mt-3 font-display-bn text-2xl sm:text-3xl font-black text-[#111827] dark:text-white">
          পৃষ্ঠাটি পাওয়া যায়নি
        </h1>
        <p className="mt-2 text-sm text-[#4b5563] dark:text-gray-400">
          আপনি যে সংবাদ বা লিংকটি খুঁজছেন তা হয়তো সরানো হয়েছে অথবা ঠিকানাটি সঠিক নয়।
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-[#167A37] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#0F5C28]"
          >
            প্রচ্ছদে ফিরে যান
          </Link>
          <Link
            href="/archive"
            className="rounded-lg border border-[#e2e0d8] dark:border-[#24303e] px-5 py-2.5 text-xs font-extrabold hover:border-[#167A37]"
          >
            সর্বশেষ সংবাদ
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
