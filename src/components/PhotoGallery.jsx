"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { toBanglaDigits } from "@/lib/brand";

export default function PhotoGallery({ photos = [], title }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = photos.length;

  useEffect(() => {
    if (!playing || total < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % total), 4000);
    return () => clearInterval(timer);
  }, [playing, total]);

  const photo = photos[index];
  if (!photo) return null;

  const src = typeof photo === "string" ? photo : photo.url || photo.src || photo.image;

  return (
    <div className="rounded-xl overflow-hidden border border-[#e2e0d8] dark:border-[#24303e] bg-[#0F172A] text-white shadow-sm">
      <div className="relative aspect-[1200/650] overflow-hidden bg-black">
        <img
          src={src}
          alt={photo.caption || title}
          width={1200}
          height={650}
          className="h-full w-full object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 py-3">
          <span aria-live="polite" className="text-xs font-extrabold text-[#FFE500]">
            {toBanglaDigits(index + 1)} / {toBanglaDigits(total)}
          </span>
          {total > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="পূর্ববর্তী ছবি"
                onClick={() => setIndex((index - 1 + total) % total)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-[#167A37] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={playing ? "স্লাইডশো থামান" : "স্লাইডশো চালান"}
                onClick={() => setPlaying(!playing)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DC2626] text-white"
              >
                {playing ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                aria-label="পরবর্তী ছবি"
                onClick={() => setIndex((index + 1) % total)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-[#167A37] transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="px-5 py-3 text-sm text-white/90 border-t border-white/10">
        {photo.caption || title}
      </p>

      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto px-5 pb-4 no-scrollbar">
          {photos.map((p, i) => (
            <button
              key={i}
              type="button"
              aria-label={`ছবি ${toBanglaDigits(i + 1)}`}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
              className={`h-14 w-24 shrink-0 overflow-hidden rounded border-2 transition ${
                index === i
                  ? "border-[#DC2626] opacity-100"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={typeof p === "string" ? p : p.url || p.src || p.image}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
