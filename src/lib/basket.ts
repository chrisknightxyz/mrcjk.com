import { inWebsite, services, type Service, type ServiceId } from "@/content/site";
import { price } from "@/lib/currency";

// What an order costs, worked out the same way on the page and in /api/checkout, from content/site.ts.

export const find = (id: ServiceId): Service => services.find((s) => s.id === id)!;

// An order as it can really be placed: known services only, extras only with a website, nothing twice,
// and the retainer on its own, because it's paid monthly from today.
export function tidy(picks: unknown): ServiceId[] {
  const asked = Array.isArray(picks) ? picks : typeof picks === "string" ? picks.split(",") : [];
  const known = services.filter((s) => asked.includes(s.id) && !s.call).map((s) => s.id);
  if (known.includes("retainer")) return ["retainer"];
  return known.filter((id) => (known.includes("website") ? !inWebsite.includes(id) : !find(id).add));
}

// What a choice already covers, so nobody buys it twice: a new website has its search setup, and the retainer has everything.
export const covered = (chosen: ServiceId[]): ServiceId[] => (chosen.includes("retainer") ? ["website", "seo", "profile", "automation"] : chosen.includes("website") ? inWebsite : []);

// `due` is what's paid when ordering: half of a website, nothing yet for its hosting (it starts at launch), and everything else in full.
export type Line = { id: ServiceId; name: string; amount: number; due: number; monthly: boolean };

export const lines = (picks: ServiceId[]): Line[] =>
  tidy(picks).map((id) => {
    const s = find(id);
    const amount = (s.once ?? s.monthly)!;
    return { id, name: s.title, amount, due: id === "hosting" ? 0 : s.half ? amount / 2 : amount, monthly: s.once === undefined };
  });

// Paid today, paid when the website is completed, monthly from today and monthly from launch.
export function totals(picks: ServiceId[]) {
  const all = lines(picks);
  const sum = (n: (l: Line) => number) => all.reduce((t, l) => t + n(l), 0);
  return {
    today: sum((l) => l.due),
    later: sum((l) => (l.monthly ? 0 : l.amount - l.due)),
    once: sum((l) => (l.monthly ? 0 : l.amount)),
    monthly: sum((l) => (l.monthly ? l.due : 0)),
    atLaunch: sum((l) => (l.monthly ? l.amount - l.due : 0)),
  };
}

export const startLink = (...picks: ServiceId[]) => `/start?pick=${picks.join(",")}`;

export const usd = price;

// A service's price as one short label, e.g. "From $1,995" or "From $95 a month". Always "From": each project is priced on what it needs.
export const priceLabel = (s: Service) => `From ${price((s.once ?? s.monthly)!)}${s.monthly !== undefined ? " a month" : ""}`;
