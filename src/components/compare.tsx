// Two things people mix up, side by side, with the same questions asked of both.
export function Compare({ ask: over = "", a, b, rows }: { ask?: string; a: React.ReactNode; b: React.ReactNode; rows: [ask: string, a: string, b: string][] }) {
  return (
    <div role="table" className="border-t border-ink/20">
      <div role="row" className="grid grid-cols-2 gap-x-5 border-b border-ink/20 py-5 text-[20px] leading-7 tracking-[-0.015em] md:grid-cols-[0.6fr_1fr_1fr] md:gap-x-10 lg:py-8 lg:text-[30px] lg:leading-9">
        <span role="columnheader" className="max-md:hidden">
          {over || <span className="sr-only">Question</span>}
        </span>
        <span role="columnheader">{a}</span>
        <span role="columnheader">{b}</span>
      </div>
      {rows.map(([ask, x, y]) => (
        <div role="row" key={ask} className="grid grid-cols-2 gap-x-5 gap-y-1.5 border-b border-ink/20 py-5 text-[16px] leading-6 md:grid-cols-[0.6fr_1fr_1fr] md:gap-x-10 lg:py-6 lg:text-[17px] lg:leading-7">
          <span role="rowheader" className="text-muted max-md:col-span-2 max-md:text-[14px] max-md:leading-5">
            {ask}
          </span>
          <span role="cell">{x}</span>
          <span role="cell">{y}</span>
        </div>
      ))}
    </div>
  );
}
