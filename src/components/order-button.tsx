"use client";

import { useEffect, useState } from "react";
import { useCurrency } from "@/components/currency";
import { basketLines, basketTotals, startsWithRequest, price } from "@/lib/basket";
import { openCheckout } from "@/lib/open-checkout";

// "Yes" to one thing on the menu. With checkout on, a set amount is paid for there and then (for a
// website, the first half); anything else, and everything while checkout is off, opens the short form.
export function OrderButton({ name, items, bundle = null, checkout, label, primary, className = "" }: { name: string; items: string[]; bundle?: string | null; checkout: boolean; label?: string; primary?: boolean; className?: string }) {
  const currency = useCurrency();
  const [status, setStatus] = useState<"idle" | "opening" | "error">("idle");
  // Back from Stripe, the browser can show this page as it was left.
  useEffect(() => {
    const reset = () => setStatus("idle");
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  const request = startsWithRequest(items, bundle);
  const look = `inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-5 text-[15px] font-medium transition ${primary ? "bg-ink text-canvas hover:bg-ink/80" : "bg-surface text-ink ring-1 ring-inset ring-ink/5 hover:bg-line"} ${className}`;

  if (!checkout || request || status === "error") {
    const text = label ?? (request ? "Request" : "Order");
    return (
      <a href={`/start?services=${encodeURIComponent(items.join("|"))}${bundle ? `&bundle=${bundle}` : ""}`} aria-label={label ? undefined : `${text} ${name}`} className={look}>
        {status === "error" ? "Send a request" : text}
      </a>
    );
  }
  const today = price(basketTotals(basketLines(items, bundle, currency)).today, currency);
  return (
    <button
      type="button"
      disabled={status === "opening"}
      aria-label={`Pay ${today} for ${name}`}
      onClick={async () => {
        setStatus("opening");
        if (!(await openCheckout(items, bundle, currency))) setStatus("error");
      }}
      className={`${look} disabled:opacity-50`}
    >
      {status === "opening" ? "Opening…" : `Pay ${today}`}
    </button>
  );
}
