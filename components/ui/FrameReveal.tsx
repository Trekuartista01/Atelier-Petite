"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView } from "react-intersection-observer";
import styles from "./FrameReveal.module.css";

interface FrameRevealProps {
  src: string;
  alt?: string;
  /** Classes for the outer box (position, size, aspect ratio …). It needs a size; the frame fills it. */
  className?: string;
  /** Extra classes for the <Image> (object position, hover zoom …). */
  imageClassName?: string;
  sizes?: string;
  quality?: number;
  priority?: boolean;
  /** Seconds. Default 2.2. */
  duration?: number;
  /** Seconds to wait after it comes into view (stagger several frames). */
  delay?: number;
  /** Play on mount instead of when scrolled into view (above-the-fold images). */
  immediate?: boolean;
  /** Overlays (gradient, text): clipped with the frame, so they open together with the photo. */
  children?: ReactNode;
}

/** Longest we wait for the image after it is in view before playing anyway (slow networks). */
const FALLBACK_MS = 1200;

/**
 * Image that opens from a small rounded frame in the centre and widens to fill its box.
 * The animation is plain CSS (FrameReveal.module.css); this component only decides when it starts:
 * once the box is in view AND the image has loaded (or after a short fallback).
 */
export function FrameReveal({
  src,
  alt = "",
  className,
  imageClassName,
  sizes,
  quality,
  priority = false,
  duration = 2.2,
  delay = 0,
  immediate = false,
  children,
}: FrameRevealProps) {
  const [phase, setPhase] = useState<"idle" | "ready" | "done">("idle");
  const [loaded, setLoaded] = useState(false);
  const started = useRef(false);
  const imgRef = useRef<HTMLImageElement>(null);
  // Observe the outer box, not the clipped frame: browsers count the frame's own clip-path,
  // so a closed frame would never register as "in view".
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2, skip: immediate });
  const visible = immediate || inView;

  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    // Two frames so the closed state is painted first: the opening always plays from the start.
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("ready")));
  }, []);

  // The image may finish loading before React hydrates, in which case onLoad never fires.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  // In view + loaded → play. In view but image slow → play after the fallback anyway.
  useEffect(() => {
    if (!visible) return;
    if (loaded) {
      const t = window.setTimeout(start, delay * 1000);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(start, FALLBACK_MS + delay * 1000);
    return () => window.clearTimeout(t);
  }, [visible, loaded, delay, start]);

  const stateClass = phase === "ready" ? styles.ready : phase === "done" ? `${styles.ready} ${styles.done}` : "";

  return (
    <div ref={ref} className={className}>
      <div
        className={`${styles.frame} ${stateClass}`}
        style={{ "--frame-dur": `${duration}s` } as CSSProperties}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) setPhase("done");
        }}
      >
        <div className={styles.media}>
          <Image
            ref={imgRef}
            src={src}
            alt={alt}
            fill
            priority={priority}
            quality={quality}
            sizes={sizes}
            className={`object-cover ${imageClassName ?? ""}`}
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
          />
        </div>
        {children}
      </div>
      {/* Without JavaScript, show everything normally. */}
      <noscript>
        <style>{`.${styles.frame}{clip-path:none!important;-webkit-clip-path:none!important}.${styles.media}{transform:none!important}`}</style>
      </noscript>
    </div>
  );
}
