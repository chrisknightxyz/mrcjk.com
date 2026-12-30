"use client";

import { useState } from "react";
import { CurrencySwitch, useCurrency } from "@/components/currency";
import { Lines } from "@/components/flow";
import { OrderButton } from "@/components/order-button";
import { Tick } from "@/components/ui";
import { menu } from "@/content/site";
import { basketLines, basketTotals, onceFrom, startsWithRequest, price } from "@/lib/basket";

const ROW = 92;
const HEIGHT = ROW * menu.length;
const website = menu.find((m) => m.bundle)!;
// Already part of a new website, so it isn't charged twice.
const WITH_WEBSITE = "SEO and AEO";

// Order from the menu: pick services on the left, and a line runs from each into the order on the right.
export function OrderBuilder({ checkout }: { checkout: boolean }) {
  const currency = useCurrency();
  const [picked, setPicked] = useState<string[]>([website.title]);
  const hasWebsite = picked.includes(website.title);
  const rows = menu.filter((m) => picked.includes(m.title) && !(hasWebsite && m.title === WITH_WEBSITE));
  const items = rows.flatMap((m) => m.items);
  const bundle = hasWebsite ? website.bundle! : null;
  const lines = basketLines(items, bundle, currency);
  const { once, monthly, today, monthlyNow } = basketTotals(lines);
  const request = startsWithRequest(items, bundle);
  const from = onceFrom(lines) ? "From " : "";
  const later = once - (today - monthlyNow);
  const toggle = (title: string) => setPicked((p) => (p.includes(title) ? p.filter((t) => t !== title) : [...p, title]));

  const totals: [string, string][] = request
    ? [["One time", from + price(once, currency)]]
    : [[later ? "To start" : "Total", (later ? from : "") + price(today, currency)], ...(later ? ([["When completed", from + price(later, currency)]] as [string, string][]) : [])];
  if (monthly) totals.push([hasWebsite ? "Monthly, from launch" : "Monthly", price(monthly, currency)]);

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_120px_400px]">
      <div>
        <ul className="border-t border-ink/10" aria-label="Services">
          {menu.map((m) => {
            const included = hasWebsite && m.title === WITH_WEBSITE;
            const on = included || picked.includes(m.title);
            const own = basketLines(m.items, m.bundle, currency);
            const t = basketTotals(own);
            return (
              <li key={m.title} className="border-b border-ink/10 lg:h-[92px]">
                <button type="button" aria-pressed={on} disabled={included} onClick={() => toggle(m.title)} className="group flex h-full w-full items-center gap-4 py-4 text-left">
                  <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${on ? "border-ink bg-ink text-canvas" : "border-ink/30 group-hover:border-ink"}`}>
                    {on && <span className="-mt-1"><Tick /></span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[18px] leading-6 sm:text-[20px] sm:leading-7">{m.title}</span>
                    <span className="hidden text-[15px] leading-5 text-muted sm:block">{m.line}</span>
                  </span>
                  <span className="shrink-0 text-right text-[16px] leading-6 tabular-nums sm:text-[18px]">
                    {included ? (
                      <span className="text-muted">Included</span>
                    ) : (
                      <>
                        {onceFrom(own) && <span className="text-muted">From </span>}
                        {price(t.once, currency)}
                        {t.monthly > 0 && <span className="block text-[14px] leading-5 text-muted">+ {price(t.monthly, currency)} a month</span>}
                      </>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {/* On a phone the running total follows the list, then slides behind the order. The order itself is what gets read out. */}
        {rows.length > 0 && (
          <a href="#order" aria-hidden="true" tabIndex={-1} className="dark sticky bottom-4 -mb-24 mt-8 flex h-16 items-center justify-between rounded-xl bg-surface px-5 text-ink shadow-[0_10px_40px_rgb(0_0_0/0.5)] lg:hidden">
            <span className="text-[16px] text-muted">{totals[0][0]}</span>
            <span className="text-[22px] tabular-nums tracking-[-0.01em]">{totals[0][1]}</span>
          </a>
        )}
      </div>

      <svg viewBox={`0 0 120 ${HEIGHT}`} width={120} height={HEIGHT} aria-hidden="true" className="hidden lg:block">
        {menu.map((m, i) => {
          if (!rows.includes(m)) return null;
          const y = ROW * i + ROW / 2;
          const mid = HEIGHT / 2;
          return <Lines key={m.title} delay={0} paths={[`M8 ${y}C72 ${y} 48 ${mid} 120 ${mid + 0.01}`]} />;
        })}
      </svg>

      <section id="order" aria-label="Your order" className="dark glint relative z-10 mt-6 scroll-mt-24 flex flex-col rounded-xl bg-stone p-6 text-ink sm:p-8 lg:mt-0 lg:min-h-[552px]">
        <div className="-my-3 flex items-center justify-between">
          <h2 className="font-mono text-[13px] text-muted">Your order</h2>
          <CurrencySwitch className="-mr-3" />
        </div>
        <ul className="mt-6 space-y-3 text-[18px] leading-7">
          {rows.map((m) => (
            <li key={m.title} className="rise">
              {m.title}
              {m.bundle && <span className="block text-[15px] leading-6 text-muted">{m.line}</span>}
            </li>
          ))}
          {!rows.length && <li className="text-muted">Pick a service to start.</li>}
        </ul>
        <div className="mt-10 lg:mt-auto lg:pt-10" aria-live="polite">
          {rows.length > 0 && (
            <dl className="border-t border-ink/10">
              {totals.map(([k, v], i) => (
                <div key={k} className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-3">
                  <dt className="text-[15px] text-muted">{k}</dt>
                  <dd key={v} className={`rise whitespace-nowrap tabular-nums tracking-[-0.01em] ${i ? "text-[18px]" : "text-[24px] sm:text-[30px]"}`}>{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {rows.length > 0 && (
          <>
            <OrderButton name="your order" items={items} bundle={bundle} checkout={checkout} label={checkout && !request ? undefined : request ? "Request this" : "Order this"} primary className="mt-6 w-full" />
            <p className="mt-3 text-center text-[14px] text-muted">Card fees included.</p>
          </>
        )}
      </section>
    </div>
  );
}
