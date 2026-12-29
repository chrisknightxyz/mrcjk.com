import { expect, test, type Page } from "@playwright/test";
import { PAID } from "../../playwright.config";

// Agreed work, from Chris's email to a paid link. Runs on the copy of the site with payment on.
test.use({ baseURL: PAID });
const MOCK = `http://127.0.0.1:${process.env.MOCK_PORT ?? 3011}`;
const state = async (page: Page) => (await page.request.get(`${MOCK}/state`)).json();

test.beforeEach(async ({ page }) => {
  await page.request.post(`${MOCK}/reset`);
  await page.setExtraHTTPHeaders({ "x-real-ip": `10.2.${process.pid % 250}.${Math.floor(Math.random() * 250)}` });
  await page.route(/cal\.com|vercel/, (r) => r.abort());
  await page.route("https://checkout.stripe.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<h1>Stripe</h1>" }));
});

test("a website is paid in two halves, each once", async ({ page }) => {
  await page.request.post("/api/enquiry", {
    data: { id: crypto.randomUUID(), draft: true, business: "Dale & Sons", town: "Austin, US", name: "Sam Dale", email: "sam@example.com", services: ["New website"], notes: [] },
  });
  const mail = (await state(page)).emails.find((e: { to: string }) => e.to === "chris@mrcjk.com");
  const quote = mail.text.match(/\/quote\/\S+/)[0];
  await page.goto(quote);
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
  await page.waitForURL(/checkout\.stripe\.com/);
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
  await page.waitForURL(/checkout\.stripe\.com/);
  const last = (await state(page)).checkouts.at(-1);
  expect(last.mode).toBe("subscription");
  expect(last["line_items[0][price_data][unit_amount]"]).toBe("12900");
  expect(last["line_items[0][price_data][recurring][interval]"]).toBe("month");
});

test("a website is bought on the services page: half today, the rest shown before paying", async ({ page }) => {
  await page.goto("/services?bundle=website");
  const basket = page.locator("#basket");
  await expect(basket.getByText("When completed, USD")).toBeVisible();
  await expect(basket.getByText("Monthly from launch, USD")).toBeVisible();
  const today = await basket.getByText("Due today, USD").locator("xpath=following-sibling::*[1]").textContent();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await basket.getByRole("button", { name: "Checkout" }).click();
  await page.waitForURL(/checkout\.stripe\.com/);
  const { checkouts } = await state(page);
  expect(checkouts[0].mode).toBe("payment");
  expect(Number(checkouts[0]["line_items[0][price_data][unit_amount]"]) / 100).toBe(Number(today!.replace(/[$,]/g, "")));
});

test("someone shown pounds is charged that amount in pounds", async ({ page }) => {
  const amount = async () => {
    await page.waitForURL(/checkout\.stripe\.com/);
    const last = (await state(page)).checkouts.at(-1);
    return [last["line_items[0][price_data][currency]"], last["line_items[0][price_data][unit_amount]"]];
  };
  await page.goto("/");
  await page.getByRole("button", { name: "£ GBP, pounds" }).first().click();
  await page.getByRole("button", { name: "Pay £517.50 for your order" }).click();
  expect(await amount()).toEqual(["gbp", "51750"]);
  await page.goto("/services?bundle=website");
  await page.locator("#basket").getByRole("button", { name: "Checkout" }).click();
  expect(await amount()).toEqual(["gbp", "51750"]);
  await page.goto("/");
  await page.getByRole("button", { name: "$ USD, US dollars" }).first().click();
  await page.getByRole("button", { name: "Pay $747.50 for your order" }).click();
  expect(await amount()).toEqual(["usd", "74750"]);
});

test("log in goes to Stripe's customer page, or says who to ask", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Log in isn't open yet");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("a broken link says so", async ({ page }) => {
  await page.goto("/pay/nope");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("doesn't work");
  await page.goto("/quote/nope");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("doesn't work");
});
