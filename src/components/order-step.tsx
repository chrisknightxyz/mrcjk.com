"use client";

import { useState } from "react";
import { basketLines, basketTotals, findService, split, startsWithRequest, usd, onceFrom, priceLabel } from "@/lib/basket";
import { budgetLimit, bundleFor } from "@/lib/order";
import { track } from "@/lib/track";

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
  const [status, setStatus] = useState<"idle" | "opening" | "error">("idle");
  const bundle = bundleFor(chosen);
  const lines = basketLines(chosen, bundle?.id);
  const { today, monthly } = basketTotals(lines);
  const once = today - monthly;
  const limit = budgetLimit(budget);
  const payNow = checkout && chosen.length > 0 && !startsWithRequest(chosen);
  const due = split(lines);
  const from = onceFrom(lines) && !payNow ? "From " : "";
  const website = chosen.includes("Website build");

  async function pay() {
    setStatus("opening");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: chosen, bundle: bundle?.id ?? null }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        track("checkout_opened");
        window.location.href = data.url;
        return;
      }
    } catch {}
    setStatus("error");
  }

  const pill = "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full px-5 text-[16px] transition";
  return (
    <div className="rise">
      <p className="text-[14px] text-muted">Your prices</p>
      <h2 tabIndex={-1} className="mt-3 text-balance font-display text-3xl font-light leading-[1.1] tracking-[-0.03em] outline-none sm:text-4xl">
        Here&apos;s what I&apos;d start with
      </h2>
      <p className="mt-3 text-body">Tick what you want. The total changes as you go.</p>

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
                  <span className="text-[15px] tabular-nums">{priceLabel(s)}</span>
                  <span className="w-full text-[14px] text-muted">{s.body}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite" className="mt-6">
        <p className="font-display text-[26px] font-light leading-tight tracking-[-0.02em] tabular-nums sm:text-[30px]">
          {!lines.length ? "Nothing ticked yet" : once > 0 ? `${from}${usd(once)}${monthly ? `, then ${usd(monthly)} a month` : ""}` : `${usd(monthly)} a month`}
        </p>
        {bundle && <p className="mt-2 text-[15px] text-body">Priced as the {bundle.name} package, which costs less than the parts.</p>}
        {limit && once > limit && <p className="mt-2 text-[15px] text-body">That&apos;s over the {usd(limit)} you had in mind. Untick anything that can wait.</p>}
        <p className="mt-2 text-[14px] text-muted">
          {payNow
            ? due.website
              ? `${usd(basketTotals(due.now).today)} today and ${usd(due.second)} when it's completed.${monthly ? ` ${usd(monthly)} a month starts once it's live and renews until you cancel.` : ""} US dollars (USD).`
              : `${usd(today)} today${monthly ? ", including your first month. Monthly services renew until you cancel" : ""}. US dollars (USD).`
            : website
              ? "US dollars (USD). No payment now. Once we agree, your website is half upfront and half when completed."
              : "US dollars (USD). No payment now."}
        </p>
      </div>
      {status === "error" && (
        <p role="alert" className="mt-4 text-[15px] text-danger">
          Checkout didn&apos;t open. Try again, or send a request instead.
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className={`${pill} !px-4 text-body hover:text-ink`}>
          ← Back
        </button>
        <span className="flex flex-wrap gap-3">
          {payNow && (
            <button type="button" onClick={onNext} className={`${pill} bg-card shadow-[0_0_0_0.5px_rgb(var(--ink)/0.2)] hover:bg-surface`}>
              Send a request
            </button>
          )}
          <button type="button" onClick={payNow ? pay : onNext} disabled={status === "opening"} className={`${pill} bg-ink text-canvas hover:bg-ink/80 disabled:opacity-50`}>
            {status === "opening" ? "Opening checkout…" : payNow ? "Order and pay" : lines.length ? "Order" : "Continue"}
          </button>
        </span>
      </div>
    </div>
  );
}
