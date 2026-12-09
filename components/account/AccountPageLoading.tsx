import { sq } from "@/content/sq";

/**
 * Placeholder for an account page while its data loads (app/llogaria/loading.tsx, app/llogaria/porosite/loading.tsx).
 * The account pages read the session and the user's data on the server, which can take a moment on the live site;
 * without this, a click on an account tab showed nothing until the page arrived, so it looked ignored.
 * Shown inside the account shell, so the greeting and the side nav (with the new tab already marked) stay in place.
 */
export function AccountPageLoading() {
  return (
    <div aria-busy="true" role="status">
      <span className="sr-only">{sq.common.loading}</span>
      <div aria-hidden className="motion-safe:animate-pulse">
        <div className="mb-6 border-b border-brand-burgundy/15 pb-4 lg:mb-8">
          <div className="h-8 w-56 max-w-full bg-brand-burgundy/10 lg:h-9" />
        </div>
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center justify-between gap-6 border-b border-brand-burgundy/10 pb-5">
              <div className="h-5 w-2/5 bg-brand-burgundy/10" />
              <div className="h-5 w-1/5 bg-brand-burgundy/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
