"use client";

import { useState } from "react";
import { useCurrency } from "@/components/currency";
import { quotedIn } from "@/content/site";
import { basketLines, basketTotals, findService, onceFrom, priceLabel, startsWithRequest, price } from "@/lib/basket";
import { currencyName } from "@/lib/currency";
import { budgetLimit, bundleFor } from "@/lib/order";
import { openCheckout } from "@/lib/open-checkout";

// Prices for what was asked for, ready to order. With checkout on, anything that doesn't start with a
// request can be paid for here; everything else carries on to the details step.
export function OrderStep({
  offered,
  chosen,
  onChosen,
  budget,
  checkout,
  onNext,
  onBack,
}: {
  offered: string[];
  chosen: string[];
  onChosen: (titles: string[]) => void;
  budget?: string;
  checkout: boolean;
  onNext: () => void;
  onBack: () => void;
}) {
  const currency = useCurrency();
  const [status, setStatus] = useState<"idle" | "opening" | "error">("idle");
  const bundle = bundleFor(chosen, currency);
  const lines = basketLines(chosen, bundle?.id, currency);
  const { once, monthly, today, monthlyNow } = basketTotals(lines);
  const from = onceFrom(lines) ? "From " : "";
  const limit = budgetLimit(budget, currency);
  const payNow = checkout && chosen.length > 0 && !startsWithRequest(chosen, bundle?.id);
  const website = chosen.includes("Website build");

  async function pay() {
    setStatus("opening");
    if (!(await openCheckout(chosen, bundle?.id ?? null, currency))) setStatus("error");
  }

  const pill = "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full px-5 text-[16px] transition";
  return (
    <div className="rise">
      <p className="text-[14px] text-muted">Your prices</p>
      <h2 tabIndex={-1} className="mt-3 text-balance text-[30px] leading-[38px] tracking-[-0.014em] outline-none sm:text-[36px] sm:leading-[45px]">
        Here&apos;s what I&apos;d start with
      </h2>
      <p className="mt-3 text-body">Tick what you want.</p>

      <ul className="mt-8 border-t border-ink/10">
        {offered.map((title) => {
          const s = findService(title)!;
          const on = chosen.includes(title);
          return (
            <li key={title} className="border-b border-ink/10">
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                disabled={status === "opening"}
                onClick={() => {
                  setStatus("idle");
                  onChosen(on ? chosen.filter((t) => t !== title) : [...chosen, title]);
                }}
                className="flex w-full items-start gap-4 py-4 text-left"
              >
                <span aria-hidden="true" className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${on ? "bg-ink text-canvas" : "ring-1 ring-inset ring-ink/30"}`}>
                  {on ? "✓" : ""}
                </span>
                <span className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-4">
                  <span className="text-[16px]">{s.title}</span>
                  <span className="text-[15px] tabular-nums">{priceLabel(s, currency)}</span>
                  <span className="w-full text-[14px] text-muted">{s.body}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite" className="mt-6">
        <p className="text-[26px] leading-tight tracking-[-0.02em] tabular-nums sm:text-[30px]">
          {!lines.length ? "Nothing ticked yet" : once > 0 ? `${from}${price(once, currency)}${monthly ? `, then ${price(monthly, currency)} a month` : ""}` : `${price(monthly, currency)} a month`}
        </p>
        {bundle && <p className="mt-2 text-[15px] text-body">Priced as the {bundle.name} package, which costs less than the parts.</p>}
        {limit && once > limit && <p className="mt-2 text-[15px] text-body">That&apos;s over the {price(limit, currency)} you had in mind. Untick anything that can wait.</p>}
        <p className="mt-2 text-[14px] text-muted">
          {payNow
            ? `${price(today, currency)} today${website ? ", the first half. The rest when it's completed, and monthly from launch" : monthlyNow ? ", including your first month. Monthly services renew until you cancel" : ""}. Prices in ${currencyName[currency]}.`
            : website
              ? `Prices in ${currencyName[currency]}. For your website, ${price(quotedIn(currency).website / 2, currency)} to start and the rest when it's completed.`
              : `Prices in ${currencyName[currency]}.`}
        </p>
      </div>
      {status === "error" && (
        <p role="alert" className="mt-4 text-[15px] text-danger">
          Checkout didn&apos;t open. Try again, or send a request instead.
        </p>
      )}

      <div className="mt-8 grid gap-3 sm:flex sm:flex-row-reverse sm:items-center sm:justify-between">
        <button type="button" onClick={payNow ? pay : onNext} disabled={status === "opening"} className={`${pill} bg-ink text-canvas hover:bg-ink/80 disabled:opacity-50`}>
          {status === "opening" ? "Opening checkout…" : payNow ? `Pay ${price(today, currency)}` : lines.length ? "Order" : "Continue"}
        </button>
        {payNow && (
          <button type="button" onClick={onNext} className={`${pill} bg-surface hover:bg-line`}>
            Send a request
          </button>
        )}
        <button type="button" onClick={onBack} className={`${pill} !px-4 text-body hover:text-ink sm:mr-auto`}>
          ← Back
        </button>
      </div>
    </div>
  );
}
