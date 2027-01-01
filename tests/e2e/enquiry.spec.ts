import { expect, test, type Page } from "@playwright/test";
import { contact, site } from "@/content/site";

// Ordering while online payment is off: the order is sent to Chris.
const MOCK = `http://127.0.0.1:${process.env.MOCK_PORT ?? 3011}`;
let n = 0;
type Mail = { to: string; subject: string; text: string };
const state = async (page: Page) => (await page.request.get(`${MOCK}/state`)).json() as Promise<{ emails: Mail[]; tried: number }>;
const behave = (page: Page, data: object) => page.request.post(`${MOCK}/state`, { data });
const ownerMail = async (page: Page) => (await state(page)).emails.filter((e) => e.to === site.email);

test.beforeEach(async ({ page }) => {
  await page.request.post(`${MOCK}/reset`);
  await page.setExtraHTTPHeaders({ "x-real-ip": `10.1.${process.pid % 250}.${++n}` });
  await page.route(/cal\.com|vercel/, (r) => r.abort());
});

const hosting = (page: Page, name: RegExp) => page.getByRole("radio", { name });
const rush = (page: Page) => page.getByRole("switch", { name: /Every page in 24 hours/ });
const send = (page: Page) => page.getByRole("button", { name: /Send my order|Try again/ });
const h1 = (page: Page) => page.getByRole("heading", { level: 1 });

async function toOptions(page: Page, path = "/start?pick=website") {
  await page.goto(path);
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 2 of 3")).toBeVisible();
}
async function fill(page: Page) {
  await page.getByLabel("Your name").fill("Sam Dale");
  await page.getByLabel("Business name").fill("Dale & Sons");
}

test("a website order reaches Chris and is confirmed", async ({ page }) => {
  await page.goto("/work");
  await page.locator("main").getByRole("link", { name: "Build my website" }).last().click();
  await expect(h1(page)).toContainText("Let's build your website");
  // The price is there before anything is asked for.
  await expect(page.getByText("From $1,995")).toBeVisible();
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(h1(page)).toBeFocused();
  const order = page.getByRole("region", { name: "Your order" });
  await expect(order).toContainText("$997.50");
  // Nothing is ticked for them.
  await expect(rush(page)).not.toBeChecked();
  for (const r of await page.getByRole("radio").all()) await expect(r).not.toBeChecked();
  await rush(page).click();
  await expect(order).toContainText("$1,292.50");
  await hosting(page, /Host it for me/).check();
  await expect(order).toContainText("$95 a month");
  await fill(page);
  await send(page).click();
  await expect(h1(page)).toContainText("Thanks, Sam");
  await expect(page.getByText("within 24 hours of paying")).toBeVisible();
  const [mail] = await ownerMail(page);
  expect(mail.subject).toBe("Website request: Dale & Sons");
  expect(mail.text).toContain("Wants: Website, 24-hour rush, Hosting and maintenance");
  expect(mail.text).toContain("From $1,292.50 to start, from $997.50 when completed, from $95 a month from launch (US dollars)");
  expect((await state(page)).emails.map((e) => e.to)).toEqual([site.email, "sam@example.com"]);
});

test("a link that names nothing asks what's needed first, and the answer can be changed", async ({ page }) => {
  await page.goto("/work");
  await page.goto("/start");
  await expect(h1(page)).toContainText("What do you need?");
  const box = (name: RegExp) => page.getByRole("checkbox", { name });
  const on = (name: RegExp) => page.locator("label", { has: box(name) }).click();
  const next = page.locator("main").getByRole("button", { name: "Continue" });
  await expect(page.locator("main").getByRole("link", { name: /Not sure/ })).toHaveAttribute("href", contact.calUrl);
  // Nothing is ticked for them, and nothing goes on without a choice.
  for (const b of await page.getByRole("checkbox").all()) await expect(b).not.toBeChecked();
  await next.click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Pick at least one");
  // Two at once, with one total.
  await on(/Get my website found/);
  await on(/Get on Google Maps/);
  await expect(page.getByText("From $1,490")).toBeVisible();
  await next.click();
  await expect(h1(page)).toContainText("Start your order");
  await expect(page.getByText("Step 2 of 4")).toBeVisible();
  await expect(page.locator("main")).toContainText("SEO and AEO");
  await expect(page.locator("main")).toContainText("Google Business Profile");
  // Going back keeps the choices. A website already has both, so they can't be paid for twice.
  await page.getByRole("button", { name: "Change what I need" }).click();
  await expect(box(/Get on Google Maps/)).toBeChecked();
  await on(/A new website/);
  await expect(box(/Get on Google Maps. Already included/)).toBeDisabled();
  await expect(box(/Get my website found. Already included/)).toBeDisabled();
  await next.click();
  await expect(h1(page)).toContainText("Let's build your website");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 3 of 4")).toBeVisible();
  // A refresh stays where it was.
  await page.reload();
  await expect(page.getByText("Step 3 of 4")).toBeVisible();
});

