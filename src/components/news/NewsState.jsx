"use client";

import Link from "@/lib/router";
import { RefreshCw, Newspaper } from "lucide-react";

export default function NewsState({ error = false, emptyText = "এই মুহূর্তে কোনো প্রকাশিত সংবাদ পাওয়া যায়নি।" }) {
  return (
    <div className="my-10 rounded-xl border border-[#e2e0d8] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-8 sm:p-10 text-center max-w-xl mx-auto shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] dark:bg-[#167A37]/25 text-[#167A37] dark:text-[#34D399]">
        <Newspaper className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display-bn text-xl font-extrabold text-[#111827] dark:text-white">
        {error ? "সংবাদ লোড করতে সমস্যা হয়েছে" : "সংবাদ পাওয়া যায়নি"}
      </h2>
      <p className="mt-2 text-sm text-[#4b5563] dark:text-gray-400">
        {error
          ? "সার্ভারের সাথে সংযোগে সাময়িক বিঘ্ন ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
          : emptyText}
      </p>
      <div className="mt-5 flex items-center justify-center gap-3">
        {error ? (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#167A37] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F5C28] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            আবার চেষ্টা করুন
          </button>
        ) : (
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#167A37] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F5C28] transition-colors"
          >
            প্রচ্ছদে ফিরে যান
          </Link>
        )}
      </div>
    </div>
  );
}
