"use client";

import { Fragment, useEffect, useRef } from "react";

/** Seconds; keep in sync with .roll-stack in app/globals.css. */
const DURATION = 0.45;
const STAGGER = 0.018;

/**
 * Letter-by-letter "text roll" for CTA labels: each letter is a stack of 3 copies in a one-line window.
 * Hovering (or keyboard-focusing) the nearest `.group` ancestor rolls every letter up one line, left to right
 * (CSS: .group:hover / .group:focus-visible). Leaving rolls them up once more to the third copy, then they snap
 * back to the first without animation (data-roll="out" → "reset"), so the word never rewinds.
 * Disabled hosts don't roll; prefers-reduced-motion shows the plain label. The real label is in an sr-only span.
 *
 *   <button className="group label ..."><RollText text="Shto në shportë" /></button>
 */
export function RollText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    const host = root?.closest<HTMLElement>(".group");
    if (!root || !host) return;

    let inside = false;
    let timer: number | undefined;
    let frame: number | undefined;
    const letters = root.querySelectorAll(".roll-stack").length;
    const total = (DURATION + Math.max(0, letters - 1) * STAGGER) * 1000;

    const disabled = () => host.matches(":disabled, [aria-disabled='true']");
    const clear = () => {
      window.clearTimeout(timer);
      if (frame) cancelAnimationFrame(frame);
      delete root.dataset.roll;
    };
    const enter = () => {
      if (disabled()) return;
      clear(); // a hover during the leave-roll picks up from the first copy
      inside = true;
    };
    const leave = () => {
      if (!inside || host.matches(":hover") || host.matches(":focus-visible")) return;
      inside = false;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      root.dataset.roll = "out";
      timer = window.setTimeout(() => {
        root.dataset.roll = "reset"; // jump back to copy 1 with transitions off
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => delete root.dataset.roll);
        });
      }, total);
    };
    const focusIn = () => {
      if (host.matches(":focus-visible")) enter();
    };

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", focusIn);
    host.addEventListener("focusout", leave);
    return () => {
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", focusIn);
      host.removeEventListener("focusout", leave);
      clear();
    };
  }, [text]);

  // Words stay whole (no line break inside a word); spaces stay ordinary text so they keep their width.
  let i = 0;
  const words = text.split(" ");
  return (
    <span ref={ref} className="roll">
      <span className="sr-only">{text}</span>
      {/* Keyed by text: a changed label (loading states, "Zgjidh madhësinë" → "Shto në shportë") starts clean. */}
      <span key={text} aria-hidden="true">
        {words.map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className="whitespace-nowrap">
              {[...word].map((ch, c) => (
                <span key={c} className="roll-letter">
                  <span className="roll-stack" style={{ "--i": i++ } as React.CSSProperties}>
                    <span>{ch}</span>
                    <span>{ch}</span>
                    <span>{ch}</span>
                  </span>
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
