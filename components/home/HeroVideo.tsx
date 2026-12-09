"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The hero's looping video, over the poster image Banner renders underneath (which stays the LCP image).
 * The file only starts downloading once the page has finished loading, so it never competes with the page itself.
 * Muted, looping, inline; fades in once it actually plays. Nothing at all with prefers-reduced-motion: the poster stays.
 */
export function HeroVideo({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => {
      video.src = src;
      void video.play().catch(() => {});
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [src]);

  return (
    <video
      ref={ref}
      aria-hidden
      muted
      loop
      playsInline
      preload="none"
      onPlaying={() => setPlaying(true)}
      className={`transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
