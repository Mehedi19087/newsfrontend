"use client";
import { useState } from "react";
import { isEmbeddedVideo } from "@/lib/news-format";

export default function VideoPlayer({ url, title, poster, autoPlay = false }) {
  const [failed, setFailed] = useState(false);
  if (!url) return null;

  if (isEmbeddedVideo(url)) {
    return (
      <div className="relative w-full aspect-video rounded-xl bg-[#0F172A] overflow-hidden border border-[#e2e0d8] dark:border-[#24303e]">
        <iframe
          className="w-full h-full"
          src={`${url}${autoPlay ? "?autoplay=1" : ""}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="relative w-full rounded-xl bg-[#0F172A] overflow-hidden border border-[#e2e0d8] dark:border-[#24303e]">
      <video
        src={url}
        poster={poster || undefined}
        aria-label={title}
        controls
        playsInline
        preload="metadata"
        autoPlay={autoPlay}
        onError={() => setFailed(true)}
        className="w-full max-h-[540px] object-contain bg-black"
      />
      {failed && (
        <p role="alert" className="p-4 text-sm text-amber-200 bg-[#0F172A] text-center">
          এই মুহূর্তে ভিডিওটি চালানো যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।
        </p>
      )}
    </div>
  );
}
