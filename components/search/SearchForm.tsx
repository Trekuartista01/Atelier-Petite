import Form from "next/form";
import { PiMagnifyingGlassLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";

const t = sq.search;

/** Large GET search field (/kerko and 404). Works without JS; next/form keeps it a client navigation. */
export function SearchForm({ defaultValue = "", label = t.label, autoFocus = false }: { defaultValue?: string; label?: string; autoFocus?: boolean }) {
  return (
    <Form action={routes.search} className="flex items-center gap-3 border-b border-brand-burgundy/40 focus-within:border-brand-burgundy">
      <label htmlFor="search-page-input" className="sr-only">
        {label}
      </label>
      <PiMagnifyingGlassLight className="h-5 w-5 shrink-0 text-brand-mauve" aria-hidden />
      <input
        // Re-mount when the query changes so the field shows the current search.
        key={defaultValue}
        id="search-page-input"
        type="search"
        name="q"
        required
        autoComplete="off"
        autoFocus={autoFocus}
        defaultValue={defaultValue}
        placeholder={t.placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent py-3 text-[1.25rem] placeholder:text-brand-mauve/70 focus:outline-none lg:text-[1.625rem]"
      />
      <button type="submit" className="label shrink-0 py-3 font-semibold transition-opacity hover:opacity-60">
        {t.submit}
      </button>
    </Form>
  );
}
