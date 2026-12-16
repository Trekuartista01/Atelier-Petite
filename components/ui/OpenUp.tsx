"use client";

import { useInView } from "react-intersection-observer";

interface OpenUpProps {
  children: React.ReactNode;
  /** Classes for the box (size, aspect ratio, position). It must be positioned; the photo fills it. */
  className?: string;
  /** Classes for the part that opens (shadow …). */
  frameClassName?: string;
  /** Seconds. */
  delay?: number;
}

const timing = "duration-[1600ms] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none";

/**
 * Photo that opens from the bottom edge up until it fills its box, settling from a slight zoom, once, when scrolled
 * into view. The outer box is observed, not the clipped part: browsers count clip-path, so it would never be "in view".
 */
export function OpenUp({ children, className = "", frameClassName = "", delay = 0 }: OpenUpProps) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.25 });
  const style = { transitionDelay: `${delay}s` };

  return (
    <div ref={ref} className={className}>
      {/* Open = slightly beyond the box, so a shadow isn't cut off. */}
      <div
        style={style}
        className={`absolute inset-0 transition-[clip-path] ${timing} motion-reduce:[clip-path:none] ${inView ? "[clip-path:inset(-20px)]" : "[clip-path:inset(100%_0_0_0)]"} ${frameClassName}`}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div style={style} className={`absolute inset-0 transition-[scale] ${timing} motion-reduce:scale-100 ${inView ? "scale-100" : "scale-[1.2]"}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
