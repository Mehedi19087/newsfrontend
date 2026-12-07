"use client";

import Link from "@/lib/router";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { publicationDate } from "@/lib/news-format";
import { toBanglaDigits } from "@/lib/brand";

export default function ArchiveCalendar({ today }) {
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [month, setMonth] = useState(Number(today.slice(5, 7)) - 1);
  const start = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();

  function move(delta) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  const nextMonth = `${year}-${String(month + 1).padStart(2, "0")}` >= today.slice(0, 7);

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-[#e2e0d8] dark:border-[#24303e] border-t-4 border-t-[#167A37] bg-white dark:bg-[#121a23] p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#e2e0d8] dark:border-[#24303e]">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="পূর্ববর্তী মাস"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e2e0d8] dark:border-[#24303e] text-[#167A37] dark:text-[#34D399] hover:bg-[#167A37] hover:text-white transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display-bn text-xl font-extrabold text-[#167A37] dark:text-white">
          {new Date(year, month, 1).toLocaleDateString("bn-BD", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={nextMonth}
          aria-label="পরবর্তী মাস"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e2e0d8] dark:border-[#24303e] text-[#167A37] dark:text-[#34D399] hover:bg-[#167A37] hover:text-white transition-colors disabled:opacity-35"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center">
        {["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"].map((d) => (
          <span
            key={d}
            className="py-1.5 text-xs font-bold text-[#6b7280] dark:text-gray-400"
          >
            {d}
          </span>
        ))}
        {Array.from({ length: start }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = publicationDate(
            new Date(
              `${year}-${String(month + 1).padStart(2, "0")}-${String(i + 1).padStart(
                2,
                "0"
              )}T12:00:00+06:00`
            )
          );
          const isFuture = date > today;
          const isToday = date === today;
          if (isFuture) {
            return (
              <button
                key={date}
                type="button"
                disabled
                className="py-2.5 text-sm text-gray-300 dark:text-gray-700"
              >
                {toBanglaDigits(i + 1)}
              </button>
            );
          }
          return (
            <Link
              key={date}
              data-today={isToday}
              href={`/archive?date=${date}`}
              aria-label={`${date} তারিখের সংবাদ`}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-colors border ${
                isToday
                  ? "bg-[#167A37] text-white border-[#167A37] font-extrabold shadow-xs"
                  : "border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] text-[#111827] dark:text-gray-200 hover:bg-[#167A37] hover:text-white hover:border-[#167A37]"
              }`}
            >
              {toBanglaDigits(i + 1)}
            </Link>
          );
        })}
      </div>

      <p className="mt-5 pt-3 border-t border-[#e2e0d8] dark:border-[#24303e] text-center text-xs text-[#6b7280] dark:text-gray-400">
        যেকোনো তারিখে ক্লিক করে সেই দিনের প্রকাশিত সকল সংবাদ দেখুন (বাংলাদেশ সময় GMT+6)।
      </p>
    </div>
  );
}
