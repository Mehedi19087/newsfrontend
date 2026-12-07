import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import JsonLd from "@/components/seo/JsonLd";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getEditorialBoard } from "@/lib/news";

const PAGES = {
  about: {
    title: "আমাদের পরিচয়",
    subtitle: `${BRAND.banglaName} (${BRAND.name})`,
    body: [
      `${BRAND.banglaName} বাংলাদেশের একটি আধুনিক, স্বাধীন ও তথ্যনির্ভর অনলাইন সংবাদপত্র। আমাদের লক্ষ্য—যাচাইকৃত তথ্য ও দ্রুততম সাংবাদিকতার মাধ্যমে দেশ ও প্রবাসের পাঠকদের সামনে বাংলাদেশের ও বিশ্বের গুরুত্বপূর্ণ সংবাদ পৌঁছে দেওয়া।`,
      `জাতীয়, রাজনীতি, অর্থনীতি, আন্তর্জাতিক, খেলা, বিনোদন, প্রযুক্তি ও সারা দেশের জেলা সংবাদ আমাদের প্রতিদিনের মূল বিভাগ।`,
      `প্রকাশনা সংস্থা: ${BRAND.publisher} · ${BRAND.editorName}।`,
    ],
  },
  contact: {
    title: "যোগাযোগ",
    subtitle: "বার্তাকক্ষ ও সাধারণ যোগাযোগ",
    body: [
      `সংবাদ প্রেরণ, মতামত, সংশোধনী কিংবা যেকোনো প্রয়োজনে আমাদের বার্তাকক্ষের সাথে সরাসরি যোগাযোগ করুন।`,
      `ইমেইল: ${BRAND.email}`,
      `ঠিকানা: ${BRAND.address}`,
      `ডোমেইন: ${BRAND.domainLabel}`,
    ],
  },
  advertise: {
    title: "বিজ্ঞাপন নীতিমালা",
    subtitle: "বিজ্ঞাপন ও বাণিজ্যিক যোগাযোগ",
    body: [
      `${BRAND.banglaName}-এ ব্যানার বিজ্ঞাপন, সাইডবার স্পট এবং ইন-আর্টিকেল প্লেসমেন্টের জন্য আমাদের বাণিজ্যিক বিভাগের সাথে যোগাযোগ করুন।`,
      `বিজ্ঞাপন ও মিডিয়া কিটের জন্য ইমেইল করুন: ${BRAND.email}।`,
    ],
  },
  privacy: {
    title: "গোপনীয়তা নীতিমালা",
    subtitle: "পাঠকের তথ্যের সুরক্ষা ও স্বচ্ছতা",
    body: [
      `${BRAND.banglaName} পাঠকদের ব্যক্তিগত গোপনীয়তাকে সর্বোচ্চ সম্মান করে। সংবাদ পড়ার সময় আমরা অপ্রয়োজনীয় ব্যক্তিগত তথ্য সংগ্রহ করি না।`,
      `সাইটের মানোন্নয়ন ও পাঠকপ্রিয় সংবাদ নির্ধারণের জন্য বেনামী পেজ-ভিউ পরিসংখ্যান ব্যবহার করা হয়।`,
    ],
  },
  cookies: {
    title: "কুকি নীতিমালা",
    subtitle: "Cookies Policy",
    body: [
      `${BRAND.banglaName} ব্যবহারকারীর ব্রাউজিং অভিজ্ঞতা ও থিম পছন্দ সংরক্ষণের জন্য ন্যূনতম স্টোরেজ ব্যবহার করে।`,
      `আপনি চাইলে যেকোনো সময় আপনার ব্রাউজার সেটিংস থেকে সংরক্ষিত কুকি বা লোকাল ডাটা মুছে ফেলতে পারেন।`,
    ],
  },
  terms: {
    title: "ব্যবহারের শর্তাবলি",
    subtitle: "কনটেন্ট ব্যবহার ও মেধাস্বত্ব নীতিমালা",
    body: [
      `${BRAND.banglaName}-এ প্রকাশিত সকল সংবাদ, ছবি, ভিডিও, অডিও ও গ্রাফিক্সের স্বত্বাধিকার ${BRAND.banglaName} কর্তৃক সংরক্ষিত।`,
      `পূর্বানুমতি বা স্পষ্ট সূত্র উল্লেখ ব্যতীত কোনো প্রতিবেদন বাণিজ্যিকভাবে পুনঃপ্রকাশ করা যাবে না।`,
    ],
  },
  dmca: {
    title: "ডিএমসিএ (DMCA)",
    subtitle: "কপিরাইট সুরক্ষা নীতিমালা",
    body: [
      `মেধাস্বত্ব ও কপিরাইট বিষয়ে কোনো অভিযোগ বা দাবি থাকলে প্রমাণাদিসহ আমাদের ${BRAND.email} ঠিকানায় ইমেইল করুন।`,
      `যাচাই সাপেক্ষে দ্রুত প্রয়োজনীয় ব্যবস্থা গ্রহণ করা হবে।`,
    ],
  },
  ethics: {
    title: "কোড অব এথিক্স",
    subtitle: "সাংবাদিকতার নৈতিক মানদণ্ড",
    body: [
      `আমরা বস্তুনিষ্ঠতা, নিরপেক্ষতা, একাধিক নির্ভরযোগ্য সূত্র থেকে তথ্য যাচাই এবং মানবাধিকারের প্রতি পূর্ণ শ্রদ্ধা রেখে সংবাদ পরিবেশন করি।`,
    ],
  },
};

