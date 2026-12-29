import { bundles, services, type Bundle, type Service } from "@/content/site";

// What a basket costs, worked out the same way on the page and in /api/checkout, from the prices in
// content/site.ts. A bundle covers the services it includes; anything else is charged on its own.

export type Line = { name: string; amount: number; monthly: boolean; from?: boolean; halves?: boolean };

export const findService = (title: string): Service | undefined => services.find((s) => s.title === title);
export const findBundle = (id: string | null | undefined): Bundle | undefined => bundles.find((b) => b.id === id);

// A bundle's setup is a starting price when it includes something that has one.
export const bundleFrom = (b: Bundle) => b.includes.some((t) => findService(t)?.from);

// The services that can be bought online (everything with a price and no call).
export const buyable = (title: string) => {
  const s = findService(title);
  return !!s && !s.call && (s.once !== undefined || s.monthly !== undefined);
};

export function basketLines(titles: string[], bundleId?: string | null): Line[] {
  const bundle = findBundle(bundleId);
  const lines: Line[] = [];
  if (bundle && !bundle.call) {
    lines.push({ name: `${bundle.name} package`, amount: bundle.once, monthly: false, from: bundleFrom(bundle), halves: bundle.includes.some((t) => findService(t)?.halves) });
    if (bundle.monthly) lines.push({ name: `${bundle.name} package`, amount: bundle.monthly, monthly: true });
  }
  const covered = new Set(bundle && !bundle.call ? bundle.includes : []);
  // A new website already comes with its AEO and SEO.
  if (titles.includes("Website build") || bundle?.includes.includes("Website build")) covered.add("AEO and SEO setup");
  for (const title of Array.from(new Set(titles))) {
    if (covered.has(title) || !buyable(title)) continue;
    const s = findService(title)!;
    // A service with both prices has a setup fee and a monthly fee.
    if (s.once !== undefined) lines.push({ name: s.monthly !== undefined ? `${s.title} setup` : s.title, amount: s.once, monthly: false, from: s.from, halves: s.halves });
    if (s.monthly !== undefined) lines.push({ name: s.title, amount: s.monthly, monthly: true });
  }
  return lines;
}

// Stripe charges the first month of every monthly service at checkout, so "today" is the one-off
// items plus one month; after that, the monthly total each month until cancelled.
export function basketTotals(lines: Line[]) {
  const monthly = lines.filter((l) => l.monthly).reduce((n, l) => n + l.amount, 0);
  return { today: lines.filter((l) => !l.monthly).reduce((n, l) => n + l.amount, 0) + monthly, monthly };
}

// Some baskets start with a request instead of a payment. Hosting bought with a website doesn't,
// because it only starts once the site is live.
export function startsWithRequest(titles: string[], bundleId?: string | null) {
  const all = [...titles, ...(findBundle(bundleId)?.includes ?? [])].map(findService);
  const website = all.some((s) => s?.halves);
  return all.some((s) => s?.request && !(website && s.whenLive));
}

// What checkout charges now, and what's left. A website is half upfront and half when completed, and
// its monthly payments start once it's live. Everything else is charged now.
export function split(lines: Line[]) {
  const website = lines.find((l) => l.halves);
  if (!website) return { now: lines, second: 0, whenLive: 0, website };
  const first = Math.ceil(website.amount * 50) / 100;
  return {
    now: lines.filter((l) => !l.monthly).map((l) => (l.halves ? { ...l, name: `${l.name}: first half`, amount: first } : l)),
    second: Math.round((website.amount - first) * 100) / 100,
    whenLive: basketTotals(lines).monthly,
    website,
  };
}

export const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 })}`;

export const onceFrom = (lines: Line[]) => lines.some((l) => l.from);

// A service's price as one short label, e.g. "$500, then $199 a month" or "From $950".
export function priceLabel(s: Service) {
  if (s.call) return s.call;
  const once = s.once !== undefined ? `${s.from ? "From " : ""}${usd(s.once)}` : "";
  const monthly = s.monthly !== undefined ? `${usd(s.monthly)} a month` : "";
  return [once, monthly].filter(Boolean).join(", then ");
}
