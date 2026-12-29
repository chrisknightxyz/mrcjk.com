import { CurrencySwitch } from "@/components/currency";
import { OrderButton } from "@/components/order-button";
import { menu } from "@/content/site";
import { basketLines, basketTotals, onceFrom, price } from "@/lib/basket";
import { shownCurrency } from "@/lib/shown-currency";

// The whole offer as a menu: what it is, what it costs, and one button to say yes.
export async function ServiceMenu({ checkout, only, className = "mt-12 lg:mt-16" }: { checkout: boolean; only?: string[]; className?: string }) {
  const currency = await shownCurrency();
  return (
    <div className={className}>
    <ul className="border-t border-ink/10">
      {menu.filter((m) => !only || only.includes(m.title)).map((m) => {
        const lines = basketLines(m.items, m.bundle, currency);
        const { once, monthly, today } = basketTotals(lines);
        const half = !!m.bundle;
        return (
          <li key={m.title} className="grid items-center gap-x-8 gap-y-4 border-b border-ink/10 py-7 grid-cols-[1fr_auto] lg:grid-cols-[1.5fr_1fr_170px] lg:py-8">
            <div className="max-lg:col-span-2">
              <h3 className="text-[24px] leading-8 tracking-[-0.01em]">{m.title}</h3>
              <p className="mt-1 text-[16px] leading-6 text-muted">{m.line}</p>
            </div>
            <p className="text-[24px] leading-8 tracking-[-0.01em] tabular-nums">
              {onceFrom(lines) && <span className="text-muted">From </span>}
              {price(once, currency)}
              <span className="block text-[16px] tracking-normal text-muted">{half ? `${price(today, currency)} to start, then ${price(monthly, currency)} a month` : monthly ? `Then ${price(monthly, currency)} a month` : "One time"}</span>
            </p>
            <OrderButton name={m.title} items={m.items} bundle={m.bundle} checkout={checkout} primary={half} className="min-w-[104px] lg:w-full" />
          </li>
        );
      })}
    </ul>
    <CurrencySwitch className="-ml-3 mt-3" />
    </div>
  );
}
