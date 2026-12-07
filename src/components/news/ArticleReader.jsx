"use client";

import { useEffect, useRef, useState } from "react";
import {
  Headphones,
  Play,
  Pause,
  Sparkles,
  ChevronDown,
  Check,
  Volume2,
  RotateCcw,
} from "lucide-react";
import { inferReferrerType, plainParagraphs, safeUrl } from "@/lib/news-format";
import { toBanglaDigits } from "@/lib/brand";

export function formatTime(value) {
  if (!Number.isFinite(value) || value < 0) return "00:00";
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(
    Math.floor(value % 60)
  ).padStart(2, "0")}`;
}

/**
 * 100% Backend-Compatible Bangla Audio Reader + AI Summary Studio Box.
 * - Tracks browser article view via POST /api/news/articles/{slug}/view
 * - Polls GET /api/news/articles/{slug} every 15s (max 12x) while audio_status is PENDING/RUNNING
 * - Renders collapsible AI summary under "সংবাদটি এক নজরে" without fabricating content
 */
export default function ArticleReader({
  id,
  audioUrl,
  audioStatus,
  audioDelayed,
  summary,
}) {
  const [media, setMedia] = useState({
    url: audioUrl,
    status: audioStatus,
    delayed: audioDelayed,
  });
  const [aiSummary, setAiSummary] = useState(summary);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(true);
  const audio = useRef(null);

  const url = safeUrl(media.url);
  const pending = ["PENDING", "RUNNING"].includes(media.status);
  const points = plainParagraphs(aiSummary)
    .join(" ")
    .split(/(?<=[.।!?])\s+|\n+/)
    .map((p) => p.replace(/^[•\-\s]+/, "").trim())
    .filter(Boolean);

  useEffect(() => {
    const controller = new AbortController();
    const referrerUrl = document.referrer || "";
    const referrer = inferReferrerType(referrerUrl);
    fetch(`/api/news/articles/${encodeURIComponent(id)}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        referrer,
        ...(referrerUrl ? { referrer_url: referrerUrl } : {}),
      }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!pending || url) return;
    let attempts = 0;
    const controller = new AbortController();
    const timer = setInterval(async () => {
      if (++attempts >= 12) clearInterval(timer);
      try {
        const response = await fetch(`/api/news/articles/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        setMedia({
          url: safeUrl(data.audio_file_url),
          status: data.audio_status,
          delayed: data.audio_is_delayed,
        });
        if (data.ai_summary) {
          setAiSummary(data.ai_summary);
        }
      } catch {
        /* Keep readable article unaffected while polling */
      }
    }, 15000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [id, pending, url]);

  async function toggle() {
    if (!audio.current || !url) return;
    if (playing) {
      audio.current.pause();
    } else {
      setError("");
      try {
        await audio.current.play();
      } catch {
        setError("অডিও চালু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
      }
    }
  }

  function seek(value) {
    if (!audio.current || !duration) return;
    const next = Math.min(duration, Math.max(0, Number(value)));
    audio.current.currentTime = next;
    setCurrent(next);
  }

  function cycleSpeed() {
    const speeds = [1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(next);
    if (audio.current) audio.current.playbackRate = next;
  }

  const audioStatusText =
    error ||
    (playing
      ? "অডিও সংবাদ চলছে…"
      : url
      ? "সম্পূর্ণ সংবাদ শুনতে প্লে বাটনে ক্লিক করুন"
      : pending
      ? media.delayed
        ? "অডিও তৈরি হতে স্বাভাবিকের চেয়ে কিছুটা বেশি সময় লাগছে।"
        : "এই সংবাদের অডিও তৈরি হচ্ছে…"
      : media.status === "FAILED"
      ? "অডিও সংস্করণটি এই মুহূর্তে উপলব্ধ নয়।"
      : "এই সংবাদের অডিও সংস্করণ এখনো প্রকাশিত হয়নি।");

  return (
    <div className="my-7 space-y-4 no-print">
      {/* Audio News Studio Bar (Bangladesh Flag Green + Crimson Accent) */}
      <section
        aria-label="অডিও সংবাদ"
        className="rounded-xl border border-[#167A37] bg-gradient-to-r from-[#022C22] via-[#0F5C28] to-[#022C22] text-white p-4 sm:p-5 shadow-sm"
      >
        {url && (
          <audio
            ref={audio}
            src={url}
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={() => setCurrent(audio.current?.currentTime || 0)}
            onLoadedMetadata={() =>
              setDuration(
                Number.isFinite(audio.current?.duration) ? audio.current.duration : 0
              )
            }
            onEnded={() => setPlaying(false)}
            onError={() => {
              setPlaying(false);
              setError("অডিও লোড করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।");
            }}
          />
        )}

        <div className="flex items-center justify-between text-xs text-[#A7F3D0] pb-3 border-b border-white/15">
          <span className="inline-flex items-center gap-1.5 font-extrabold tracking-wide">
            <Headphones className="h-4 w-4 text-[#FFE500]" />
            অডিও সংস্করণ
          </span>
          <span className="text-white/75">পড়ার পাশাপাশি শুনুন</span>
        </div>

        <div className="mt-3.5 flex items-center gap-3.5">
          <button
            type="button"
            onClick={toggle}
            disabled={!url}
            aria-label={playing ? "অডিও বিরতি" : "অডিও শুনুন"}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-md transition hover:scale-105 hover:bg-[#dc2626] disabled:opacity-40"
          >
            {playing ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-extrabold text-white">সংবাদটি শুনুন</h2>
            <p role="status" className="text-xs sm:text-sm text-white/80 mt-0.5">
              {audioStatusText}
            </p>
          </div>

          <button
            type="button"
            onClick={cycleSpeed}
            disabled={!url}
            aria-label={`অডিও গতি পরিবর্তন করুন, বর্তমান ${speed}x`}
            className="rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-extrabold text-[#FFE500] hover:bg-white/20 disabled:opacity-40"
          >
            {toBanglaDigits(speed)}×
          </button>
        </div>

        {url && (
          <div className="mt-4 flex items-center gap-3 text-xs text-white/85">
            <button
              type="button"
              aria-label="১০ সেকেন্ড পেছনে যান"
              onClick={() => seek(current - 10)}
              disabled={!duration}
              className="p-1 text-white/80 hover:text-[#FFE500] disabled:opacity-40"
              title="১০ সেকেন্ড পেছনে"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <span className="font-mono tabular-nums">{formatTime(current)}</span>
            <input
              type="range"
              aria-label="অডিও অগ্রগতি"
              min="0"
              max={duration || 1}
              step="0.1"
              value={Math.min(current, duration || 1)}
              disabled={!duration}
              onChange={(e) => seek(e.target.value)}
              className="polymath-range flex-1"
            />
            <span className="font-mono tabular-nums">{formatTime(duration)}</span>
            <Volume2 className="h-4 w-4 text-[#A7F3D0]" aria-hidden="true" />
          </div>
        )}
      </section>

      {/* Collapsible AI Summary Card — সংবাদটি এক নজরে */}
      <section
        aria-label="সংবাদটি এক নজরে"
        className="rounded-xl border border-[#e2e0d8] dark:border-[#24303e] border-l-4 border-l-[#167A37] bg-[#ECFDF5]/60 dark:bg-[#121a23] overflow-hidden"
      >
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="article-ai-points"
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-[#ECFDF5] dark:hover:bg-[#17212c] transition-colors"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#167A37] text-[#FFE500]">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#167A37] dark:text-[#34D399]">
                AI সারসংক্ষেপ
              </span>
              <span className="block font-display-bn text-base sm:text-lg font-extrabold text-[#111827] dark:text-white">
                সংবাদটি এক নজরে
              </span>
            </span>
          </span>
          <ChevronDown
            className={`h-5 w-5 text-[#167A37] dark:text-[#34D399] transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {expanded && (
          <div
            id="article-ai-points"
            className="px-4 sm:px-5 pb-4 pt-1 border-t border-[#d1fae5] dark:border-[#24303e]"
          >
            {points.length > 0 ? (
              <ul className="space-y-2.5 pt-2">
                {points.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[15px] leading-relaxed text-[#1f2937] dark:text-gray-200"
                  >
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#167A37] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pt-2 text-sm text-[#4b5563] dark:text-gray-400">
                এই সংবাদের জন্য AI সারসংক্ষেপ এখনো যুক্ত করা হয়নি।
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
