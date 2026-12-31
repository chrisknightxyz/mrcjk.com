import { createHmac } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { site } from "@/content/site";
import { PAID } from "../../playwright.config";

// Paying online, from the email to the brief, and agreed work paid by link. Runs on the copy of the site with payment on.
test.use({ baseURL: PAID });
const MOCK = `http://127.0.0.1:${process.env.MOCK_PORT ?? 3011}`;
const state = async (page: Page) => (await page.request.get(`${MOCK}/state`)).json();
const STRIPE = /checkout\.stripe\.com/;

test.beforeEach(async ({ page }) => {
  await page.request.post(`${MOCK}/reset`);
  await page.setExtraHTTPHeaders({ "x-real-ip": `10.2.${process.pid % 250}.${Math.floor(Math.random() * 250)}` });
  await page.route(/cal\.com|vercel/, (r) => r.abort());
  await page.route("https://checkout.stripe.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<h1>Stripe</h1>" }));
});

const request = (page: Page, picks: string[]) => page.request.post("/api/enquiry", { data: { id: crypto.randomUUID(), business: "Dale & Sons", name: "Sam Dale", email: "sam@example.com", picks, currency: "gbp" } });
const ownerMail = async (page: Page) => (await state(page)).emails.find((e: { to: string }) => e.to === site.email).text;