test("AI automation can be asked for with a website, and is told to Chris but never charged", async ({ page }) => {
  await page.goto("/start");
  const on = (name: RegExp) => page.locator("label", { has: page.getByRole("checkbox", { name }) }).click();
  await on(/Take a job off my hands/);
  // On its own it starts with the call.
  await expect(page.locator("main").getByRole("button", { name: "Book a 15-minute call" })).toBeVisible();
  await on(/A new website/);
  await page.locator("main").getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  const order = page.getByRole("region", { name: "Your order" });
  await expect(order).toContainText("Agreed on a call");
  await expect(order).toContainText("$997.50");
  await hosting(page, /host it myself/).check();
  await fill(page);
  await send(page).click();
  await expect(h1(page)).toContainText("Thanks, Sam");
  await expect(page.getByText("The AI automation starts with a call")).toBeVisible();
  const [mail] = await ownerMail(page);
  expect(mail.text).toContain("Wants: Website");
  expect(mail.text).toContain("Also wants: AI automation, from $1,495");
  expect(mail.text).toContain("From $997.50 to start, from $997.50 when completed");
});

test("the email is kept with the ad they came from, and a failure there never stops the order", async ({ page }) => {
  await page.goto("/?utm_source=google&utm_campaign=sites");
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("source"))).toContain("google");
  await page.goto("/pricing");
  await toOptions(page);
  await expect.poll(async () => JSON.stringify(await state(page))).toContain("utm_source: google, utm_campaign: sites, page: /");
  await page.evaluate(() => sessionStorage.clear());
  await page.goto("/privacy");
  await page.route("**/api/lead", (r) => r.abort());
  await toOptions(page);
});

test("a service that isn't a website asks no website questions and promises no homepage", async ({ page }) => {
  await page.goto("/search");
  await page.getByRole("link", { name: "Order SEO and AEO" }).click();
  await expect(h1(page)).toContainText("Start your order");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Your name")).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(0);
  await fill(page);
  await expect(page.locator("main")).not.toContainText(/homepage/i);
  await send(page).click();
  await expect(h1(page)).toContainText("Thanks, Sam");
  await expect(page.locator("main")).not.toContainText(/homepage/i);
  expect((await ownerMail(page))[0].text).toContain("Wants: SEO and AEO");
});

test("the retainer says it renews and how it's refunded before it's sent", async ({ page }) => {
  // The old address still works.
  await page.goto("/retainer");
  await expect(page).toHaveURL(/\/pricing#retainer$/);
  await page.getByRole("link", { name: "Start my retainer" }).click();
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText(/Renews every month until you cancel/)).toBeVisible();
  await expect(page.getByText(/Full refund in the first week/)).toBeVisible();
});

