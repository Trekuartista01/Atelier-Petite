import { Reveal } from "./Reveal";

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
        <h1 className="text-[2.25rem] leading-[1.1] lg:text-[3.25rem]">
          {title}
          {titleAccent && <em className="text-brand-mauve"> {titleAccent}</em>}
        </h1>
        {intro && <p className={`mt-5 max-w-[42rem] ${centered ? "mx-auto" : ""} text-[0.9375rem] leading-[1.75] text-brand-mauve lg:text-base`}>{intro}</p>}
      </Reveal>
    </header>
  );
}
