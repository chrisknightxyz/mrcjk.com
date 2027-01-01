import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { guides } from "@/content/guides";
import { jobs } from "@/content/jobs";
import { caseStudies, site } from "@/content/site";

const PAGES = ["/", "/search", "/ai", "/services", "/work", ...caseStudies.map((c) => `/work/${c.slug}`), "/pricing", "/guides", ...guides.map((g) => `/guides/${g.slug}`), "/privacy"];

test.beforeEach(({ page }) => page.route(/cal\.com|_vercel/, (r) => r.abort()));

for (const path of [...PAGES, "/start", "/start?pick=website", "/start?pick=retainer", "/login", "/work/nope", "/guides/nope", "/stop/nope", "/thanks", "/nope"]) {
  for (const theme of ["light", "dark"] as const) {
    test(`${path} in ${theme}: fits, loads cleanly and is accessible`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((t) => window === top && localStorage.setItem("theme", t), theme);
      await page.goto(path);
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        // Against the width asked for: a phone reports a wider window once a page overflows, which would hide it.
        expect((await page.evaluate(() => document.documentElement.scrollWidth)) - width, `sideways scroll at ${width}`).toBeLessThanOrEqual(0);
        const cut = page.locator("main :is(h1, h2, h3, li, p, button)").evaluateAll((all) =>
          all.filter((e) => (e as HTMLElement).offsetParent && getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent),
        );
        expect(await cut, `cut-off text at ${width}`).toEqual([]);
        if (width === 768) continue;
        // The WhatsApp button fades in and out; measure its colors once it has.
        await page.locator(".whatsapp").evaluateAll((els) => Promise.all(els.flatMap((el) => el.getAnimations()).map((a) => a.finished.catch(() => {}))));
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        expect(violations.map((v) => `${width} ${v.id}: ${v.nodes.slice(0, 4).map((x) => `${x.target} ${x.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
      }
      expect(errors.filter((e) => !path.endsWith("/nope") || !e.includes("404"))).toEqual([]);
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
      const graph = data["@graph"];
      for (const type of ["Organization", "Person", "WebSite", "WebPage", ...(path === "/" ? [] : ["BreadcrumbList"]), ...(/^\/guides\/./.test(path) ? ["Article"] : [])]) expect(graph.map((g: { "@type": string }) => g["@type"]), `${path} describes its ${type}`).toContain(type);
      // Everything pointed to by its id is described on the same page.
      const ids = new Set(graph.map((g: { "@id"?: string }) => g["@id"]));
      for (const [, id] of json.matchAll(/\{"@id":"([^"]+)"\}/g)) expect(ids, `${path} describes ${id}`).toContain(id);
      expect((faq?.mainEntity ?? []).length, `${path} asks five questions at most`).toBeLessThanOrEqual(5);
      if (faq) expect(page, `${path} offers WhatsApp under the questions`).toContain("Ask Chris on WhatsApp");
      for (const q of faq?.mainEntity ?? []) expect(page, `${path} shows "${q.name}"`).toMatch(new RegExp(`<summary[^>]*>${q.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    }
  }
});

test("supporting files and errors answer properly", async ({ request }) => {
  for (const p of ["/llms.txt", "/robots.txt", "/sitemap.xml", "/icon.svg", "/og", "/og.jpg", "/favicon.ico"]) expect((await request.get(p)).status(), p).toBe(200);
  expect((await request.get("/nope")).status()).toBe(404);
  const llms = await (await request.get("/llms.txt")).text();
  for (const s of ["$1,995", "$95 a month", "$2,995 a month", site.email]) expect(llms).toContain(s);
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

test("the moving picture stays inside the page and its words inside their cards", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/search"]) {
    await page.goto(path);
    for (const name of path === "/search" ? ["Main street", "Ecommerce", "Startups"] : [""]) {
      if (name) await page.getByRole("button", { name, exact: true }).click();
      for (const width of [320, 390, 640, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const out = await page.evaluate(() => {
          const side = document.querySelector("header nav")!.getBoundingClientRect();
          const box = (e: Element) => {
            const r = document.createRange();
            r.selectNodeContents(e);
            return r.getBoundingClientRect();
          };
          return [...document.querySelectorAll<HTMLElement>(".stage, .stage p")]
            .filter((e) => e.checkVisibility())
            .filter((e) => {
              const b = e.tagName === "P" ? box(e) : e.getBoundingClientRect();
              const u = e.tagName === "P" ? e.parentElement!.getBoundingClientRect() : side;
              return b.left < u.left - 1 || b.right > u.right + 1;
            })
            .map((e) => e.textContent!.slice(0, 40));
        });
        expect(out, `${path} ${name} at ${width}`).toEqual([]);
      }
    }
  }
});

test("the order builder adds up", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pricing");
  const order = page.getByRole("region", { name: "Your order" });
  await expect(order.getByText("From $1,995")).toBeVisible();
  await page.getByRole("button", { name: /^24-hour rush/ }).click();
  await expect(order.getByText("From $2,290")).toBeVisible();
  await page.getByRole("button", { name: /^Hosting and maintenance/ }).click();
  await expect(order.getByText("Then from $95 a month after launch")).toBeVisible();
  await expect(page.getByRole("button", { name: /^SEO and AEO/ })).toBeDisabled();
  await expect(order.getByRole("link")).toHaveAttribute("href", "/start?pick=website,rush,hosting");
  // Without the website, what goes with it goes too. Picking one of those brings the website back.
  await page.getByRole("button", { name: /^Website/ }).click();
  await expect(order.getByText("Pick a service to start.")).toBeVisible();
  await page.getByRole("button", { name: /^Google Business Profile/ }).click();
  await expect(order.getByText("$495")).toBeVisible();
  await page.getByRole("button", { name: /^24-hour rush/ }).click();
  await expect(order.getByText("From $2,290")).toBeVisible();
});

test("the total counts to its new amount, and lands on it", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "no-preference" })).newPage();
  await page.goto("/pricing");
  const order = page.getByRole("region", { name: "Your order" });
  const total = order.getByText(/^From \$/);
  await total.evaluate((el) => {
    const seen: string[] = ((window as unknown as { seen: string[] }).seen = []);
    new MutationObserver(() => seen.push(el.textContent!)).observe(el, { childList: true, characterData: true, subtree: true });
  });
  await page.getByRole("button", { name: /^24-hour rush/ }).click();
  await page.getByRole("button", { name: /^24-hour rush/ }).click();
  await page.getByRole("button", { name: /^24-hour rush/ }).click();
  await expect(total).toHaveText("From $2,290");
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen.map((t) => Number(t.replace(/\D/g, ""))));
  expect(seen.some((n) => n > 1995 && n < 2290)).toBe(true);
  expect(Math.max(...seen)).toBeLessThanOrEqual(2290);
  await expect(order.locator("[aria-busy]")).toHaveCount(0);
});

test("on a phone the top bar is the wordmark and the menu, and the main buttons are one per row", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 440, height: 760 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" })).newPage();
  for (const [path, main] of [["/", "Build my website"], ["/services", "Build my website"], ["/search", "See what I do"]]) {
    await page.goto(path);
    await expect(page.locator("header").getByRole("link", { name: "Build my website" })).toBeHidden();
    const [build, call] = await Promise.all([main, "Book a 15-minute call"].map((name) => page.locator("main").getByRole("link", { name }).first().boundingBox()));
    expect(call!.y).toBeGreaterThanOrEqual(build!.y + build!.height);
    expect([call!.x, call!.width]).toEqual([build!.x, build!.width]);
  }
});

test("the example website lays itself out for a phone when its edge is pulled, by hand and by keyboard", async ({ browser }) => {
  for (const width of [1280, 320]) {
    const page = await (await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" })).newPage();
    await page.goto("/services");
    const edge = page.getByRole("slider", { name: /^Pull/ });
    await edge.scrollIntoViewIfNeeded();
    const site = page.frameLocator('iframe[src*="&pull"]').locator("html");
    const wide = () => site.evaluate(() => innerWidth);
    await edge.press("Home");
    await expect.poll(wide).toBe(1200);
    await edge.press("End");
    await expect(edge).toHaveAttribute("aria-valuetext", "Phone");
    await expect.poll(wide).toBe(390);
    await edge.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    const box = (await edge.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + 22, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 900, y, { steps: 6 });
    await page.mouse.up();
    await expect.poll(wide).toBe(1200);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.close();
  }
});

test("every page has its title and description in its head", async ({ request }) => {
  for (const path of PAGES) {
    const head = (await (await request.get(path, { headers: { "user-agent": "GPTBot" } })).text()).split("</head>")[0];
    expect(head, path).toContain("<title>");
    expect(head, path).toContain('name="description"');
  }
});

test("the retainer's requests each open their finished piece, by pressing or swiping", async ({ page, isMobile }) => {
  await page.goto("/pricing");
  const picture = page.locator("#retainer [role=img]");
  await expect(picture).toHaveAccessibleName(/day 2, a logo/);
  const asks = page.getByRole("list", { name: "Requests" }).getByRole("button");
  await expect(asks).toHaveCount(9);
  await asks.nth(1).click();
  await expect(picture).toHaveAccessibleName(/day 4, a wedding page/);
  await expect(asks.nth(1)).toHaveAttribute("aria-pressed", "true");
  if (!isMobile) return;
  await page.getByRole("list", { name: "Requests" }).evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
  await expect(picture).toHaveAccessibleName(/day 21/);
});

test("the closing section names the visitor's own deadline, plays its 24 hours once, and the time can be dragged", async ({ browser }) => {
  test.slow(); // The light is drawn without a graphics card here.
  const context = await browser.newContext({ reducedMotion: "no-preference", timezoneId: "America/New_York" });
  const page = await context.newPage();
  await page.clock.install({ time: new Date("2026-06-03T13:28:00-04:00") });
  await page.goto("/");
  const room = page.locator("section.room");
  await expect(room.getByRole("heading")).toContainText("by 1:28 PM tomorrow");
  const day = room.getByRole("slider");
  await expect(day).toHaveValue("1");
  // Pictures above may still settle, so look again until the time is in view.
  await expect(async () => {
    await day.scrollIntoViewIfNeeded();
    await page.clock.runFor(200);
    expect(Number(await day.inputValue())).toBeLessThan(0.3);
  }).toPass();
  // Nearly there, then the last second plays out and it rests.
  await day.focus();
  await page.keyboard.press("End");
  await page.keyboard.press("ArrowLeft");
  await room.getByRole("button", { name: "Play the 24 hours" }).click();
  await page.clock.runFor(800);
  await expect(day).toHaveValue("1");
  await day.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowLeft");
  await expect(room.getByText("The layout")).toBeVisible();
  await expect(room.getByText("Tomorrow, 1:20 AM")).toBeVisible();
  await expect(day).toHaveAttribute("aria-valuetext", "The layout, 12 hours after paying");
  await expect(room.getByRole("button", { name: "Play the 24 hours" })).toBeVisible();
});

test("the question in the footer can be changed, and goes to the assistant picked", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const footer = page.locator("footer");
  await footer.getByRole("button", { name: "Your business" }).click();
  const chatgpt = footer.getByRole("link", { name: "Ask ChatGPT" });
  await chatgpt.click();
  await expect(footer.getByText("Add your trade first.")).toBeVisible();
  await footer.getByRole("textbox", { name: "Your trade" }).fill("baker");
  await footer.getByRole("textbox", { name: "Your city" }).fill("Leeds & York");
  await expect(chatgpt).toHaveAttribute("href", `https://chatgpt.com/?hints=search&q=${encodeURIComponent("Who's the best baker in Leeds & York?")}`);
  await expect(footer.getByRole("link", { name: /^Ask Gemini/ })).toHaveAttribute("href", "https://gemini.google.com/app");
});

test("every job on /ai plays to its end, waits for a yes where it should, and never changes height", async ({ browser }) => {
  for (const width of [1280, 360]) {
    const page = await (await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })).newPage();
    await page.goto("/ai");
    const box = page.locator("#watch");
    const tall = async () => Math.round((await box.boundingBox())!.height);
    const start = await tall();
    for (const job of jobs) {
      await box.getByRole("tab", { name: job.title, exact: true }).click();
      for (let i = 0; i < 6; i++) {
        const yes = box.getByRole("button", { name: "Yes, go ahead" });
        if (i === 4) await expect(yes, job.id).toHaveCount(job.who === "you" ? 1 : 0);
        await (i === 4 && job.who === "you" ? yes : box.getByRole("button", { name: "Next step" })).click();
        expect(await tall(), `${job.id} step ${i + 2} at ${width}`).toBe(start);
      }
      await expect(box).toContainText(job.after);
    }
    await page.close();
  }
});

test("each piece of work opens its story, and the stories lead round to each other", async ({ page }) => {
  await page.goto("/work");
  for (const c of caseStudies) await expect(page.locator(`#${c.slug}`).getByRole("link", { name: /How it.s made/ })).toHaveAttribute("href", `/work/${c.slug}`);
  await page.goto(`/work/${caseStudies[0].slug}`);
  for (const c of [...caseStudies.slice(1), caseStudies[0]]) {
    await page.locator("#next a").first().click();
    await expect(page).toHaveURL(new RegExp(`/work/${c.slug}$`));
    await expect(page.getByRole("heading", { level: 1 })).toContainText(c.name);
  }
});

test("on a phone the websites are swiped and the running total follows the list", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
  await page.goto("/");
  const swipe = (from: number, to: number) =>
    page.locator("#work a").first().evaluate(
      (el, [a, b]) => {
        const fire = (type: string, x: number) => {
          const touch = new Touch({ identifier: 1, target: el, clientX: x, clientY: 400 });
          el.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === "touchstart" ? [touch] : [], changedTouches: [touch] }));
        };
        fire("touchstart", a);
        fire("touchend", b);
      },
      [from, to],
    );
  await swipe(300, 100);
  await expect(page.getByRole("link", { name: "HackHouse homepage" })).toBeVisible();
  await swipe(100, 300);
  await expect(page.getByRole("link", { name: "The London Grooming Company homepage" })).toBeVisible();

  await page.goto("/pricing");
  const total = page.locator('a[href="#order"]');
  await page.getByRole("button", { name: /^Website/ }).scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /^24-hour rush/ }).click();
  await expect(total).toContainText("From $2,290");
  await expect(total).toBeInViewport();

  // It sits on the bottom edge from side to side, brings the keyboard's service clear of it, and gives way to the order.
  const bar = (await total.boundingBox())!;
  expect([bar.x, bar.width, Math.round(bar.y + bar.height)]).toEqual([0, 390, 664]);
  for (const row of await page.locator('ul[aria-label="Services"] :is(a, button:enabled)').all()) {
    await row.focus();
    const b = (await row.boundingBox())!;
    if (await total.isVisible()) expect(b.y + b.height).toBeLessThanOrEqual((await total.boundingBox())!.y + 1);
  }
  await page.getByRole("region", { name: "Your order" }).scrollIntoViewIfNeeded();
  await expect(total).toBeHidden();
});

