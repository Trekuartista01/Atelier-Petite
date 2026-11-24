import { PiStarFill, PiStarHalfFill, PiStarLight } from "react-icons/pi";
import { sq } from "@/content/sq";

/** Read-only stars (rounded to the nearest half). One accessible label for the whole row. */
export function StarRating({ rating, className = "h-4 w-4" }: { rating: number; className?: string }) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <span role="img" aria-label={sq.reviews.starsLabel(rating.toFixed(1).replace(".", ","))} className="inline-flex items-center gap-0.5 text-brand-burgundy">
      {[1, 2, 3, 4, 5].map((n) =>
        rounded >= n ? (
          <PiStarFill key={n} className={className} aria-hidden />
        ) : rounded >= n - 0.5 ? (
          <PiStarHalfFill key={n} className={className} aria-hidden />
        ) : (
          <PiStarLight key={n} className={`${className} opacity-40`} aria-hidden />
        ),
      )}
    </span>
  );
}
