"use client";

import { useState, useRef } from "react";
import Link from "@/lib/router";
import { Play, Pause, Volume2, VolumeX, Headphones, Film } from "lucide-react";
import VideoPlayer from "@/components/news/VideoPlayer";
import { toBanglaDigits } from "@/lib/brand";

export default function HeroMultimediaSidebar({ articles = [] }) {
  const [tab, setTab] = useState("latest");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);

  const videoStory = articles.find((a) => a.videoUrl);
  const audioStory = articles.find((a) => a.audioUrl);
  const spotlight = videoStory || articles[0];

  const popularList = (() => {
    const withViews = articles.filter(
      (a) => typeof a.views === "number" && a.views > 0
    );
    if (withViews.length > 0) {
      return [...withViews]
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 5);
    }
    return articles.slice(1, 6);
  })();

  const selectedList = (() => {
    const breaking = articles.filter((a) => a.isLive);
    if (breaking.length > 0) return breaking.slice(0, 5);
    return articles.slice(6, 11);
  })();

  const activeList =
    tab === "latest"
      ? articles.slice(0, 5)
      : tab === "popular"
      ? popularList
      : selectedList;

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.play().catch(() => {});
      setPlaying(true);
    } else {
      audioRef.current.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !audioRef.current.muted;
    setMuted(audioRef.current.muted);
  };

  return (
    <aside className="space-y-2.5">
      {/* 1. Video / Live Multimedia Slot (Purely API-backed) */}
      <div className="overflow-hidden rounded-xs border border-[#d1dbd1] dark:border-[#24303e] bg-black">
        {videoStory ? (
          <VideoPlayer url={videoStory.videoUrl} title={videoStory.title} />
        ) : spotlight ? (
          <Link
            href={`/news/${encodeURIComponent(spotlight.id)}`}
            className="group relative block aspect-[1200/650] overflow-hidden bg-[#111827]"
          >
            {spotlight.image && (
              <img
                src={spotlight.image}
                alt={spotlight.title}
                className="h-full w-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-300"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/40" />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
              <span className="flex h-11 w-14 items-center justify-center rounded-xl bg-[#DC2626] text-white shadow-lg group-hover:scale-110 transition-transform">
                <Film className="h-5 w-5" />
              </span>
              <p className="mt-2 font-display-bn text-xs font-bold text-white line-clamp-2 max-w-[90%]">
                {spotlight.title}
              </p>
            </div>
          </Link>
        ) : null}
      </div>

      {/* 2. Audio Bulletin Bar (Driven exclusively by real API audio_file_url) */}
      <div className="rounded-xs border border-[#ead4c4] dark:border-[#334155] bg-[#FDF1E8] dark:bg-[#1a232d] px-3 py-2">
        {audioStory ? (
          <div>
            <audio
              ref={audioRef}
              src={audioStory.audioUrl}
              onEnded={() => setPlaying(false)}
              preload="none"
            />
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#167A37] dark:text-[#4ade80]">
              <Headphones className="h-4 w-4 text-[#DC2626]" />
              <Link
                href={`/news/${encodeURIComponent(audioStory.id)}`}
                className="truncate hover:underline"
              >
                অডিও সংবাদ · {audioStory.title}
              </Link>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={playing ? "বিরতি" : "শুনুন"}
                className="flex h-7 w-7 items-center justify-center rounded bg-[#167A37] text-white"
              >
                {playing ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
              </button>
              <div className="h-1.5 flex-1 rounded-full bg-[#e5d5c8] dark:bg-[#334155]" />
              <button
                type="button"
                onClick={toggleMute}
                aria-label="ভলিউম"
                className="text-[#4b5563] dark:text-gray-300"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0 font-bold text-[#7c2d12] dark:text-amber-200">
              <Headphones className="h-4 w-4 shrink-0 text-[#DC2626]" />
              <span className="truncate">অডিও সংবাদ বুলেটিন</span>
            </div>
            <Link
              href={
                spotlight
                  ? `/news/${encodeURIComponent(spotlight.id)}`
                  : "/archive"
              }
              className="shrink-0 font-bold text-[#167A37] dark:text-[#4ade80] hover:underline"
            >
              সংবাদ পড়ুন →
            </Link>
          </div>
        )}
      </div>

      {/* 3. Classic 3-Tab Box (সর্বশেষ | সর্বাধিক পঠিত | নির্বাচিত) */}
      <div className="rounded-xs overflow-hidden shadow-2xs border border-[#d8e0d8] dark:border-[#24303e] bg-[#F7F9F2] dark:bg-[#121a23]">
        <div className="grid grid-cols-3 text-center text-xs font-extrabold text-white">
          <button
            type="button"
            onClick={() => setTab("latest")}
            className={`py-2 transition-colors ${
              tab === "latest"
                ? "bg-[#167A37]"
                : "bg-[#EA580C] hover:bg-[#c2410c]"
            }`}
          >
            সর্বশেষ ▾
          </button>
          <button
            type="button"
            onClick={() => setTab("popular")}
            className={`py-2 border-l border-white/20 transition-colors ${
              tab === "popular"
                ? "bg-[#167A37]"
                : "bg-[#EA580C] hover:bg-[#c2410c]"
            }`}
          >
            সর্বাধিক পঠিত ▾
          </button>
          <button
            type="button"
            onClick={() => setTab("selected")}
            className={`py-2 border-l border-white/20 transition-colors ${
              tab === "selected"
                ? "bg-[#167A37]"
                : "bg-[#EA580C] hover:bg-[#c2410c]"
            }`}
          >
            নির্বাচিত ▾
          </button>
        </div>

        <ul className="divide-y divide-[#e2e7dc] dark:divide-[#24303e] px-3 py-1">
          {activeList.map((story, idx) => (
            <li key={story.id} className="py-2">
              <Link
                href={`/news/${encodeURIComponent(story.id)}`}
                className="flex items-start gap-2 text-[13px] font-bold leading-snug text-[#111827] dark:text-gray-100 hover:text-[#167A37] transition-colors"
              >
                <span className="shrink-0 font-extrabold text-[#167A37] dark:text-[#4ade80]">
                  {toBanglaDigits(idx + 1)}.
                </span>
                <span className="line-clamp-2">{story.title}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="border-t border-[#e2e7dc] dark:border-[#24303e] px-3 py-1.5 text-right">
          <Link
            href="/archive"
            className="text-xs font-extrabold text-[#167A37] dark:text-[#4ade80] hover:underline"
          >
            আরও খবর →
          </Link>
        </div>
      </div>
    </aside>
  );
}
