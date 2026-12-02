"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Printer, Bookmark, Check, Minus, Plus, Copy, Mail, Send } from "lucide-react";
import { FacebookIcon, LinkedInIcon, TwitterIcon, WhatsAppIcon } from "./common/SocialIcons";

function subscribe(callback) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function ShareArrowIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M14 5v4.06C7.61 9.57 4.1 13.73 3 19c2.5-3.44 6.17-5.08 11-5.08V18l7-6.5L14 5z" />
    </svg>
  );
}

export default function ArticleTools({ id, title }) {
  const saved = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(`saved-${id}`) === "true",
    () => false
  );
  const [status, setStatus] = useState("");
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!shareMenuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShareMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setShareMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [shareMenuOpen]);

  function resize(delta) {
    const body = document.querySelector(".journal-article-body, .prose");
    if (!body) return;
    const current = parseFloat(getComputedStyle(body).fontSize);
    const next = Math.min(28, Math.max(16, current + delta));
    body.style.setProperty("font-size", `${next}px`);
  }

  async function handleShareClick() {
    const currentUrl = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: title, url: currentUrl });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    setShareMenuOpen((prev) => !prev);
  }

  async function copyCurrentLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setStatus("লিংক কপি হয়েছে");
      setShareMenuOpen(false);
      setTimeout(() => setStatus(""), 2500);
    } catch {
      setStatus("লিংক কপি করা যায়নি");
      setTimeout(() => setStatus(""), 2500);
    }
  }

  function save() {
    localStorage.setItem(`saved-${id}`, String(!saved));
    window.dispatchEvent(new Event("storage"));
    setStatus(!saved ? "সংবাদটি সংরক্ষিত হয়েছে" : "সংরক্ষণ থেকে সরানো হয়েছে");
    setTimeout(() => setStatus(""), 2500);
  }

  const url = useSyncExternalStore(
    subscribe,
    () => window.location.href,
    () => ""
  );

  const btnClass =
    "h-8 w-8 rounded-full border border-[#e2e0d8] dark:border-[#24303e] bg-white dark:bg-[#17212c] flex items-center justify-center text-[#374151] dark:text-gray-200 hover:border-[#167A37] hover:text-[#167A37] dark:hover:text-[#34D399] transition-colors";

  const shareTargets = [
    {
      label: "Facebook-এ শেয়ার",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      Icon: FacebookIcon,
      color: "text-[#1877F2]",
    },
    {
      label: "WhatsApp-এ শেয়ার",
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} ${url}`)}`,
      Icon: WhatsAppIcon,
      color: "text-[#25D366]",
    },
    {
      label: "X (Twitter)-এ শেয়ার",
      href: `https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      Icon: TwitterIcon,
      color: "text-[#111827] dark:text-white",
    },
    {
      label: "LinkedIn-এ শেয়ার",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      Icon: LinkedInIcon,
      color: "text-[#0A66C2]",
    },
    {
      label: "Telegram-এ শেয়ার",
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      Icon: Send,
      color: "text-[#0088CC]",
    },
    {
      label: "ইমেইলে শেয়ার",
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\n\n${url}`)}`,
      Icon: Mail,
      color: "text-[#D91C32]",
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5 relative no-print">
      <a
        className={btnClass}
        aria-label="ফেসবুকে শেয়ার"
        target="_blank"
        rel="noopener noreferrer"
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        title="ফেসবুকে শেয়ার"
      >
        <FacebookIcon size={15} />
      </a>
      <a
        className={btnClass}
        aria-label="X-এ শেয়ার"
        target="_blank"
        rel="noopener noreferrer"
        href={`https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}
        title="X-এ শেয়ার"
      >
        <TwitterIcon size={14} />
      </a>
      <a
        className={btnClass}
        aria-label="হোয়াটসঅ্যাপে শেয়ার"
        target="_blank"
        rel="noopener noreferrer"
        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(title + " " + url)}`}
        title="হোয়াটসঅ্যাপে শেয়ার"
      >
        <WhatsAppIcon size={15} />
      </a>

      {/* Client-requested Soft-Pink Circle with Bold Crimson Curved Forward-Share Arrow */}
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={handleShareClick}
          aria-label="সংবাদ শেয়ার করুন"
          aria-expanded={shareMenuOpen}
          title="সংবাদ শেয়ার করুন"
          className="h-8 w-8 rounded-full bg-[#FFE0E4] dark:bg-[#DC2626]/25 text-[#D60000] dark:text-[#FF5A6E] flex items-center justify-center hover:bg-[#D60000] hover:text-white transition-all shadow-2xs hover:scale-105"
        >
          <ShareArrowIcon size={16} />
        </button>

        {shareMenuOpen && (
          <div
            role="menu"
            aria-label="শেয়ার করার মাধ্যম"
            className="absolute right-0 mt-2 z-50 w-52 rounded-xl border border-[#e2e0d8] dark:border-[#24303e] bg-white dark:bg-[#121a23] p-1.5 shadow-xl"
          >
            <p className="px-2.5 py-1.5 text-[11px] font-extrabold text-[#6b7280] dark:text-gray-400 border-b border-[#f0eee6] dark:border-[#1e293b]">
              সংবাদটি শেয়ার করুন
            </p>
            <div className="py-1 space-y-0.5">
              {shareTargets.map(({ label, href, Icon, color }) => (
                <a
                  key={label}
                  role="menuitem"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShareMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-bold text-[#1f2937] dark:text-gray-200 hover:bg-[#faf9f5] dark:hover:bg-[#17212c] transition-colors"
                >
                  <span className={color}>
                    <Icon size={15} />
                  </span>
                  <span>{label}</span>
                </a>
              ))}
              <button
                type="button"
                role="menuitem"
                onClick={copyCurrentLink}
                className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-bold text-[#167A37] dark:text-[#34D399] hover:bg-[#ECFDF5] dark:hover:bg-[#167A37]/20 transition-colors border-t border-[#f0eee6] dark:border-[#1e293b] mt-1 pt-2"
              >
                <Copy size={14} />
                <span>লিংক কপি করুন</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 pl-1.5 ml-0.5 border-l border-[#e2e0d8] dark:border-[#24303e]">
        <button
          type="button"
          className={btnClass}
          aria-label="ফন্ট বড় করুন"
          onClick={() => resize(2)}
          title="ফন্ট বড় করুন"
        >
          <Plus size={14} />
        </button>
        <button
          type="button"
          className={btnClass}
          aria-label="ফন্ট ছোট করুন"
          onClick={() => resize(-2)}
          title="ফন্ট ছোট করুন"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          className={`${btnClass} ${saved ? "!bg-[#167A37] !text-white !border-[#167A37]" : ""}`}
          aria-label={saved ? "সংরক্ষিত" : "সংরক্ষণ করুন"}
          aria-pressed={saved}
          onClick={save}
          title={saved ? "সংরক্ষিত" : "সংরক্ষণ করুন"}
        >
          {saved ? <Check size={14} /> : <Bookmark size={14} />}
        </button>
        <button
          type="button"
          className={btnClass}
          aria-label="প্রিন্ট করুন"
          onClick={() => window.print()}
          title="প্রিন্ট করুন"
        >
          <Printer size={14} />
        </button>
      </div>

      {status && (
        <span
          role="status"
          className="ml-2 rounded-full bg-[#167A37] px-2.5 py-0.5 text-[11px] font-bold text-white"
        >
          {status}
        </span>
      )}
    </div>
  );
}
