"use client";

import { useRef } from "react";
import { cubicBezier, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Bow } from "@/components/brand/Logo";

/*
 * "Mirë se vini" intro: one whole bow grows as you scroll, as if you were flying toward it, and fades away
 * once it fills the screen; the welcome text then appears behind it.
 *
 * The section is 180vh tall with a sticky, screen-high panel inside, so the effect takes about 80vh of scrolling
 * once the panel is pinned (roughly two scroll flicks). Progress p 0 → 1 runs from the section's top entering the
 * viewport to its bottom reaching the viewport's bottom; the first ~0.55 of it is the section scrolling into view.
 * Everything is scrubbed by p (reverses on scroll up):
 *   0.15–0.50  the bow fades in and grows (scale 0.55 → 1) while the section rises into place
 *   0.50–0.84  it keeps growing, slowly at first and faster near the end (scale 1 → 6, past the screen edges)
 *   0.70–0.84  it fades out while still growing
 *   0.70–0.90  the welcome text rises and sharpens in
 *   0.90–1.00  hold
 * The optional `decor` (corner ornaments) fades in with the welcome text.
 * Reduced motion: no pinning, no bow overlay; the content shows as a normal section (motion-reduce: classes
 * handle the layout before hydration, useReducedMotion drops the scroll-driven styles after it).
 */

const easeIn = cubicBezier(0.55, 0, 0.85, 0.35); // flying toward the bow: slow start, faster at the end

/** `decor`: absolutely positioned ornaments for the panel's corners; they fade in with the content, behind it. */
export function BowReveal({ children, decor }: { children: React.ReactNode; decor?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // Smooths wheel steps so the bow glides instead of jumping, while still following the scroll closely.
  const p = useSpring(scrollYProgress, { stiffness: 260, damping: 36, mass: 0.35 });

  // Bow: fades in and grows, keeps growing past the screen, fades out as it fills it.
  const bowOpacity = useTransform(p, [0.15, 0.35, 0.7, 0.84], [0, 1, 1, 0]);
  const bowScale = useTransform(p, [0.15, 0.5, 0.84], [0.55, 1, 6], { ease: [cubicBezier(0.33, 0, 0.67, 1), easeIn] });

  // Welcome content: rises and sharpens in as the bow fades.
  const contentOpacity = useTransform(p, [0.7, 0.88], [0, 1]);
  const contentScale = useTransform(p, [0.7, 0.9], [0.94, 1]);
  const contentY = useTransform(p, [0.7, 0.9], [40, 0]);
  const contentBlur = useTransform(p, [0.7, 0.88], ["blur(6px)", "blur(0px)"]);

  return (
    <div ref={ref} className="relative h-[180vh] motion-reduce:h-auto">
      <div className="sticky top-[var(--header-h)] flex h-[calc(100svh-var(--header-h))] items-center justify-center overflow-hidden motion-reduce:relative motion-reduce:h-auto">
        {decor && (
          <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={reduce ? undefined : { opacity: contentOpacity }}>
            {decor}
          </motion.div>
        )}

        <motion.div
          className="relative z-0 w-full"
          style={reduce ? undefined : { opacity: contentOpacity, scale: contentScale, y: contentY, filter: contentBlur }}
        >
          {children}
        </motion.div>

        {!reduce && (
          // Centred by flex, not translate: framer-motion's transform (scale) would replace a translate class.
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center motion-reduce:hidden">
            <motion.div
              className="relative aspect-[794/631] w-[min(88vw,52rem)] will-change-transform"
              style={{ opacity: bowOpacity, scale: bowScale, transformOrigin: "50% 50%" }}
            >
              <Bow className="h-full w-full fill-brand-pink" />
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
