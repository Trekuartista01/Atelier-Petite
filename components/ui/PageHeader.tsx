import { Reveal } from "./Reveal";
import { RevealText } from "@/components/ui/RevealText";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  /** Italic accent appended to the title (e.g. "Edit"). */
  titleAccent?: string;
  intro?: string;
  align?: "center" | "left";
  className?: string;
}

/** Calm page title block used by catalogue, info and account pages. */
export function PageHeader({ eyebrow, title, titleAccent, intro, align = "center", className = "" }: PageHeaderProps) {
  const centered = align === "center";
  return (
    <header className={`container-site pt-12 pb-10 lg:pt-20 lg:pb-14 ${centered ? "text-center" : ""} ${className}`}>
      <Reveal immediate>
        {eyebrow && <p className="eyebrow mb-4 text-brand-mauve">{eyebrow}</p>}
        <RevealText as="h1" text={title} accent={titleAccent} accentClassName="text-brand-mauve" className="text-[2.5rem] leading-[1.1] lg:text-[3.5rem]" />
        {intro && (
          <RevealText
            text={intro}
            delay={0.25}
            className={`mt-5 max-w-[42rem] ${centered ? "mx-auto" : ""} text-[1.0625rem] leading-[1.75] text-brand-mauve lg:text-[1.0625rem]`}
          />
        )}
      </Reveal>
    </header>
  );
}
