"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

type Tag = "h1" | "h2" | "h3" | "p" | "span";

interface RevealTextProps {
  text: string;
  /** Rendered tag, so headings stay real headings. */
  as?: Tag;
  className?: string;
  id?: string;
  lang?: string;
  /** Optional trailing part in its own element (the italic accent many titles end with). */
  accent?: string;
  accentAs?: "em" | "span";
  accentClassName?: string;
  /** Seconds between words. Defaults to 0.08 for headings, 0.035 for body text. */
  stagger?: number;
  /** Seconds before the first word. */
  delay?: number;
}

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Word-by-word "rise from a mask" reveal: each word sits in an overflow-hidden wrapper and slides up
 * out of it, once, when ~20% of the element is in view. The real text is in an sr-only span for
 * screen readers and crawlers; the animated copy is aria-hidden. Under prefers-reduced-motion the
 * words are shown in place (the motion-reduce classes override framer-motion's inline styles).
 */
export function RevealText({
  text,
  as = "p",
  className,
  id,
  lang,
  accent,
  accentAs = "em",
  accentClassName,
  stagger,
  delay = 0,
}: RevealTextProps) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });
  const Tag = as;
  const Accent = accentAs;
  const step = stagger ?? (as === "p" || as === "span" ? 0.035 : 0.08);

  const words = text.split(/\s+/).filter(Boolean);
  const accentWords = accent ? accent.split(/\s+/).filter(Boolean) : [];

  const renderWords = (list: string[], offset: number) =>
    list.map((word, i) => (
      <Fragment key={`${offset + i}-${word}`}>
        {/* The padding / negative margin pair gives descenders and italic overhangs room inside the mask without moving the layout. */}
        <span className="-mx-[0.08em] -mt-[0.06em] -mb-[0.18em] inline-block overflow-hidden px-[0.08em] pt-[0.06em] pb-[0.18em] align-top">
          <motion.span
            className="inline-block will-change-transform motion-reduce:transform-none! motion-reduce:opacity-100!"
            initial={{ y: "110%", opacity: 0 }}
            animate={inView ? { y: "0%", opacity: 1 } : undefined}
            transition={{ duration: 0.9, ease, delay: delay + (offset + i) * step }}
          >
            {word}
          </motion.span>
        </span>
        {offset + i < words.length + accentWords.length - 1 && " "}
      </Fragment>
    ));

  return (
    <Tag ref={ref} id={id} lang={lang} className={className}>
      <span className="sr-only">{accent ? `${text} ${accent}` : text}</span>
      <span aria-hidden="true">
        {renderWords(words, 0)}
        {accent && <Accent className={accentClassName}>{renderWords(accentWords, words.length)}</Accent>}
      </span>
    </Tag>
  );
}

/*
 * Example:
 *   <RevealText as="h2" text="Bukuria qëndron te" accent="detajet" accentClassName="text-brand-mauve"
 *     className="text-[3rem] leading-tight" />
 *   <RevealText text={t.body} className="mt-5 text-brand-mauve" delay={0.2} />
 */
