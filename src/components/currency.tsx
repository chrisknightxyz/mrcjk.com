"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useTransition } from "react";
import { COOKIE, type Currency } from "@/lib/currency";

const Shown = createContext<Currency>("usd");
export const useCurrency = () => useContext(Shown);

export function CurrencyProvider({ currency, children }: { currency: Currency; children: React.ReactNode }) {
  return <Shown.Provider value={currency}>{children}</Shown.Provider>;
}

const OPTIONS: [Currency, string, string][] = [
  ["usd", "$ USD", "$ USD, US dollars"],
  ["gbp", "£ GBP", "£ GBP, pounds"],
];

// Dollars or pounds. The choice is remembered, and every price on the page changes together.
export function CurrencySwitch({ className = "" }: { className?: string }) {
  const shown = useCurrency();
  const router = useRouter();
  const [changing, start] = useTransition();
  return (
    <div role="group" aria-label="Currency" aria-busy={changing} className={`inline-flex text-[14px] ${className}`}>
      {OPTIONS.map(([c, label, name]) => (
        <button
          key={c}
          type="button"
          aria-label={name}
          aria-pressed={c === shown}
          onClick={() => {
            document.cookie = `${COOKIE}=${c}; path=/; max-age=31536000; samesite=lax`;
            start(() => router.refresh());
          }}
          className={`h-11 whitespace-nowrap px-3 transition-colors ${c === shown ? "text-ink underline decoration-ink/40 underline-offset-[6px]" : "text-muted hover:text-ink"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
