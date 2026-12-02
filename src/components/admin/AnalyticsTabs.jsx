"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin/analytics", label: "Overview" },
  { href: "/admin/analytics/articles", label: "Top Articles" },
  { href: "/admin/analytics/reporters", label: "Correspondents" },
  { href: "/admin/analytics/referrers", label: "Traffic Sources" },
  { href: "/admin/analytics/categories", label: "Section Performance" },
];

export function AnalyticsTabs() {
  const pathname = usePathname();

  return (
    <div className="flex gap-2 mb-6 border-b overflow-x-auto text-xs">
      {TABS.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`px-4 py-2 border-b-2 -mb-px whitespace-nowrap transition-colors ${
              active
                ? "border-[#167A37] text-[#167A37] font-bold"
                : "border-transparent text-neutral-600 hover:text-neutral-900"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
