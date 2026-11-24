"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds. */
  delay?: number;
  /** Starting vertical offset in px. */
  y?: number;
  /** Animate on mount instead of on scroll (above-the-fold content). */
  immediate?: boolean;
  as?: "div" | "li" | "section" | "header" | "p" | "span";
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Subtle fade + rise when the element scrolls into view (once). */
export function Reveal({ children, className, delay = 0, y = 16, immediate = false, as = "div" }: RevealProps) {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: "0px 0px -8% 0px", skip: immediate });
  const MotionTag = motion[as];
  const show = immediate || inView;

  return (
    <MotionTag
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={show ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, ease, delay }}
    >
      {children}
    </MotionTag>
  );
}