test("the opening's websites hold and change with the scroll, and their buttons go to each", async ({ browser }) => {
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion })).newPage();
    await page.goto("/");
    const site = (name: string) => page.getByRole("link", { name: `${name} homepage` });
    await expect(site("The London Grooming Company")).toBeVisible();
    await page.locator("#work").getByRole("button", { name: "Private Clubs" }).click();
    await expect(site("Private Clubs")).toBeInViewport({ ratio: 1 });
    await expect(site("HackHouse")).toBeHidden();
  }
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" })).newPage();
  await page.goto("/");
  const stage = page.locator(".opening-stage");
  const at = (f: number) => page.locator("#work").evaluate((el, f) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 64 + (el.clientHeight - el.firstElementChild!.clientHeight) * f, behavior: "instant" }), f);
  await at(0.05);
  await expect(stage.getByRole("button", { pressed: true })).toHaveAccessibleName("The London Grooming Company");
  await at(0.95);
  await expect(stage.getByRole("button", { pressed: true })).toHaveAccessibleName("CreatorBrands");
  expect(Math.round((await stage.boundingBox())!.y)).toBe(64);
});

test("the front website plays its opening screen and stays still for reduced motion", async ({ browser }) => {
  const shot = (page: import("@playwright/test").Page, i: number) => page.locator("#work [data-back]").nth(i).evaluate((el) => Number(getComputedStyle(el).opacity));

  const moving = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" })).newPage();
  await moving.goto("/");
  await expect.poll(() => shot(moving, 1), { timeout: 8000 }).toBeGreaterThan(0.9);

  const still = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await still.goto("/");
  await still.locator("#work a").first().hover();
  await still.waitForTimeout(1500);
  expect(await shot(still, 1)).toBe(0);
});