test("missing answers are named and focused", async ({ page }) => {
  await page.goto("/start?pick=website");
  await page.getByLabel("Email").fill("sam@");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Add an email address I can reply to")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
  await toOptions(page);
  await send(page).click();
  await expect(page.getByText("Pick one to go on.")).toBeInViewport();
  await expect(page.getByRole("radio").first()).toBeFocused();
  await hosting(page, /myself/).check();
  await send(page).click();
  await expect(page.getByText("Add your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
  expect((await state(page)).tried).toBe(0);
});

test("a failed send says so, keeps the details and can be tried again", async ({ page }) => {
  await toOptions(page);
  await hosting(page, /myself/).check();
  await fill(page);
  await behave(page, { emailDown: true, storeDown: true });
  await send(page).click();
  await expect(page.getByText("I haven't got your order yet")).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /Dale%20%26%20Sons/);
  await expect(page.getByRole("link", { name: "Send by email" })).toHaveAttribute("href", /sam%40example\.com/);
  await behave(page, { emailDown: false, storeDown: false });
  await send(page).click();
  await expect(h1(page)).toContainText("Thanks, Sam");
  expect(await ownerMail(page)).toHaveLength(1);
});

test("losing the connection is handled", async ({ page }) => {
  await toOptions(page);
  await hosting(page, /myself/).check();
  await fill(page);
  await page.route("**/api/enquiry", (r) => r.abort());
  await send(page).click();
  await expect(page.getByText("I haven't got your order yet")).toBeVisible();
});

test("double clicks and a refresh while it sends make one order", async ({ page }) => {
  await behave(page, { slow: 1000 });
  await toOptions(page);
  await hosting(page, /myself/).check();
  await fill(page);
  await send(page).dblclick();
  await page.waitForTimeout(200);
  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("Sam Dale");
  await send(page).click();
  await expect(h1(page)).toContainText("Thanks, Sam", { timeout: 10_000 });
  expect(await ownerMail(page)).toHaveLength(1);
});

test("leaving, coming back and refreshing keep the order; a new link changes it; sending clears it", async ({ page }) => {
  await toOptions(page);
  await rush(page).click();
  await hosting(page, /Host it for me/).check();
  await fill(page);
  await page.reload();
  await expect(rush(page)).toBeChecked();
  await expect(hosting(page, /Host it for me/)).toBeChecked();
  await page.goto("/pricing");
  await page.goto("/start");
  await expect(page.getByLabel("Business name")).toHaveValue("Dale & Sons");
  await expect(rush(page)).toBeChecked();
  await page.goto("/start?pick=seo");
  await expect(page.getByRole("region", { name: "Your order" })).toContainText("$995");
  await expect(page.getByText("sam@example.com")).toBeVisible();
  await send(page).click();
  await expect(h1(page)).toContainText("Thanks, Sam");
  await page.goto("/start?pick=website");
  await expect(page.getByLabel("Email")).toHaveValue("");
});

test("the whole order works by keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto("/start?pick=website");
  const press = async (target: ReturnType<Page["getByRole"]>, key: string) => {
    for (let i = 0; i < 40 && !(await target.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press("Tab");
    await expect(target).toBeFocused();
    await page.keyboard.press(key);
  };
  await press(page.getByLabel("Email"), "s");
  await page.keyboard.type("am@example.com");
  await page.keyboard.press("Enter");
  await expect(h1(page)).toBeFocused();
  await press(rush(page), "Space");
  await expect(rush(page)).toBeChecked();
  await press(hosting(page, /Host it for me/), "Space");
  await page.keyboard.press("ArrowDown");
  await expect(hosting(page, /myself/)).toBeChecked();
  await press(page.getByLabel("Your name"), "S");
  await page.keyboard.type("am Dale");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Dale & Sons");
  await page.keyboard.press("Enter");
  await expect(h1(page)).toContainText("Thanks, Sam");
  await expect(h1(page)).toBeFocused();
});

test("a blocked calendar offers another way to book", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: "Book a call" }).first().click();
  await expect(page.getByText("The calendar isn't showing.")).toBeVisible({ timeout: 12_000 });
});

test("the calendar is on /ai, with a plain link beside it, and in a dialog from /pricing", async ({ page }) => {
  const src = new RegExp(`^${contact.calUrl}\\?embed=true`);
  await page.goto("/ai");
  await page.getByRole("link", { name: "Book a 15-minute call" }).first().click();
  const book = page.locator("#book");
  await expect(book).toBeInViewport();
  await expect(book.locator("iframe")).toHaveAttribute("src", src);
  await expect(book.getByRole("link", { name: "Open in a new tab" })).toHaveAttribute("href", contact.calUrl);
  await page.goto("/pricing");
  await page.getByRole("link", { name: "Book a 15-minute call" }).first().click();
  await expect(page.getByRole("dialog").locator("iframe")).toHaveAttribute("src", src);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("there is still a way to get in touch, and every service shows", async ({ page }) => {
    await page.goto("/services");
    await expect(page.locator("noscript p")).toBeVisible();
    await expect(page.getByText("AI automation").first()).toBeVisible();
  });
});