export async function generateMetadata({ params }) {
  const { section } = await params;
  const page = PAGES[section];
  if (!page) return { title: "পৃষ্ঠা পাওয়া যায়নি" };
  const canonical = `${SITE_URL}/${section}`;
  return {
    title: page.title,
    description: page.body[0],
    alternates: { canonical },
  };
}

export default async function InfoSectionPage({ params }) {
  const { section } = await params;
  const page = PAGES[section];
  if (!page) notFound();

  const boardMembers =
    section === "about" ? await getEditorialBoard() : [];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "প্রচ্ছদ", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: page.title, item: `${SITE_URL}/${section}` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <Header />
      <main className="flex-1 site-container py-10 max-w-4xl">
        <div className="rounded-xl border border-[#e2e6e2] dark:border-[#24303e] border-t-4 border-t-[#167A37] bg-white dark:bg-[#121a23] p-6 sm:p-10 shadow-xs">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
            {page.subtitle}
          </p>
          <h1 className="mt-2 font-display-bn text-3xl sm:text-4xl font-black text-[#111827] dark:text-white">
            {page.title}
          </h1>
          <div className="mt-6 space-y-4 text-base sm:text-[17px] leading-relaxed text-[#374151] dark:text-gray-200">
            {page.body.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          {boardMembers.length > 0 && (
            <section
              aria-label="সম্পাদকমণ্ডলী"
              className="mt-8 pt-6 border-t border-[#e2e6e2] dark:border-[#24303e]"
            >
              <h2 className="font-display-bn text-xl font-extrabold text-[#167A37] dark:text-[#4ade80] mb-4">
                সম্পাদকমণ্ডলী (Editorial Board)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {boardMembers.map((m) => (
                  <div
                    key={m.id || m.name}
                    className="rounded-lg border border-[#e2e6e2] dark:border-[#24303e] bg-[#faf9f5] dark:bg-[#17212c] p-4"
                  >
                    {m.role && (
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#DC2626]">
                        {m.role}
                      </span>
                    )}
                    <h3 className="font-display-bn text-base font-bold text-[#111827] dark:text-white mt-0.5">
                      {m.name}
                    </h3>
                    {m.title && (
                      <p className="text-xs font-semibold text-[#167A37] dark:text-[#4ade80]">
                        {m.title}
                      </p>
                    )}
                    {(m.org || m.extra) && (
                      <p className="mt-1 text-xs text-[#4b5563] dark:text-gray-400">
                        {[m.org, m.extra].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="mt-8 pt-6 border-t border-[#e2e6e2] dark:border-[#24303e]">
            <Link
              href="/"
              className="inline-flex items-center rounded-md bg-[#167A37] px-4 py-2 text-sm font-bold text-white hover:bg-[#0F5C28] transition-colors"
            >
              প্রচ্ছদে ফিরে যান
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
