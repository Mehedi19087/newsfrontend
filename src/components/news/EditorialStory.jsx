"use client";

import { useState } from "react";
import Link from "@/lib/router";
import { Play, Headphones, Clock } from "lucide-react";
import {
  BRAND,
  categoryDisplayName,
  formatRelativeBanglaTime,
  getPillar,
} from "@/lib/brand";

function StoryThumb({ src, alt, priority = false, className = "" }) {
  const [failed, setFailed] = useState(false);
  const effectiveSrc = !failed && src ? src : BRAND.ogImagePath;

  return (
    <div
      className={`relative aspect-[1200/650] w-full overflow-hidden bg-[#f2f5f2] dark:bg-[#17212c] ${className}`}
    >
      <img
        src={effectiveSrc}
        alt={alt}
        width={1200}
        height={650}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        onError={() => setFailed(true)}
        className="h-full w-full max-w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

export default function EditorialStory({
  story,
  variant = "default",
  summary = false,
  priority = false,
}) {
  if (!story) return null;
  const href = `/news/${encodeURIComponent(story.id)}`;
  const pillar = getPillar(story.category);
  const displayCategory = categoryDisplayName(
    story.category,
    story.categoryLabel
  );
  const timeText =
    formatRelativeBanglaTime(story.publishedISO) || story.publishedAt;

  // 1. Main Hero Lead (Big Image + Headline + Excerpt)
  if (variant === "lead") {
    return (
      <article className="group">
        <Link href={href} className="block">
          <div className="relative overflow-hidden rounded-sm">
            <StoryThumb src={story.image} alt={story.title} priority={priority} />
            {(story.videoUrl || story.audioUrl) && (
              <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
                {story.videoUrl && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold text-white shadow">
                    <Play className="h-2.5 w-2.5 fill-current" /> ভিডিও
                  </span>
                )}
                {story.audioUrl && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#167A37] px-2 py-0.5 text-[10px] font-bold text-white shadow">
                    <Headphones className="h-2.5 w-2.5" /> অডিও
                  </span>
                )}
              </div>
            )}
          </div>
          <h2 className="mt-2.5 font-display-bn text-xl sm:text-[23px] font-extrabold leading-snug text-[#111827] dark:text-white group-hover:text-[#167A37] dark:group-hover:text-[#4ade80] transition-colors">
            {story.title}
          </h2>
          {summary && story.subtitle && (
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4b5563] dark:text-gray-300 line-clamp-3">
              {story.subtitle}
            </p>
          )}
          <span className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#167A37] dark:text-[#4ade80]">
            <span>{displayCategory}</span>
            {timeText && <span className="text-[#6b7280] dark:text-gray-400 font-normal">· {timeText}</span>}
          </span>
        </Link>
      </article>
    );
  }

  // 2. Hero Sub-Lead below main lead (Headline + Excerpt, clean border divider)
  if (variant === "sublead") {
    return (
      <article className="group pt-3 border-t border-[#e2e6e2] dark:border-[#24303e]">
        <Link href={href} className="block">
          <h3 className="font-display-bn text-[17px] font-extrabold leading-snug text-[#111827] dark:text-white group-hover:text-[#167A37] dark:group-hover:text-[#4ade80] transition-colors">
            {story.title}
          </h3>
          {story.subtitle && (
            <p className="mt-1 text-[13px] leading-relaxed text-[#4b5563] dark:text-gray-300 line-clamp-3">
              {story.subtitle}
            </p>
          )}
          <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#167A37] dark:text-[#4ade80]">
            <span>{displayCategory}</span>
            {timeText && <span className="text-[#6b7280] dark:text-gray-400 font-normal">· {timeText}</span>}
          </span>
        </Link>
      </article>
    );
  }

  // 3. Compact Horizontal Thumbnail Row (Used in Hero middle, 1+5 right, Sidebars)
  if (variant === "compactThumb") {
    return (
      <article className="group py-2 first:pt-0 last:pb-0">
        <Link href={href} className="flex items-start gap-2.5">
          <div className="w-[88px] shrink-0 overflow-hidden rounded-xs">
            <StoryThumb src={story.image} alt={story.title} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display-bn text-[13.5px] font-bold leading-snug text-[#111827] dark:text-gray-100 group-hover:text-[#167A37] dark:group-hover:text-[#4ade80] line-clamp-3 transition-colors">
              {story.title}
            </h3>
          </div>
        </Link>
      </article>
    );
  }

  // 4. Horizontal Row with Category + Time (Archive / Search / Section fallback)
  if (variant === "horizontal") {
    return (
      <article className="group py-3 first:pt-0 last:pb-0">
        <Link href={href} className="flex items-start gap-3">
          <div className="w-28 sm:w-32 shrink-0 overflow-hidden rounded">
            <StoryThumb src={story.image} alt={story.title} />
          </div>
          <div className="min-w-0 flex-1">
            <span
              className="text-[11px] font-bold"
              style={{ color: pillar.accent }}
            >
              {displayCategory}
            </span>
            <h3 className="mt-0.5 font-display-bn text-[15px] font-bold leading-snug text-[#111827] dark:text-gray-100 group-hover:text-[#167A37] dark:group-hover:text-[#4ade80] line-clamp-2 transition-colors">
              {story.title}
            </h3>
            {timeText && (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-[#6b7280] dark:text-gray-400">
                <Clock className="h-3 w-3" />
                <span>{timeText}</span>
              </p>
            )}
          </div>
        </Link>
      </article>
    );
  }

  // 5. Compact Text-Only Headline Row
  if (variant === "compact") {
    return (
      <article className="group py-2 first:pt-0 last:pb-0">
        <Link href={href} className="block">
          <h3 className="font-display-bn text-[14px] font-bold leading-snug text-[#111827] dark:text-gray-100 group-hover:text-[#167A37] dark:group-hover:text-[#4ade80] line-clamp-2 transition-colors">
            {story.title}
          </h3>
          {timeText && (
            <span className="mt-1 block text-[11px] text-[#6b7280] dark:text-gray-400">
              {timeText}
            </span>
          )}
        </Link>
      </article>
    );
  }

  // 6. Standard Grid Card (3-col Photo Cards + Category Archives)
  return (
    <article className="group flex flex-col">
      <Link href={href} className="block flex-1">
        <div className="relative overflow-hidden rounded-xs">
          <StoryThumb src={story.image} alt={story.title} priority={priority} />
          {story.videoUrl && (
            <span className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#DC2626] text-white shadow">
              <Play className="h-3.5 w-3.5 fill-current" />
            </span>
          )}
        </div>
        <h3 className="mt-2 font-display-bn text-[14.5px] sm:text-[15px] font-bold leading-snug text-[#111827] dark:text-gray-100 group-hover:text-[#167A37] dark:group-hover:text-[#4ade80] line-clamp-2 transition-colors">
          {story.title}
        </h3>
        {summary && story.subtitle && (
          <p className="mt-1 text-[13px] leading-relaxed text-[#4b5563] dark:text-gray-300 line-clamp-2">
            {story.subtitle}
          </p>
        )}
        {timeText && (
          <p className="mt-1 flex items-center gap-1 text-[11px] text-[#6b7280] dark:text-gray-400">
            <Clock className="h-3 w-3 shrink-0 text-[#167A37] dark:text-[#4ade80]" />
            <span>{timeText}</span>
          </p>
        )}
      </Link>
    </article>
  );
}
