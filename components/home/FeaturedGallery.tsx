"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Bow } from "@/components/brand/Logo";

/*
 * The featured collection's 2×2 detail grid (design: Featured Collection — The Winter Edit).
 * Cream lines divide the four photos and stop short of the centre, where the white bow sits.
 *
 * Scroll animation, scrubbed by how far the grid has come into view (p: 0 when its top enters the viewport,
 * 1 when its centre reaches the viewport's centre; reverses on scroll up):
 *   0.30–0.75  the four lines fade in and grow from the outer edges toward the centre
 *   0.60–0.90  the bow fades in, grows and settles from a slight tilt
 * Reduced motion: lines and bow are simply shown.
 */

const LINE = "absolute rounded-full bg-brand-cream";
// Length of each line: half the grid minus the gap left around the bow. The bow is 20% of the grid width, about
// 21.6% of its height (bow 794×631, grid 346×255 per cell), plus a small margin on each side.
const V_STOP = "37.5%"; // of the grid height
const H_STOP = "38.5%"; // of the grid width

export function FeaturedGallery({ images }: { images: { src: string; alt: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 220, damping: 34, mass: 0.4 });

  const lineOpacity = useTransform(p, [0.3, 0.6], [0, 1]);
  const lineScale = useTransform(p, [0.3, 0.75], [0, 1]);
  const bowOpacity = useTransform(p, [0.6, 0.85], [0, 1]);
  const bowScale = useTransform(p, [0.6, 0.9], [0.55, 1]);
  const bowRotate = useTransform(p, [0.6, 0.9], [-14, 0]);

  const line = (origin: string) => (reduce ? undefined : { opacity: lineOpacity, transformOrigin: origin });
  const sx = reduce ? undefined : { scaleX: lineScale };
  const sy = reduce ? undefined : { scaleY: lineScale };

  return (
    <div ref={ref} className="relative w-full">
      <div className="grid grid-cols-2 overflow-hidden rounded-[3.5rem] lg:rounded-[7rem]">
        {images.map((img) => (
          <div key={img.src} className="relative aspect-[346/255]">
            <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) min(30vw, 480px), 50vw" className="object-cover" />
          </div>
        ))}
      </div>

      {/* Dividers: centred on the seams, each stopping short of the bow. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <motion.span className={`${LINE} top-0 left-1/2 w-[clamp(4px,0.75%,7px)] -translate-x-1/2`} style={{ height: V_STOP, ...line("50% 0%"), ...sy }} />
        <motion.span className={`${LINE} bottom-0 left-1/2 w-[clamp(4px,0.75%,7px)] -translate-x-1/2`} style={{ height: V_STOP, ...line("50% 100%"), ...sy }} />
        <motion.span className={`${LINE} top-1/2 left-0 h-[clamp(4px,0.75%,7px)] -translate-y-1/2`} style={{ width: H_STOP, ...line("0% 50%"), ...sx }} />
        <motion.span className={`${LINE} top-1/2 right-0 h-[clamp(4px,0.75%,7px)] -translate-y-1/2`} style={{ width: H_STOP, ...line("100% 50%"), ...sx }} />
      </div>

      {/* Bow: centred by flex (framer-motion's transform would replace a translate class). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.div
          className="w-[20%]"
          style={reduce ? undefined : { opacity: bowOpacity, scale: bowScale, rotate: bowRotate }}
        >
          <Bow className="h-auto w-full fill-white drop-shadow-[0_2px_6px_rgba(59,7,16,0.25)]" />
        </motion.div>
      </div>
    </div>
  );
}
