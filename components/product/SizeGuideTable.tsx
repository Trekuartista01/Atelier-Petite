import { sq } from "@/content/sq";

const t = sq.sizeGuideTable;

/** Size chart for 2–10 vjeç (height, chest, waist). Used in the PDP drawer and on /udhezuesi-i-madhesive. */
export function SizeGuideTable({ highlight }: { highlight?: string }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="w-full border-collapse text-left text-[0.8125rem] sm:text-[0.875rem]">
        <caption className="sr-only">{t.tableCaption}</caption>
        <thead>
          <tr className="border-b border-brand-burgundy/30">
            {[t.columns.size, t.columns.height, t.columns.chest, t.columns.waist].map((c) => (
              <th key={c} scope="col" className="py-3 pr-3 align-bottom text-[0.625rem] leading-snug font-semibold tracking-[0.1em] uppercase last:pr-0 sm:pr-4 sm:text-[0.6875rem]">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((row) => {
            const active = row.size === highlight;
            return (
              <tr key={row.size} className={`border-b border-brand-burgundy/10 ${active ? "bg-brand-blush" : ""}`} aria-current={active || undefined}>
                <th scope="row" className="py-3 pr-3 pl-0 font-normal whitespace-nowrap sm:pr-4">
                  {row.size}
                </th>
                <td className="py-3 pr-3 text-brand-burgundy/80 sm:pr-4">{row.height}</td>
                <td className="py-3 pr-3 text-brand-burgundy/80 sm:pr-4">{row.chest}</td>
                <td className="py-3 text-brand-burgundy/80">{row.waist}</td>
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
      <h3 className="eyebrow text-[0.6875rem]">{t.howToMeasure}</h3>
      <dl className="mt-4 space-y-4">
        {t.measureTips.map((tip) => (
          <div key={tip.title}>
            <dt className="text-[0.9375rem]">{tip.title}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-brand-mauve">{tip.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