test("a website is paid in two halves, each once", async ({ page }) => {
  await request(page, ["website"]);
  await page.goto((await ownerMail(page)).match(/\/quote\/\S+/)[0]);
  await page.getByLabel("One-off price in US dollars").fill("lots");
  await page.getByRole("button", { name: "Make links" }).click();
  await expect(page.getByText("Use amounts from")).toBeVisible();
  await page.getByLabel("What it's for").fill("Website, up to 5 pages");
  await page.getByLabel("One-off price in US dollars").fill("1,950");
  await page.getByLabel("Monthly price in US dollars").fill("129");
  await page.getByRole("button", { name: "Make links" }).click();
  const links = page.getByRole("list", { name: "Payment links" });
  await expect(links.getByText("First half: $975 USD")).toBeVisible();
  await expect(links.getByText("Second half: $975 USD")).toBeVisible();
  await expect(links.getByText("Monthly service: $129 USD a month")).toBeVisible();

  const monthly = await links.getByRole("link", { name: "Open monthly service" }).getAttribute("href");
  await links.getByRole("link", { name: "Open first half" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("$975 USD");
  await expect(page.getByText("The first half of $1,950 USD")).toBeVisible();
  const link = page.url();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Pay $975 USD" }).click();
  await page.waitForURL(STRIPE);
  const { checkouts, sessions } = await state(page);
  expect(checkouts[0]["line_items[0][price_data][unit_amount]"]).toBe("97500");
  const [id] = Object.keys(sessions);
  await page.request.post(`${MOCK}/state`, { data: { sessions: { [id]: { ...sessions[id], status: "complete", payment_status: "paid" } } } });
  await page.goto(link);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("already paid");

  // The monthly part is its own payment, says what it is, and says it renews.
  await page.goto(monthly!);
  await expect(page.getByText("Website, up to 5 pages: monthly service")).toBeVisible();
  await expect(page.getByText("then every month until you cancel")).toBeVisible();
  await page.getByRole("button", { name: "Pay $129 USD" }).click();
  await page.waitForURL(STRIPE);
  const last = (await state(page)).checkouts.at(-1);
  expect(last.mode).toBe("subscription");
  expect(last["line_items[0][price_data][unit_amount]"]).toBe("12900");
  expect(last["line_items[0][price_data][recurring][interval]"]).toBe("month");
});

async function toPay(page: Page, path = "/start?pick=website") {
  await page.goto(path);
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
}
const due = (page: Page) => page.getByRole("region", { name: "Your order" });

test("a website order runs from the email to the brief, the second half and the hosting", async ({ page }) => {
  test.slow();
  await toPay(page);
  await page.getByRole("switch", { name: /Every page in 24 hours/ }).click();
  await page.getByRole("radio", { name: /Host it for me/ }).check();
  await expect(due(page)).toContainText("Due today$1,046.50");
  await expect(due(page)).toContainText("When it's completed$747.50");
  await expect(due(page)).toContainText("From launch$99 a month");
  await page.getByRole("button", { name: "Pay $1,046.50" }).click();
  await page.waitForURL(STRIPE);
  const { checkouts, sessions } = await state(page);
  const [id] = Object.keys(sessions);
  expect(checkouts[0]).toMatchObject({ mode: "payment", customer_email: "sam@example.com", "line_items[0][price_data][currency]": "usd" });

  // Going back finds the order as it was, and paying again opens the same page.
  await page.goto(new URL(checkouts[0].cancel_url).pathname + "?back=1");
  await expect(page.getByRole("switch", { name: /Every page in 24 hours/ })).toBeChecked();
  await page.getByRole("button", { name: "Pay $1,046.50" }).click();
  await page.waitForURL(STRIPE);
  expect((await state(page)).checkouts).toHaveLength(1);

  const paid = { ...sessions[id], status: "complete", payment_status: "paid", customer: "cus_1", customer_details: { name: "Sam Dale", email: "sam@example.com" }, line_items: { data: [{ description: "Website, first half" }, { description: "24-hour rush" }] }, custom_fields: [{ key: "business", text: { value: "Dale & Sons" } }] };
  await page.request.post(`${MOCK}/state`, { data: { sessions: { [id]: paid } } });
  const body = JSON.stringify({ id: "evt_1", type: "checkout.session.completed", created: 1, livemode: false, data: { object: paid } });
  const t = Math.floor(Date.now() / 1000);
  const v1 = createHmac("sha256", "whsec_x").update(`${t}.${body}`).digest("hex");
  expect((await page.request.post("/api/stripe/webhook", { headers: { "stripe-signature": `t=${t},v1=${v1}`, "content-type": "application/json" }, data: Buffer.from(body) })).status()).toBe(200);

  await page.goto(`/thanks?session_id=${id}`);
  await expect(page.getByText("You paid $1,046.50 USD")).toBeVisible();
  await expect(page.getByText("The other half, $747.50 USD, is due when it's completed.")).toBeVisible();
  await page.getByRole("link", { name: "Fill in your brief" }).click();
  await expect(page.getByText("Your 24 hours start when you send this.")).toBeVisible();
  await expect(page.getByLabel("Your website now")).toBeHidden();
  await page.getByRole("button", { name: "Send my brief" }).click();
  await expect(page.getByLabel("What's your business called?")).toBeFocused();
  await page.getByLabel("What's your business called?").fill("Dale & Sons");
  await page.getByLabel("What do you do, and where?").fill("Plumbing in Austin");
  await page.getByLabel("Which pages do you need?").fill("Home, Contact");
  await page.getByText("Add more (optional)").click();
  await page.getByLabel("Your website now").fill("dalesplumbing.example");
  // What's typed survives a refresh, and stays in view.
  await page.reload();
  await expect(page.getByLabel("Your website now")).toHaveValue("dalesplumbing.example");
  await expect(page.getByLabel("Your website now")).toBeVisible();
  await expect(page.getByLabel("What do you do, and where?")).toHaveValue("Plumbing in Austin");
  await page.getByRole("radio", { name: "Call me" }).check();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Send my brief" }).click();
  await expect(page.getByText(/first version of every page by/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("I've got your brief");

  const { emails } = await state(page);
  expect(emails.map((e: { subject: string }) => e.subject)).toEqual(["[Test] Paid order: Dale & Sons", "Rush brief: Dale & Sons"]);
  // Chris sends each link when it's due.
  const [second, monthly] = [...emails[0].text.matchAll(/\/pay\/\S+/g)].map((m) => m[0]);
  for (const [link, button, amount, mode] of [
    [second, "Pay $747.50 USD", "74750", "payment"],
    [monthly, "Pay $99 USD", "9900", "subscription"],
  ]) {
    await page.goto(link);
    await page.getByRole("button", { name: button }).click();
    await page.waitForURL(STRIPE);
    expect((await state(page)).checkouts.at(-1)).toMatchObject({ mode, customer: "cus_1", "line_items[0][price_data][currency]": "usd", "line_items[0][price_data][unit_amount]": amount });
  }

  // The next order starts afresh, and today's rush is gone.
  await toPay(page);
  await expect(page.getByText("today's is gone")).toBeVisible();
  await expect(page.getByRole("switch")).toHaveCount(0);
});

test("losing the last rush at the button says so and drops the price", async ({ page }) => {
  await toPay(page);
  await page.getByRole("switch", { name: /Every page in 24 hours/ }).click();
  await page.getByRole("radio", { name: /myself/ }).check();
  expect((await page.request.post("/api/checkout", { data: { id: crypto.randomUUID(), picks: ["website", "rush"], email: "x@example.com" } })).status()).toBe(200);
  await page.getByRole("button", { name: "Pay $1,046.50" }).click();
  await expect(page.getByText("Someone just took today's rush")).toBeInViewport();
  await page.getByRole("button", { name: "Pay $747.50" }).click();
  await page.waitForURL(STRIPE);
});

test("the retainer is paid monthly from today, until its places are full", async ({ page }) => {
  await toPay(page, "/start?pick=retainer");
  await page.getByRole("button", { name: "Pay $2,995" }).click();
  await page.waitForURL(STRIPE);
  expect((await state(page)).checkouts[0].mode).toBe("subscription");
  for (let i = 0; i < 2; i++) await page.request.post("/api/checkout", { data: { id: crypto.randomUUID(), picks: ["retainer"], email: "x@example.com" } });
  await page.goto("/pricing#retainer");
  await expect(page.getByText("All places are taken right now")).toBeVisible();
  await expect(page.getByRole("link", { name: "Start my retainer" })).toHaveCount(0);
});

test("when payment won't open, nothing is taken and there's another way", async ({ page }) => {
  await toPay(page, "/start?pick=seo");
  await page.request.post(`${MOCK}/state`, { data: { stripeDown: true } });
  await page.getByRole("button", { name: "Pay $1,005" }).click();
  await expect(page.getByText("Payment didn't open, and nothing was taken")).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toBeVisible();
});

test("a request is quoted in dollars, starting from the listed price, with the rush in the first payment", async ({ page }) => {
  await request(page, ["website", "rush", "hosting"]);
  await page.goto((await ownerMail(page)).match(/\/quote\/\S+/)[0]);
  await expect(page.getByLabel("One-off price in US dollars")).toHaveValue("1495");
  await page.getByRole("button", { name: "Make links" }).click();
  const links = page.getByRole("list", { name: "Payment links" });
  await expect(links.getByText("First half: $1,046.50 USD")).toBeVisible();
  await expect(links.getByText("Second half: $747.50 USD")).toBeVisible();
  await expect(links.getByText("Monthly service: $99 USD a month")).toBeVisible();
});

test("log in goes to Stripe's customer page, or says who to ask", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Log in isn't open yet");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("a broken link says so", async ({ page }) => {
  for (const path of ["/pay/nope", "/quote/nope", "/brief/nope"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("doesn't work");
  }
});
