import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/services", "/ai", "/work", "/pricing", "/privacy"];

test.beforeEach(({ page }) => page.route(/cal\.com|_vercel/, (r) => r.abort()));

for (const path of [...PAGES, "/thanks", "/nope"]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${path} in ${theme}: fits, loads cleanly and is accessible`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto(path);
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        // Against the width asked for: a phone reports a wider window once a page overflows, which would hide it.
        expect((await page.evaluate(() => document.documentElement.scrollWidth)) - width, `sideways scroll at ${width}`).toBeLessThanOrEqual(0);
        const cut = page.locator("main :is(h1, h2, h3, li, p, button)").evaluateAll((all) =>
          all.filter((e) => (e as HTMLElement).offsetParent && !e.closest(".theme-light") && getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent),
        );
        expect(await cut, `cut-off text at ${width}`).toEqual([]);
        if (width === 768) continue;
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        expect(violations.map((v) => `${width} ${v.id}: ${v.nodes.slice(0, 4).map((x) => `${x.target} ${x.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
      }
      expect(errors.filter((e) => path !== "/nope" || !e.includes("404"))).toEqual([]);
    });
  }
}

test("each page has its own title, description, canonical, h1, share card and valid data", async ({ request }) => {
  const seen = new Set<string>();
  for (const path of PAGES) {
    const html = await (await request.get(path)).text();
    const title = html.match(/<title>([^<]+)/)?.[1] ?? "";
    const description = html.match(/name="description" content="([^"]+)/)?.[1] ?? "";
    expect(title && description, path).toBeTruthy();
    expect(seen.has(title) || seen.has(description), path).toBe(false);
    seen.add(title).add(description);
    expect(html.match(/<h1/g), path).toHaveLength(1);
    expect(html, path).toContain(`rel="canonical" href="https://www.mrcjk.com${path === "/" ? "" : path}`);
    expect(html, path).toContain("og.jpg");
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
      const data = JSON.parse(json);
      const faq = [data, ...(data["@graph"] ?? [])].find((g) => g["@type"] === "FAQPage");
      const page = html.replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
      for (const q of faq?.mainEntity ?? []) expect(page, `${path} shows "${q.name}"`).toMatch(new RegExp(`<summary[^>]*>${q.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    }
  }
});

test("supporting files and errors answer properly", async ({ request }) => {
  for (const p of ["/llms.txt", "/robots.txt", "/sitemap.xml", "/icon.svg", "/og", "/og.jpg", "/favicon.ico"]) expect((await request.get(p)).status(), p).toBe(200);
  expect((await request.get("/nope")).status()).toBe(404);
  const llms = await (await request.get("/llms.txt")).text();
  for (const s of ["$1,299", "$129 a month", "chris@mrcjk.com"]) expect(llms).toContain(s);
});

test("every internal link goes somewhere", async ({ page, request }) => {
  const links = new Set<string>();
  for (const p of PAGES) {
    await page.goto(p);
    for (const h of await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) if (h.includes("localhost")) links.add(h);
  }
  for (const l of links) {
    const res = await request.get(l);
    expect(res.status(), l).toBe(200);
    const id = new URL(l).hash.slice(1);
    if (id) expect(await res.text(), l).toContain(`id="${id}"`);
  }
});

// The accessibility check can't judge text over a gradient, so this measures the pixels behind it.
for (const path of ["/pricing", "/ai"]) {
  test(`white text on coloured art is readable in light: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto(path);
    const text = page.locator('[style*="multiply"] :is(h3, p > span, p:not(:has(span)))');
    expect(await text.count()).toBeGreaterThan(2);
    for (const el of await text.all()) {
      await el.scrollIntoViewIfNeeded();
      const words = await el.innerText();
      await el.evaluate((e) => ((e as HTMLElement).style.color = "transparent"));
      const png = (await el.screenshot()).toString("base64");
      const worst = await page.evaluate(async (data) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }).getContext("2d")!;
        c.drawImage(img, 0, 0);
        const px = c.getImageData(0, 0, img.width, img.height).data;
        const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
        const all: number[] = [];
        for (let i = 0; i < px.length; i += 4) all.push(1.05 / (0.2126 * f(px[i]) + 0.7152 * f(px[i + 1]) + 0.0722 * f(px[i + 2]) + 0.05));
        return all.sort((a, b) => a - b)[Math.floor(all.length * 0.02)];
      }, png);
      expect(worst, words).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("own title or not, example screens stay whole on narrow phones", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/pricing", "/services", "/ai"]) {
    await page.goto(path);
    for (const width of [320, 330, 360, 768]) {
      await page.setViewportSize({ width, height: 900 });
      // Anything in an example screen that pokes past a box that hides what doesn't fit, or past its panel.
      const lost = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("main .theme-light, main .theme-light :is(p, span, svg), #how-it-works li a")]
          .filter((e) => e.getClientRects().length && e.closest(".theme-light, li")?.checkVisibility() && !e.parentElement?.closest("[aria-hidden=true]"))
          .flatMap((e) => {
            const r = document.createRange();
            r.selectNodeContents(e);
            // The words themselves, not just their box: text can run out of a pill that has stayed in place.
            // An address in a drawn browser bar is shortened with "…" on purpose, so there it's the box.
            const b = e.tagName === "A" || !e.textContent?.trim() || e.matches(".truncate") || e.querySelector(".truncate") ? e.getBoundingClientRect() : r.getBoundingClientRect();
            for (let up = e.parentElement; up && up.tagName !== "MAIN"; up = up.parentElement) {
              const u = up.getBoundingClientRect();
              if ((getComputedStyle(up).overflow === "hidden" || up.matches(".bg-stone, .bg-surface, .rounded-full, li > div")) && (b.right > u.right + 1 || b.left < u.left - 1 || b.bottom > u.bottom + 1 || b.top < u.top - 1)) return [e.textContent!.trim().slice(0, 40) || e.tagName];
            }
            return [];
          }),
      );
      expect(lost, `${path} at ${width}`).toEqual([]);
    }
  }
});
