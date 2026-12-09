import { sq } from "@/content/sq";

const t = sq.sizeGuideTable;

/** Size chart from 12 months to 10 years (age → tops and skirts sizes). Used in the PDP drawer and on /udhezuesi-i-madhesive. */
export function SizeGuideTable({ highlight }: { highlight?: string }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="w-full border-collapse text-left text-[1.25rem] sm:text-[1.25rem]">
        <caption className="sr-only">{t.tableCaption}</caption>
        <thead>
          <tr className="border-b border-brand-burgundy/30">
            {[t.columns.age, t.columns.tops, t.columns.skirts].map((c) => (
              <th key={c} scope="col" className="py-3 pr-3 align-bottom text-[1rem] leading-snug font-semibold tracking-[0.1em] uppercase last:pr-0 sm:pr-4 sm:text-[1rem]">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((row) => {
            const active = highlight != null && row.sizes.includes(highlight);
            return (
              <tr key={row.age} className={`border-b border-brand-burgundy/10 ${active ? "bg-brand-blush" : ""}`} aria-current={active || undefined}>
                <th scope="row" className="py-3 pr-3 pl-0 font-normal whitespace-nowrap sm:pr-4">
                  {row.age}
                </th>
                <td className="py-3 pr-3 text-brand-burgundy/80 sm:pr-4">{row.tops}</td>
                <td className="py-3 text-brand-burgundy/80">{row.skirts}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function MeasureTips() {
  return (
    <div>
      <h3 className="eyebrow text-[1rem]">{t.howToMeasure}</h3>
      <dl className="mt-4 space-y-4">
        {t.measureTips.map((tip) => (
          <div key={tip.title}>
            <dt className="text-[1.25rem]">{tip.title}</dt>
            <dd className="mt-1 text-[1.25rem] leading-relaxed text-brand-mauve">{tip.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
