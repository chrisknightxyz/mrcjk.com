import { bundles, services, type Bundle, type Service } from "@/content/site";
import type { Currency } from "@/lib/currency";

// What a basket costs, worked out the same way on the page and in /api/checkout, from the prices in
// content/site.ts. A bundle covers the services it includes; anything else is charged on its own.

// `due` is what's paid when ordering: half of a website, nothing yet for its hosting (it starts at
// launch), and everything else in full, with the first month of anything monthly.
export type Line = { name: string; amount: number; due: number; monthly: boolean; from?: boolean };

export const findService = (title: string): Service | undefined => services.find((s) => s.title === title);
export const findBundle = (id: string | null | undefined): Bundle | undefined => bundles.find((b) => b.id === id);

// What a service or package costs in a currency. Without a price in that currency it can't be bought in it.
export const priceIn = (x: Service | Bundle, currency: Currency): { once?: number; monthly?: number } => (currency === "gbp" ? (x.gbp ?? {}) : { once: x.once, monthly: x.monthly });

// A bundle's setup is a starting price when it includes something that has one.
export const bundleFrom = (b: Bundle) => b.includes.some((t) => findService(t)?.from);

const hasHalf = (titles: string[]) => titles.some((t) => findService(t)?.half);
const HOSTING = "Hosting and maintenance";

// Does this basket start with a request? A website doesn't, and brings its hosting and package with it.
export function startsWithRequest(titles: string[], bundleId?: string | null) {
  const inside = findBundle(bundleId)?.includes ?? [];
  const website = hasHalf([...titles, ...inside]);
  return [...titles.filter((t) => !inside.includes(t)), ...(hasHalf(inside) ? [] : inside)].some((t) => findService(t)?.request && !(website && t === HOSTING));
}

// The services that can be bought online (everything with a price and no call).
export const buyable = (title: string) => {
  const s = findService(title);
  return !!s && !s.call && (s.once !== undefined || s.monthly !== undefined);
};

export function basketLines(titles: string[], bundleId?: string | null, currency: Currency = "usd"): Line[] {
  const bundle = findBundle(bundleId);
  const lines: Line[] = [];
  const website = hasHalf([...titles, ...(bundle?.includes ?? [])]);
  if (bundle && !bundle.call) {
    const { once = 0, monthly = 0 } = priceIn(bundle, currency);
    if (once) lines.push({ name: `${bundle.name} package`, amount: once, due: hasHalf(bundle.includes) ? once / 2 : once, monthly: false, from: bundleFrom(bundle) });
    if (monthly) lines.push({ name: `${bundle.name} package`, amount: monthly, due: hasHalf(bundle.includes) ? 0 : monthly, monthly: true });
  }
  const covered = new Set(bundle && !bundle.call ? bundle.includes : []);
  // A new website already comes with its AEO and SEO.
  if (titles.includes("Website build") || bundle?.includes.includes("Website build")) covered.add("AEO and SEO setup");
  for (const title of Array.from(new Set(titles))) {
    if (covered.has(title) || !buyable(title)) continue;
    const s = findService(title)!;
    const { once, monthly } = priceIn(s, currency);
    // A service with both prices has a setup fee and a monthly fee.
    if (once !== undefined) lines.push({ name: monthly !== undefined ? `${s.title} setup` : s.title, amount: once, due: s.half ? once / 2 : once, monthly: false, from: s.from });
    if (monthly !== undefined) lines.push({ name: s.title, amount: monthly, due: website && title === HOSTING ? 0 : monthly, monthly: true });
  }
  return lines;
}

// The whole one-off price, the monthly total, what's paid when ordering, and the monthly part of that.
export function basketTotals(lines: Line[]) {
  const sum = (of: Line[], k: "amount" | "due") => of.reduce((n, l) => n + l[k], 0);
  const every = lines.filter((l) => l.monthly);
  return { once: sum(lines.filter((l) => !l.monthly), "amount"), monthly: sum(every, "amount"), today: sum(lines, "due"), monthlyNow: sum(every, "due") };
}

export const price = (n: number, currency: Currency = "usd") => `${currency === "gbp" ? "£" : "$"}${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`;
export const usd = (n: number) => price(n);

export const onceFrom = (lines: Line[]) => lines.some((l) => l.from);

// A service's price as one short label, e.g. "$500, then $199 a month" or "From $950".
export function priceLabel(s: Service, currency: Currency = "usd") {
  if (s.call) return s.call;
  const p = priceIn(s, currency);
  const once = p.once !== undefined ? `${s.from ? "From " : ""}${price(p.once, currency)}` : "";
  const monthly = p.monthly !== undefined ? `${price(p.monthly, currency)} a month` : "";
  return [once, monthly].filter(Boolean).join(", then ");
}
