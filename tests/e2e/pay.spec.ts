import { createHmac } from "node:crypto";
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

test("a UK order stays in pounds, from the first half to the hosting", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-real-ip": `10.3.${process.pid % 250}.${Math.floor(Math.random() * 250)}`, "x-vercel-ip-country": "GB" });
  await page.goto("/services?bundle=website");
  await page.locator("#basket").getByRole("button", { name: "Checkout" }).click();
  await page.waitForURL(/checkout\.stripe\.com/);
  const { checkouts, sessions } = await state(page);
  const [id] = Object.keys(sessions);
  expect(checkouts[0]["custom_text[submit][message]"]).toBe("The full price is £1,035: half today and £517.50 when it's completed. Then £105 a month from launch, until you cancel. Only the first half is taken today.");

  // Stripe says it's paid.
  const metadata = Object.fromEntries(["website", "total", "second", "at_launch", "basket"].map((k) => [k, checkouts[0][`metadata[${k}]`]]));
  const paid = { ...sessions[id], id, status: "complete", payment_status: "paid", customer: "cus_uk", metadata, line_items: { data: [{ description: "Website package, first half" }] }, custom_fields: [{ key: "business", text: { value: "Dale & Sons" } }] };
  await page.request.post(`${MOCK}/state`, { data: { sessions: { [id]: paid } } });
  await page.goto(`/thanks?session_id=${id}`);
  await expect(page.getByText("You paid £517.50")).toBeVisible();
  await expect(page.getByText("The other half, £517.50, is due when it's completed.")).toBeVisible();

  const body = JSON.stringify({ id: "evt_uk", type: "checkout.session.completed", created: 1, livemode: false, data: { object: paid } });
  const t = Math.floor(Date.now() / 1000);
  const v1 = createHmac("sha256", "whsec_x").update(`${t}.${body}`).digest("hex");
  expect((await page.request.post("/api/stripe/webhook", { headers: { "stripe-signature": `t=${t},v1=${v1}`, "content-type": "application/json" }, data: Buffer.from(body) })).status()).toBe(200);
  const mail = (await state(page)).emails.find((e: { subject: string }) => e.subject.includes("Paid order")).text;
  expect(mail).toContain("Amount: £517.50");
  expect(mail).not.toMatch(/\$|USD/);

  // Chris sends each link when it's due. Both open for someone abroad too, still in pounds.
  await page.setExtraHTTPHeaders({ "x-vercel-ip-country": "US" });
  const [second, monthly] = [...mail.matchAll(/\/pay\/\S+/g)].map((m) => m[0]);
  for (const [link, button, amount, mode] of [
    [second, "Pay £517.50", "51750", "payment"],
    [monthly, "Pay £105", "10500", "subscription"],
  ]) {
    await page.goto(link);
    await page.getByRole("button", { name: button }).click();
    await page.waitForURL(/checkout\.stripe\.com/);
    expect((await state(page)).checkouts.at(-1)).toMatchObject({ mode, customer: "cus_uk", "line_items[0][price_data][currency]": "gbp", "line_items[0][price_data][unit_amount]": amount });
  }
});

test("a request made in pounds is quoted in pounds", async ({ page }) => {
  await page.request.post("/api/enquiry", {
    data: { id: crypto.randomUUID(), draft: true, business: "Dale & Sons", town: "Leeds, UK", name: "Sam Dale", email: "sam@example.com", services: ["Website build", "Hosting and maintenance"], notes: [], currency: "gbp" },
  });
  const mail = (await state(page)).emails.find((e: { to: string }) => e.to === "chris@mrcjk.com").text;
  expect(mail).toContain("from £1,035 one-off, £105 a month (pounds)");
  await page.goto(mail.match(/\/quote\/\S+/)[0]);
  await expect(page.getByLabel("One-off price in pounds")).toHaveValue("1035");
  await page.getByRole("button", { name: "Make links" }).click();
  const links = page.getByRole("list", { name: "Payment links" });
  await expect(links.getByText("First half: £517.50")).toBeVisible();
  await expect(links.getByText("Monthly service: £105 a month")).toBeVisible();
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
