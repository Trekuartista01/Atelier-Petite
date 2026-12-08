import Link from "next/link";
import { RollText } from "./RollText";

type Variant = "primary" | "outline" | "outline-light";

const base =
  "press group label inline-flex h-12 items-center justify-center px-8 font-semibold transition-colors duration-500 ease-[var(--ease-soft)]";

const variants: Record<Variant, string> = {
  primary: "bg-brand-burgundy text-brand-cream hover:bg-brand-mauve",
  outline: "border border-brand-burgundy text-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream",
  "outline-light": "border border-brand-cream text-brand-cream hover:bg-brand-cream hover:text-brand-burgundy",
};

export function buttonClasses(variant: Variant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`;
}

interface ButtonLinkProps extends React.ComponentProps<typeof Link> {
  variant?: Variant;
}

/** Plain-text labels get the letter roll on hover (RollText). */
export function ButtonLink({ variant = "primary", className = "", children, ...props }: ButtonLinkProps) {
  return (
    <Link {...props} className={buttonClasses(variant, className)}>
      {typeof children === "string" ? <RollText text={children} /> : children}
    </Link>
  );
}
