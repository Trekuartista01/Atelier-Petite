import Image from "next/image";
import { sq } from "@/content/sq";
import { isPlaceholderImage } from "@/lib/product";
import { Bow } from "@/components/brand/Logo";

interface ProductImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/** Placeholder tones from the brand tokens (the cream page colour would make the card disappear). */
const PLACEHOLDER_TONES = ["bg-brand-blush", "bg-brand-pink/60", "bg-brand-blush/60", "bg-brand-pink/40"];

function placeholderTone(src: string) {
  const n = Number(src.match(/(\d+)\.\w+$/)?.[1] ?? 1);
  return PLACEHOLDER_TONES[(n - 1) % PLACEHOLDER_TONES.length];
}

/** Product photo in a parent with a fixed aspect ratio; placeholders get a quiet bow mark. */
export function ProductImage({ src, alt, sizes, priority, className = "" }: ProductImageProps) {
  if (isPlaceholderImage(src)) {
    return (
      <div className={`absolute inset-0 flex flex-col items-center justify-center gap-3 ${placeholderTone(src)} ${className}`}>
        <Bow className="h-8 w-auto fill-brand-rose/70" />
        <span className="text-[0.625rem] tracking-[0.2em] text-brand-mauve uppercase">{sq.product.photoSoon}</span>
        <span className="sr-only">{alt}</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}
