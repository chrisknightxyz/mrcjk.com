import { describe, expect, it } from "vitest";
import { bundles, questions, services } from "@/content/site";
import { basketLines, findService } from "@/lib/basket";
import { budgetLimit, bundleFor, suggest, unpriced } from "@/lib/order";

describe("prices in the start flow", () => {
  it("only offers services that exist and can be priced", () => {
    for (const n of questions[0].options) {
      const { core, more } = suggest([n]);
      for (const t of [...core, ...more]) {
        expect(findService(t), t).toBeTruthy();
        expect(findService(t)?.call, t).toBeUndefined();
      }
    }
    expect(unpriced(questions[0].options)).toEqual(["Something else"]);
  });
  it("never lists a service twice", () => {
    const { core, more } = suggest(questions[0].options);
    expect(new Set([...core, ...more]).size).toBe(core.length + more.length);
  });
  it("uses a bundle only when it covers everything and costs less", () => {
    expect(bundleFor(["Website build", "Hosting and maintenance"])).toBeUndefined();
    expect(bundleFor(suggest(["New website", "Google Business Profile"]).core)).toBeUndefined();
    expect(bundleFor(["Website build", "Google Business Profile setup", "Hosting and maintenance", "Search growth"])?.id).toBe("launch-and-grow");
  });
  it("never charges for AEO and SEO on top of a new website", () => {
    expect(suggest(["New website", "SEO and AEO"]).core).toEqual(["Website build", "Hosting and maintenance"]);
    expect(basketLines(["Website build", "AEO and SEO setup"]).map((l) => l.name)).toEqual(["Website build"]);
  });
  it("reads the budget answers", () => {
    expect(questions.find((q) => q.id === "budget")!.options.map((o) => budgetLimit(o))).toEqual([2000, 7500, undefined, undefined]);
  });
  it("never sells a package for more than its parts", () => {
    for (const b of bundles) {
      const parts = b.includes.map((t) => findService(t)!);
      expect(b.once).toBeLessThanOrEqual(parts.reduce((n, s) => n + (s.once ?? 0), 0));
      if (b.monthly) expect(b.monthly).toBeLessThanOrEqual(parts.reduce((n, s) => n + (s.monthly ?? 0), 0));
    }
  });
  it("only takes payment first for a website's first half and work with a fixed price and scope", () => {
    expect(services.filter((s) => !s.request).map((s) => s.title)).toEqual([
      "Website build",
      "AEO and SEO setup",
      "Google Business Profile setup",
      "AI visibility check",
      "AI plan",
      "AI training",
      "Connect a tool",
    ]);
  });
});
