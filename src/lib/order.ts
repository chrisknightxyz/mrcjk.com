import { bundles, questions } from "@/content/site";
import { basketLines, basketTotals } from "@/lib/basket";

// What someone asked for in the start flow, as services with prices. `core` is ticked for them;
// `more` is offered beside it, never ticked. Anything not here is priced by reply.
const SUGGEST: Record<string, { core: string[]; more: string[] }> = {
  "New website": { core: ["Website build", "Hosting and care"], more: ["Online booking"] },
  "Redesign my website": { core: ["Website build", "Hosting and care"], more: ["Online booking"] },
  "Get found on Google": { core: ["Local SEO", "Google Business Profile"], more: ["Google Ads"] },
  "Get recommended by AI": { core: ["AEO"], more: ["AI visibility check"] },
  "Hosting and care": { core: ["Hosting and care"], more: [] },
  "AI for my business": { core: ["AI plan"], more: ["AI receptionist"] },
};
const flat = (needs: string[], k: "core" | "more") => needs.flatMap((n) => SUGGEST[n]?.[k] ?? []);

export function suggest(needs: string[]) {
  const core = Array.from(new Set(flat(needs, "core")));
  return { core, more: Array.from(new Set(flat(needs, "more"))).filter((t) => !core.includes(t)) };
}
export const unpriced = (needs: string[]) => needs.filter((n) => !SUGGEST[n]);

// The bundle that covers what's ticked for less, if there is one.
export function bundleFor(titles: string[]) {
  const cost = (id: string | null) => {
    const { today, monthly } = basketTotals(basketLines(titles, id));
    return today + monthly * 11;
  };
  return bundles
    .filter((b) => !b.call && b.includes.every((t) => titles.includes(t)) && cost(b.id) < cost(null))
    .sort((a, b) => cost(a.id) - cost(b.id))[0];
}

// The most someone said they'd spend to start, when they gave a figure.
const LIMITS = [1000, 5000];
export const budgetLimit = (answer?: string) => LIMITS[questions.find((q) => q.id === "budget")!.options.indexOf(answer ?? "")];