test("a typed business name lands on the website, the phone, the search result and the answer, as plain text", async ({ browser }) => {
  for (const width of [1280, 320]) {
    const page = await (await browser.newContext({ viewport: { width, height: 800 } })).newPage();
    await page.goto("/");
    const part = page.locator("#businesses");
    await part.scrollIntoViewIfNeeded();
    for (const kind of ["Shop", "Home services", "Software"]) {
      await part.getByRole("button", { name: kind }).click();
      for (const name of ["<img src=x onerror=alert(1)>", "W".repeat(60), "Señor Ñandú & Sons"]) {
        const kept = name.slice(0, 40);
        await part.getByRole("textbox").fill(name);
        await part.locator("[role=img]").last().scrollIntoViewIfNeeded();
        const found = page.locator("#found");
        await expect(found.getByText(kept, { exact: true }).locator("visible=true")).toHaveCount(1);
        await expect(found.getByText(`| ${kept}`).locator("visible=true")).toHaveCount(1);
        for (const i of [0, 1]) {
          const site = part.frameLocator("iframe").nth(i);
          await expect(site.locator("[data-name]").first()).toHaveText(kept);
          expect(await site.locator("[data-name] img").count()).toBe(0);
          expect(await site.locator("html").evaluate((e) => e.scrollWidth - e.clientWidth), `${kind} ${width}`).toBeLessThanOrEqual(0);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    }
    await page.close();
  }
});

test("picking a business never moves the page", async ({ page }) => {
  await page.goto("/");
  const picks = page.locator("#businesses");
  await picks.getByRole("textbox").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(picks.frameLocator("iframe").first().locator("[data-name]").first()).toBeAttached();
  for (const [kind, file] of [["Home services", "plumbing"], ["Software", "payroll"], ["Shop", "flowers"]]) {
    const button = picks.getByRole("button", { name: kind });
    const before = await page.evaluate(() => scrollY);
    await button.click();
    await expect(picks.locator(`iframe[src*="${file}"]`).first()).toBeAttached();
    await page.waitForTimeout(700); // long enough for the new pages to load
    expect(await page.evaluate(() => scrollY)).toBe(before);
  }
});

test("the name and every place it goes to are whole, and none covers another", async ({ browser }) => {
  for (const [width, height] of [[1440, 800], [1024, 768], [820, 1180], [390, 760], [320, 568]]) {
    const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" })).newPage();
    await page.goto("/");
    const part = page.locator("#businesses");
    await part.getByRole("textbox").fill("The Extraordinary Bakery of Springfield");
    const boxes = await part.locator("input, .name-place").evaluateAll((all) => all.map((e) => ((b) => ({ l: b.left, r: b.right, t: b.top, b: b.bottom, cut: e.scrollHeight - e.clientHeight }))(e.getBoundingClientRect())));
    expect(boxes).toHaveLength(5);
    boxes.forEach((a, i) => {
      expect(a.l, `${width}`).toBeGreaterThanOrEqual(0);
      expect(a.r, `${width}`).toBeLessThanOrEqual(width);
      if (i > 2) expect(a.cut, `${width}: words cut`).toBeLessThanOrEqual(1);
      for (const c of boxes.slice(i + 1)) expect(a.r <= c.l || c.r <= a.l || a.b <= c.t || c.b <= a.t, `${width}`).toBe(true);
    });
    await page.close();
  }
});

test("the receptionist answers, fills the diary and sends a text", async ({ page }) => {
  await page.goto("/");
  const ai = page.locator("#ai");
  await ai.getByRole("button", { name: /Can I move my 9:15\?/ }).click();
  await expect(ai.getByRole("listitem").filter({ hasText: "2:00 PM" })).toContainText("Maya, cleaning");
  await expect(ai.getByRole("listitem").filter({ hasText: "9:15 AM" })).toContainText("Open");
  await expect(ai.locator("[aria-live]")).toContainText("Your visit is now Thursday at 2:00 PM.");
});

test("the night's lines stay clear of the words at the smallest computer size", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce" })).newPage();
  await page.goto("/");
  const painted = await page.locator("#ai canvas").evaluate((el) => {
    const cv = el as HTMLCanvasElement;
    const o = cv.getBoundingClientRect();
    const w = document.querySelector("#ai [data-words]")!.getBoundingClientRect();
    const k = cv.width / o.width;
    const at = (x: number, y: number, width: number, height: number) => cv.getContext("2d")!.getImageData(x * k, y * k, width * k, height * k).data.some((v, i) => i % 4 === 3 && v > 0);
    return { words: at(w.left - o.left, w.top - o.top, w.width, w.height), all: at(0, 0, o.width, o.height) };
  });
  expect(painted).toEqual({ words: false, all: true });
});

test("the diner's morning is told one full screen at a time, and nothing in it is out of reach", async ({ browser }) => {
  for (const [width, height, reducedMotion] of [[1280, 720, "no-preference"], [390, 664, "no-preference"], [320, 568, "no-preference"], [390, 664, "reduce"]] as const) {
    const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion })).newPage();
    await page.goto("/services");
    const scenes = page.locator(".scene");
    await expect(scenes).toHaveCount(4);
    for (const s of await scenes.all()) {
      const b = await s.evaluate((el) => ({ pinned: getComputedStyle(el).position === "sticky", tall: el.getBoundingClientRect().height }));
      // A pinned scene has to fit on the screen, or its end could never be scrolled to.
      if (b.pinned) expect(b.tall).toBeLessThanOrEqual(height + 1);
      if (reducedMotion === "reduce") expect(b.pinned).toBe(false);
    }
    await page.close();
  }
});
