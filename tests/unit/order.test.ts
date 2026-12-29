import { describe, expect, it } from "vitest";
import { questions } from "@/content/site";
import { findService } from "@/lib/basket";
import { budgetLimit, bundleFor, suggest, unpriced } from "@/lib/order";

describe("prices in the start flow", () => {
  it("only offers services that exist and can be priced", () => {
    for (const n of questions[0].options) {
      const { core, more } = suggest([n]);
      for (const t of [...core, ...more]) expect(findService(t)?.call, t).toBeUndefined(), expect(findService(t), t).toBeTruthy();
    }
    expect(unpriced(questions[0].options)).toEqual(["Something else"]);
  });
  it("never lists a service twice", () => {
    const { core, more } = suggest(questions[0].options);
    expect(new Set([...core, ...more]).size).toBe(core.length + more.length);
  });
  it("uses a bundle only when it covers everything and costs less", () => {
    expect(bundleFor(["Website build", "Hosting and care"])).toBeUndefined();
    expect(bundleFor(suggest(["New website", "Get found on Google"]).core)?.id).toBe("get-found");
  });
  it("reads the budget answers", () => {
    expect(questions.find((q) => q.id === "budget")!.options.map(budgetLimit)).toEqual([1000, 5000, undefined, undefined]);
  });
});
