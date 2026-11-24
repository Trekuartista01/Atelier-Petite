"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { PiArrowUpLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { useCookieConsent } from "@/hooks/useCookieConsent";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const { scrollY } = useScroll();
  const reduceMotion = useReducedMotion();
  const { isReady, hasDecided } = useCookieConsent();

  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > 600));

  // Stay out of the way while the cookie banner is on screen.
  const show = visible && isReady && hasDecided;

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
          aria-label={sq.scrollToTop}
          title={sq.scrollToTop}
          className="fixed right-4 bottom-4 z-30 flex h-11 w-11 items-center justify-center border border-brand-burgundy/30 bg-brand-cream/95 text-brand-burgundy transition-colors duration-300 hover:border-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream sm:right-6 sm:bottom-6 lg:right-14 lg:h-12 lg:w-12"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <PiArrowUpLight className="h-5 w-5" aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