test("the thank-you page only says paid when Stripe does", async ({ page }) => {
  const id = "cs_test_abcdefghij1234";
  await page.goto("/thanks");
  await expect(h1(page)).toContainText("I can't confirm a payment");
  await page.goto(`/thanks?session_id=${id}`);
  await expect(h1(page)).toContainText("I can't confirm a payment");
  const s = { status: "complete", payment_status: "paid", amount_total: 99500, currency: "usd", line_items: { data: [{ description: "SEO and AEO" }] } };
  await behave(page, { sessions: { [id]: s } });
  await page.goto(`/thanks?session_id=${id}`);
  await expect(h1(page)).toContainText("Payment received");
  await expect(page.getByText("You paid $995 USD for SEO and AEO")).toBeVisible();
  await expect(page.getByRole("link", { name: "Fill in your brief" })).toHaveCount(0);
  await behave(page, { sessions: { [id]: { ...s, status: "open", payment_status: "unpaid" } } });
  await page.goto(`/thanks?session_id=${id}`);
  await expect(h1(page)).toContainText("hasn't been paid");
});

test("the order clears once it's paid, and only then", async ({ page }) => {
  const id = "cs_test_abcdefghij12345";
  await behave(page, { sessions: { [id]: { payment_status: "paid", status: "complete", amount_total: 99750, currency: "usd" }, cs_test_unpaid1234567: { payment_status: "unpaid", status: "open" } } });
  const kept = () => page.evaluate(() => sessionStorage.getItem("order") ?? "");
  await toOptions(page);
  await page.goto("/thanks?session_id=cs_test_unpaid1234567");
  await expect(page.getByText("Nothing has been taken")).toBeVisible();
  expect(await kept()).toContain("sam@example.com");
  await page.goto(`/thanks?session_id=${id}`);
  await expect.poll(kept).toBe("");
  // Looking at that order again leaves a new one alone.
  await toOptions(page);
  await page.goto(`/thanks?session_id=${id}`);
  await page.waitForTimeout(500);
  expect(await kept()).toContain("sam@example.com");
});

test("the keyboard never lands on something hidden", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  // How much of the focused control is on top, from a grid of points across it.
  const seen = () =>
    page.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const el = document.activeElement as HTMLElement;
      if (!el || el === document.body) return null;
      const b = el.getBoundingClientRect();
      let on = 0;
      for (let y = 1; y < 10; y++) {
        const top = document.elementFromPoint(b.x + b.width / 2, b.y + (b.height * y) / 10);
        if (top && (el.contains(top) || top.contains(el))) on++;
      }
      return { what: (el.getAttribute("aria-label") ?? el.textContent ?? "").slice(0, 40) || el.getAttribute("name"), shown: on / 9 };
    });
  const walk = async (key: string, steps: number) => {
    const hidden: string[] = [];
    for (let i = 0; i < steps; i++) {
      await page.keyboard.press(key);
      const s = await seen();
      if (s && s.shown < 0.5) hidden.push(`${key}: ${s.what}`);
    }
    return hidden;
  };
  await toOptions(page);
  expect(await walk("Tab", 15)).toEqual([]);
  expect(await walk("Shift+Tab", 12)).toEqual([]);
  await page.goto("/pricing");
  expect(await walk("Tab", 25)).toEqual([]);
});

test("a visitor in the UK sees US dollars on every page", async ({ browser }) => {
  const page = await (await browser.newContext({ timezoneId: "Europe/London", extraHTTPHeaders: { "x-vercel-ip-country": "GB" } })).newPage();
  await page.route(/cal\.com|vercel/, (r) => r.abort());
  for (const path of ["/", "/search", "/pricing", "/services", "/ai", "/start"]) {
    await page.goto(path);
    await expect(page.locator("main")).toContainText("$");
    expect(await page.locator("body").innerText(), path).not.toMatch(/£|GBP|pounds/);
  }
});
