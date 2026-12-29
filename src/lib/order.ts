import { budgets, bundles, questionsIn } from "@/content/site";
import { basketLines, basketTotals } from "@/lib/basket";
import type { Currency } from "@/lib/currency";

// What someone asked for in the start flow, as services with prices. `core` is ticked for them;
// `more` is offered beside it, never ticked. A need with no `core` is priced by reply.
const SUGGEST: Record<string, { core: string[]; more: string[] }> = {
  "New website": { core: ["Website build", "Hosting and maintenance"], more: ["Google Business Profile setup", "Connect a tool"] },
  "Redesign my website": { core: ["Website build", "Hosting and maintenance"], more: ["Google Business Profile setup", "Connect a tool"] },
  "SEO and AEO": { core: ["AEO and SEO setup"], more: ["Search growth", "AI visibility check"] },
  "Google Business Profile": { core: ["Google Business Profile setup"], more: [] },
  "AI transformation": { core: ["AI plan"], more: ["AI transformation", "AI training"] },
  Automation: { core: ["One automation"], more: ["AI receptionist", "Website chat"] },
  "Hosting and maintenance": { core: ["Hosting and maintenance"], more: [] },
};
const flat = (needs: string[], k: "core" | "more") => needs.flatMap((n) => SUGGEST[n]?.[k] ?? []);

export function suggest(needs: string[]) {
  const all = Array.from(new Set(flat(needs, "core")));
  // A new website already comes with its AEO and SEO.
  const core = all.includes("Website build") ? all.filter((t) => t !== "AEO and SEO setup") : all;
  return { core, more: Array.from(new Set(flat(needs, "more"))).filter((t) => !core.includes(t)) };
}
export const unpriced = (needs: string[]) => needs.filter((n) => !SUGGEST[n]?.core.length);

// The bundle that covers what's ticked for less, if there is one.
export function bundleFor(titles: string[], currency: Currency = "usd") {
  const cost = (id: string | null) => {
    const { once, monthly } = basketTotals(basketLines(titles, id, currency));
    return once + monthly * 12;
  };
  return bundles
    .filter((b) => !b.call && b.includes.every((t) => titles.includes(t)) && cost(b.id) < cost(null))
    .sort((a, b) => cost(a.id) - cost(b.id))[0];
}

// The most someone said they'd spend to start, when they gave a figure.
export const budgetLimit = (answer?: string, currency: Currency = "usd"): number | undefined => budgets[currency][questionsIn(currency).find((q) => q.id === "budget")!.options.indexOf(answer ?? "")];
