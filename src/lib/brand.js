export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://padma-news.vercel.app")
).replace(/\/+$/, "");

export const BRAND = {
  name: "PADMA NEWS",
  shortName: "PADMA",
  banglaName: "পদ্মা নিউজ",
  domainLabel: "padmanews24.com",
  tagline: "তথ্যনির্ভর দ্রুত ও নির্ভীক অনলাইন সংবাদপত্র",
  description:
    "পদ্মা নিউজ (PADMA NEWS) — বাংলাদেশের সর্বশেষ জাতীয়, রাজনীতি, অর্থনীতি, আন্তর্জাতিক, খেলা, বিনোদন, প্রযুক্তি ও জেলা সংবাদের নির্ভরযোগ্য অনলাইন নিউজ পোর্টাল।",
  publisher: "পদ্মা নিউজ মিডিয়া লিমিটেড",
  editorName: "সম্পাদকমণ্ডলী, পদ্মা নিউজ",
  address: "ঢাকা, বাংলাদেশ",
  email: "editor@padmanews24.com",
  logoPath: "/images/padma-news-logo.png",
  emblemPath: "/images/padma-icon.png",
  ogImagePath: "/images/padma-og.png",
  accent: "#167A37",
  accentDark: "#0F5C28",
  crimson: "#DC2626",
  orange: "#EA580C",
};

export const PILLARS = {
  green: { accent: "#167A37", badgeBg: "#167A37", label: "মূল সংবাদ" },
  red: { accent: "#DC2626", badgeBg: "#DC2626", label: "বিশেষ" },
  orange: { accent: "#EA580C", badgeBg: "#EA580C", label: "জনপ্রিয়" },
  slate: { accent: "#1E293B", badgeBg: "#1E293B", label: "বিশ্লেষণ" },
};

const SLUG_PILLARS = {
  latest: "red",
  breaking: "red",
  bangladesh: "green",
  national: "green",
  "jela-songbad": "green",
  country: "green",
  politics: "green",
  sports: "green",
  sport: "green",
  culture: "green",
  entertainment: "green",
  business: "green",
  world: "slate",
  opinion: "green",
  tech: "green",
  lifestyle: "green",
  crime: "red",
};

export function getPillar(slug) {
  const key = SLUG_PILLARS[String(slug || "").toLowerCase()] || "green";
  return PILLARS[key] || PILLARS.green;
}

export function categoryDisplayName(slug, fallbackName = "সংবাদ") {
  if (fallbackName && String(fallbackName).trim()) {
    return String(fallbackName).trim();
  }
  const map = {
    latest: "সর্বশেষ",
    bangladesh: "বাংলাদেশ",
    politics: "রাজনীতি",
    "jela-songbad": "জেলা সংবাদ",
    world: "আন্তর্জাতিক",
    business: "অর্থনীতি",
    sports: "খেলা",
    culture: "বিনোদন",
    opinion: "মতামত",
    tech: "প্রযুক্তি",
    lifestyle: "জীবনযাপন",
    crime: "অপরাধ",
    photostory: "ছবি",
    tube: "ভিডিও",
    newstoday: "আজকের সংবাদ",
    archive: "আর্কাইভ",
  };
  return map[String(slug || "").toLowerCase()] || "সংবাদ";
}

export function toBanglaDigits(value) {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(value ?? "").replace(/\d/g, (d) => bn[Number(d)]);
}

export function formatPadmaUtilityDate(now = new Date()) {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      timeZone: "Asia/Dhaka",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
  } catch {
    return "";
  }
}

export function formatRelativeBanglaTime(isoString) {
  if (!isoString) return "";
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return "";
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return "এইমাত্র";
  if (diffMin < 60) return `${toBanglaDigits(diffMin)} মিনিট আগে`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${toBanglaDigits(diffHours)} ঘণ্টা আগে`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 7) return `${toBanglaDigits(diffDays)} দিন আগে`;
  return new Date(ts).toLocaleDateString("bn-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "long",
  });
}

export function formatBanglaDateTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      timeZone: "Asia/Dhaka",
      dateStyle: "full",
      timeStyle: "short",
    }).format(d);
  } catch {
    return d.toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka" });
  }
}
