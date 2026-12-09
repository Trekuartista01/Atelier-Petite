"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The hero's looping video, over the poster image Banner renders underneath (which stays the LCP image).
 * The file only starts downloading once the page has finished loading, so it never competes with the page itself.
 * Muted, looping, inline; fades in once it actually plays. Nothing at all with prefers-reduced-motion: the poster stays.
 *
 * Phones pause background video on their own (tab hidden, screen locked, scrolled away, Low Power Mode, buffering)
 * and don't always resume it, so: it resumes when the page or the hero comes back into view, and whenever it is
 * paused or waiting for data it fades back to the poster instead of showing a frozen frame.
 * `mobileSrc`: a lighter file for portrait phones (chosen once, when the video starts loading).
 */
export function HeroVideo({ src, mobileSrc, className = "" }: { src: string; mobileSrc?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // iOS only autoplays inline video that is muted as a property, not just as an attribute.
    video.muted = true;
    video.defaultMuted = true;
    let visible = true;
    let started = false;

    const play = () => {
      if (!started || !visible || document.hidden) return;
      void video.play().catch(() => {}); // refused (e.g. Low Power Mode): the poster stays
    };
    const start = () => {
      started = true;
      video.src = mobileSrc && window.matchMedia("(max-width: 767px) and (orientation: portrait)").matches ? mobileSrc : src;
      play();
    };

    const onVisibility = () => (document.hidden ? video.pause() : play());
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else video.pause();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", play); // back/forward cache restores the page with the video paused

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", play);
      window.removeEventListener("load", start);
    };
  }, [src, mobileSrc]);

  return (
    <video
      ref={ref}
      aria-hidden
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onWaiting={() => setPlaying(false)}
      className={`pointer-events-none transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
