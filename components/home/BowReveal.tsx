"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { Bow } from "@/components/brand/Logo";

/*
 * "Mirë se vini" intro: a big bow fills the screen as the section scrolls in, then unties as you keep
 * scrolling. Its two halves swing apart and the welcome text rises in behind them.
 *
 * The section is tall (scroll room) with a sticky, screen-high panel inside. Progress 0 → 1 runs from the
 * section's top entering the viewport to its bottom reaching the viewport's bottom:
 *   0.10–0.42  section scrolls in; the bow grows in
 *   0.45–0.80  the halves swing apart
 *   0.55–0.85  the welcome text appears
 *   0.85–1.00  hold
 * Reduced motion: no pinning, no bow overlay; the content shows as a normal section (motion-reduce: classes
 * handle the layout before hydration, useReducedMotion drops the scroll-driven styles after it).
 */

const LEFT_HALF = "inset(0 50% 0 0)";
const RIGHT_HALF = "inset(0 0 0 50%)";

export function BowReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // Smooths wheel steps so the halves glide instead of jumping.
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  // Bow: grows in, then opens.
  const bowOpacity = useTransform(p, [0.12, 0.32, 0.72, 0.84], [0, 1, 1, 0]);
  const bowScale = useTransform(p, [0.1, 0.42, 0.8], [0.55, 1, 1.18]);
  const leftX = useTransform(p, [0.45, 0.8], ["0vw", "-46vw"]);
  const rightX = useTransform(p, [0.45, 0.8], ["0vw", "46vw"]);
  const leftRotate = useTransform(p, [0.45, 0.8], [0, -28]);
  const rightRotate = useTransform(p, [0.45, 0.8], [0, 28]);

  // Welcome content: rises and sharpens in behind the opening bow.
  const contentOpacity = useTransform(p, [0.55, 0.85], [0, 1]);
  const contentScale = useTransform(p, [0.5, 0.88], [0.9, 1]);
  const contentY = useTransform(p, [0.5, 0.88], [40, 0]);
  const contentBlur = useTransform(p, [0.55, 0.85], ["blur(6px)", "blur(0px)"]);

  const half = (clip: string, x: MotionValue<string>, rotate: MotionValue<number>) => (
    <motion.div className="absolute inset-0" style={{ clipPath: clip, x, rotate, transformOrigin: "50% 50%" }}>
      <Bow className="h-full w-full fill-brand-pink" />
    </motion.div>
  );

  return (
    <div ref={ref} className="relative h-[230vh] motion-reduce:h-auto lg:h-[260vh]">
      <div className="sticky top-[var(--header-h)] flex h-[calc(100svh-var(--header-h))] items-center justify-center overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:overflow-visible">
        <motion.div
          className="relative z-0 w-full"
          style={reduce ? undefined : { opacity: contentOpacity, scale: contentScale, y: contentY, filter: contentBlur }}
        >
          {children}
        </motion.div>

        {!reduce && (
          // Centred by flex, not translate: framer-motion's transform (scale) would replace a translate class.
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center motion-reduce:hidden">
            <motion.div className="relative aspect-[794/631] w-[min(88vw,52rem)]" style={{ opacity: bowOpacity, scale: bowScale }}>
              {half(LEFT_HALF, leftX, leftRotate)}
              {half(RIGHT_HALF, rightX, rightRotate)}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
