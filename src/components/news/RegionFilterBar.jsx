"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { MapPin, Search, RotateCcw } from "lucide-react";
import {
  DIVISIONS,
  districts,
  districtBySlug,
  districtsByDivision,
  upazilasByDistrict,
} from "@/lib/districts";
import { toBanglaDigits } from "@/lib/brand";

export default function RegionFilterBar({
  initialDivision = "",
  initialDistrict = "",
  initialUpazila = "",
  compact = false,
  onNavigate,
}) {
  const router = useRouter();
  const resolvedInitDiv =
    initialDivision || (initialDistrict ? districtBySlug(initialDistrict)?.division || "" : "");

  const [division, setDivision] = useState(resolvedInitDiv);
  const [district, setDistrict] = useState(initialDistrict);
  const [upazila, setUpazila] = useState(initialUpazila);

  const availableDistricts = useMemo(() => {
    const base = division ? districtsByDivision(division) : districts;
    return base.filter((d) => d.slug !== "hajiganj");
  }, [division]);

  const availableUpazilas = useMemo(
    () => (district ? upazilasByDistrict(district) : []),
    [district]
  );

  const buildUrl = (divVal, distVal, upaVal) => {
    const q = new URLSearchParams();
    if (divVal) q.set("division", divVal);
    if (distVal) q.set("district", distVal);
    if (upaVal) q.set("upazila", upaVal);
    const qs = q.toString();
    return `/category/jela-songbad${qs ? `?${qs}` : ""}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const target = buildUrl(division, district, upazila);
    if (onNavigate) onNavigate();
    router.push(target);
  };

  const handleReset = () => {
    setDivision("");
    setDistrict("");
    setUpazila("");
    if (onNavigate) onNavigate();
    router.push("/category/jela-songbad");
  };

  if (compact) {
    return (
      <div className="rounded-lg border border-[#167A37]/30 bg-[#ECFDF5]/70 dark:bg-[#0f241e] p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#167A37] dark:text-[#34D399]">
            <MapPin className="h-3.5 w-3.5 text-[#DC2626]" />
            বিভাগ · জেলা · উপজেলা নির্বাচন করুন
          </span>
          <Link
            href="/category/jela-songbad"
            onClick={() => onNavigate?.()}
            className="text-[11px] font-bold text-[#DC2626] hover:underline"
          >
            সকল জেলা →
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2">
          <select
            value={division}
            onChange={(e) => {
              setDivision(e.target.value);
              setDistrict("");
              setUpazila("");
            }}
            aria-label="বিভাগ নির্বাচন করুন"
            className="w-full rounded-md border border-[#d1d5db] dark:border-[#2a3848] bg-white dark:bg-[#121a23] px-2.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-white"
          >
            <option value="">১. বিভাগ নির্বাচন করুন (সব বিভাগ)</option>
            {DIVISIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} বিভাগ
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) => {
              const nextDist = e.target.value;
              setDistrict(nextDist);
              setUpazila("");
              if (nextDist) {
                const found = districtBySlug(nextDist);
                if (found?.division) setDivision(found.division);
              }
            }}
            aria-label="জেলা নির্বাচন করুন"
            className="w-full rounded-md border border-[#d1d5db] dark:border-[#2a3848] bg-white dark:bg-[#121a23] px-2.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-white"
          >
            <option value="">
              ২. জেলা নির্বাচন করুন ({toBanglaDigits(availableDistricts.length)} জেলা)
            </option>
            {availableDistricts.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={upazila}
            onChange={(e) => setUpazila(e.target.value)}
            disabled={!district}
            aria-label="উপজেলা নির্বাচন করুন"
            className="w-full rounded-md border border-[#d1d5db] dark:border-[#2a3848] bg-white dark:bg-[#121a23] px-2.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-white disabled:opacity-55"
          >
            <option value="">
              {district ? "৩. উপজেলা নির্বাচন করুন (সকল উপজেলা)" : "৩. আগে জেলা নির্বাচন করুন"}
            </option>
            {availableUpazilas.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-[#167A37] hover:bg-[#0F5C28] py-2 text-xs font-extrabold text-white transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            এলাকার সংবাদ দেখুন
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mb-7 rounded-xl border border-[#167A37]/30 bg-white dark:bg-[#121a23] p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#167A37] dark:text-[#34D399]">
          <MapPin className="h-4 w-4 text-[#DC2626]" />
          <span>বিভাগ, জেলা ও উপজেলা অনুযায়ী সংবাদ খুঁজুন</span>
        </div>
        {(division || district || upazila) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#DC2626] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ফিল্টার রিসেট
          </button>
        )}
      </div>

      {/* 3-Level Cascade Selectors: বিভাগ + জেলা + উপজেলা */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-3">
          <label className="block text-[11px] font-bold text-[#4b5563] dark:text-gray-400 mb-1">
            বিভাগ
          </label>
          <select
            value={division}
            onChange={(e) => {
              setDivision(e.target.value);
              setDistrict("");
              setUpazila("");
            }}
            aria-label="বিভাগ"
            className="w-full rounded-lg border border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#167A37]"
          >
            <option value="">সকল বিভাগ</option>
            {DIVISIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} বিভাগ
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[11px] font-bold text-[#4b5563] dark:text-gray-400 mb-1">
            জেলা
          </label>
          <select
            value={district}
            onChange={(e) => {
              const nextDist = e.target.value;
              setDistrict(nextDist);
              setUpazila("");
              if (nextDist) {
                const found = districtBySlug(nextDist);
                if (found?.division) setDivision(found.division);
              }
            }}
            aria-label="জেলা"
            className="w-full rounded-lg border border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#167A37]"
          >
            <option value="">সকল জেলা</option>
            {availableDistricts.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-4">
          <label className="block text-[11px] font-bold text-[#4b5563] dark:text-gray-400 mb-1">
            উপজেলা / থানা
          </label>
          <select
            value={upazila}
            onChange={(e) => setUpazila(e.target.value)}
            disabled={!district}
            aria-label="উপজেলা"
            className="w-full rounded-lg border border-[#e2e0d8] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#167A37] disabled:opacity-55"
          >
            <option value="">
              {district ? "সকল উপজেলা" : "প্রথমে জেলা নির্বাচন করুন"}
            </option>
            {availableUpazilas.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 flex items-end">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#167A37] hover:bg-[#0F5C28] px-4 py-2 text-sm font-extrabold text-white transition-colors"
          >
            <Search className="h-4 w-4" />
            খুঁজুন
          </button>
        </div>
      </form>

      {/* Quick Division Pills */}
      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#f0eee6] dark:border-[#1e293b]">
        <Link
          href="/category/jela-songbad"
          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
            !division && !district
              ? "bg-[#167A37] text-white"
              : "bg-[#faf9f5] dark:bg-[#17212c] text-[#374151] dark:text-gray-300 hover:bg-[#167A37] hover:text-white"
          }`}
        >
          সারা দেশ
        </Link>
        {DIVISIONS.map((div) => (
          <Link
            key={div.id}
            href={`/category/jela-songbad?division=${encodeURIComponent(div.id)}`}
            onClick={() => {
              setDivision(div.id);
              setDistrict("");
              setUpazila("");
            }}
            className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
              division === div.id && !district
                ? "bg-[#DC2626] text-white"
                : "bg-[#faf9f5] dark:bg-[#17212c] text-[#374151] dark:text-gray-300 hover:bg-[#167A37] hover:text-white"
            }`}
          >
            {div.name}
          </Link>
        ))}
      </div>

      {/* Quick Upazila Pills when a District is selected */}
      {district && availableUpazilas.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#f0eee6] dark:border-[#1e293b]">
          <span className="text-[11px] font-extrabold text-[#167A37] dark:text-[#34D399] mr-1">
            উপজেলাসমূহ:
          </span>
          {availableUpazilas.map((u) => (
            <Link
              key={u}
              href={buildUrl(division, district, u)}
              onClick={() => setUpazila(u)}
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                upazila === u
                  ? "bg-[#DC2626] text-white font-bold"
                  : "bg-[#ECFDF5] dark:bg-[#167A37]/20 text-[#167A37] dark:text-[#34D399] hover:bg-[#167A37] hover:text-white"
              }`}
            >
              {u}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
