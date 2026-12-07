"use client";

import { useEffect, useState } from "react";
import Link from "@/lib/router";
import { ArrowUp, Mail, MapPin, ShieldCheck } from "lucide-react";
import { BRAND, SITE_URL } from "@/lib/brand";
import { FacebookIcon, YouTubeIcon, TwitterIcon } from "@/components/common/SocialIcons";

const FOOTER_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Advertisement", href: "/advertise" },
  { label: "Privacy & Policies", href: "/privacy" },
  { label: "Cookies Policy", href: "/cookies" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "DMCA", href: "/dmca" },
  { label: "Sitemap", href: "/sitemap-page" },
];

export default function Footer() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="mt-12 border-t-[3px] border-t-[#DC2626] bg-[#167A37] text-white">
      <div className="site-container py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Link
            href="/"
            className="inline-block rounded-md bg-white px-3.5 py-2 shadow-sm shrink-0 hover:shadow-md transition-shadow"
          >
            <img
              src={BRAND.logoPath}
              alt={`${BRAND.name} (${BRAND.banglaName})`}
              className="h-11 w-auto object-contain"
            />
          </Link>

          <div className="space-y-1 text-xs sm:text-[13px] text-white/95">
            <p className="font-bold text-sm tracking-wide">
              {BRAND.editorName} · {BRAND.publisher}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 opacity-90">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#bbf7d0]" />
                <span>{BRAND.address}</span>
              </span>
              <span className="opacity-50">|</span>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-1 hover:underline"
              >
                <Mail className="h-3.5 w-3.5 text-[#bbf7d0]" />
                <span>{BRAND.email}</span>
              </a>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 rounded bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>এডিটরিয়াল ডেস্ক</span>
          </Link>
          <Link
            href="/rss.xml"
            className="rounded bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold transition-colors"
          >
            RSS
          </Link>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE_URL)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#167A37] hover:bg-[#DC2626] hover:text-white transition-colors"
          >
            <FacebookIcon className="h-3.5 w-3.5" />
          </a>
          <Link
            href="/tube"
            aria-label="ভিডিও"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#DC2626] hover:bg-[#DC2626] hover:text-white transition-colors"
          >
            <YouTubeIcon className="h-4 w-4" />
          </Link>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(BRAND.banglaName)}&url=${encodeURIComponent(SITE_URL)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#167A37] hover:bg-[#111827] hover:text-white transition-colors"
          >
            <TwitterIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Bottom Dark Forest Green Bar */}
      <div className="bg-[#0F5C28] border-t border-white/15">
        <div className="site-container py-3.5 flex flex-col md:flex-row items-center justify-between gap-3 text-[12px] text-white/90">
          <p className="font-medium">
            © সর্বস্বত্ব সংরক্ষিত ২০২৬ · {BRAND.banglaName} ({BRAND.name})
          </p>

          <nav aria-label="ফুটার লিংক" className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white hover:underline transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Floating Scroll-to-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="উপরে ফিরে যান"
        className={`fixed bottom-16 right-4 z-30 flex h-9 w-9 items-center justify-center rounded-md bg-[#167A37] hover:bg-[#DC2626] text-white shadow-lg ring-1 ring-white/25 transition-all duration-200 ${
          showTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </footer>
  );
}
