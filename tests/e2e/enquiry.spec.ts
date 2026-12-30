import { expect, test, type Page } from "@playwright/test";

const MOCK = `http://127.0.0.1:${process.env.MOCK_PORT ?? 3011}`;
let n = 0;
type Mail = { to: string; subject: string; text: string };
const state = async (page: Page) => (await page.request.get(`${MOCK}/state`)).json() as Promise<{ emails: Mail[]; tried: number }>;
const behave = (page: Page, data: object) => page.request.post(`${MOCK}/state`, { data });
const ownerMail = async (page: Page) => (await state(page)).emails.filter((e) => e.to === "chris@mrcjk.com");

test.beforeEach(async ({ page }) => {
  await page.request.post(`${MOCK}/reset`);
  await page.setExtraHTTPHeaders({ "x-real-ip": `10.1.${process.pid % 250}.${++n}` });
  await page.route(/cal\.com|vercel/, (r) => r.abort());
});

const order = (page: Page) => page.getByRole("button", { name: "Order", exact: true });
// The form opens in a dialog on every page.
async function toDetails(page: Page) {
  await page.getByRole("link", { name: "Build my website" }).first().click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Under $2,000" }).click();
  await page.getByRole("button", { name: "As soon as possible" }).click();
  await order(page).click();
  await expect(page.getByRole("heading", { name: "Your details" })).toBeVisible();
}
async function fill(page: Page) {
  await page.getByLabel("Business name").fill("Dale & Sons");
  await page.getByLabel(/^(City and state|Town or city)/).fill("Leeds, UK");
  await page.getByLabel("Your name").fill("Sam Dale");
  await page.getByLabel("Email").fill("sam@example.com");
}
const send = (page: Page) => page.getByRole("button", { name: /Send my request|Try again/ });

test("a website request reaches Chris and is confirmed", async ({ page }) => {
  await page.goto("/work");
  await toDetails(page);
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  await expect(page.getByText("Your request is with me")).toContainText("within 24 hours");
  await expect(page.getByText("I've emailed you a confirmation")).toBeVisible();
  const [mail] = await ownerMail(page);
  expect(mail.subject).toBe("Website request: Dale & Sons");
  expect(mail.text).toContain("Business: Home services");
  expect(mail.text).toContain("Budget: Under $2,000");
  expect((await state(page)).emails.map((e) => e.to)).toEqual(["chris@mrcjk.com", "sam@example.com"]);
});

test.describe("from another country", () => {
  test.use({ locale: "en-AU" });
  test("the phone field starts on theirs and lists every country", async ({ page }) => {
    await page.goto("/work");
    await toDetails(page);
    const code = page.getByLabel("Country code");
    await expect(code).toHaveValue("AU +61");
    await code.selectOption({ label: "Brazil (+55)" });
    await fill(page);
    await page.getByLabel(/^(City and state|Town or city)/).fill("São Paulo, Brazil");
    await page.locator('[name="phone"]').fill("11 91234 5678");
    await send(page).click();
    await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
    const [mail] = await ownerMail(page);
    expect(mail.text).toContain("Location: São Paulo, Brazil");
    expect(mail.text).toContain("+55 11 91234 5678");
  });
});

test("the form goes from questions to prices and an order", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: "Build my website" }).first().click();
  await expect(page.getByRole("heading", { name: "What can I help with?" })).toBeInViewport();
  await page.getByRole("button", { name: "SEO and AEO" }).click();
  await page.getByRole("button", { name: "Google Business Profile" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Under $2,000" }).click();
  await page.getByRole("button", { name: "As soon as possible" }).click();
  await expect(page.getByText("$1,920, then $135 a month")).toBeVisible();
  // An extra is offered, never ticked for them.
  const extra = page.getByRole("checkbox", { name: /Connect a tool/ });
  await expect(extra).not.toBeChecked();
  await extra.click();
  await expect(page.getByText("$2,295, then $135 a month")).toBeVisible();
  await expect(page.getByText("over the $2,000 you had in mind")).toBeVisible();
  await order(page).click();
  await expect(page.getByRole("heading", { name: "Your details" })).toBeInViewport();
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeInViewport();
  const [mail] = await ownerMail(page);
  for (const t of ["Website build", "Connect a tool", "Budget: Under $2,000"]) expect(mail.text).toContain(t);
});

test("unticking everything at the prices isn't sent as a website request", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: "Build my website" }).first().click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Not sure yet" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await expect(page.getByText("Here's what I'd start with")).toBeVisible();
  for (const box of await page.getByRole("dialog").getByRole("checkbox", { checked: true }).all().then((all) => all.reverse())) await box.click();
  await expect(page.getByText("Nothing ticked yet")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await fill(page);
  await expect(page.getByRole("dialog")).not.toContainText("homepage");
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  const [mail] = await ownerMail(page);
  expect(mail.subject).not.toContain("Website request");
  expect(mail.text).toContain("Wants: -");
  expect(mail.text).toContain("Asked about: New website (then unticked)");
});

test("choosing a package goes to a short brief", async ({ page }) => {
  await page.goto("/pricing");
  await page.getByRole("link", { name: "Choose Website", exact: true }).click();
  await expect(page.getByText("You picked: Website package")).toBeVisible();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  expect((await ownerMail(page))[0].text).toContain("from $1,495 one-off, $135 a month (US dollars)");
});

test("automation is priced beside a website", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: "Build my website" }).first().click();
  await page.getByRole("button", { name: "Automation" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Not sure yet" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await expect(page.getByRole("checkbox", { name: /AI receptionist/ })).not.toBeChecked();
  await expect(page.getByText("From $4,134, then $454 a month")).toBeVisible();
  await order(page).click();
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  expect((await ownerMail(page))[0].text).toContain("One automation");
});

test("something without a price goes straight to the details", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("button", { name: "New website" }).click();
  await page.getByRole("button", { name: "Something else" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Not sure yet" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await expect(page.getByRole("heading", { name: "Your details" })).toBeVisible();
});

test("someone buying the AI plan isn't promised a homepage", async ({ page }) => {
  await page.goto("/ai");
  await page.getByRole("link", { name: "Order AI plan" }).click();
  await expect(page.getByText("You picked: AI plan")).toBeVisible();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await page.getByLabel("Business name").fill("Dale & Sons");
  await page.getByLabel("Your name").fill("Sam Dale");
  await page.getByLabel("Email").fill("sam@example.com");
  await expect(page.getByRole("dialog")).not.toContainText("homepage");
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  await expect(page.getByRole("dialog")).not.toContainText("homepage");
  expect((await ownerMail(page))[0].text).toContain("Wants: AI plan");
});

test("a bundle goes along with the request", async ({ page }) => {
  await page.goto("/services?bundle=launch-and-grow");
  await page.locator("#basket").getByRole("link", { name: "Build my website" }).click();
  await expect(page.getByText("You picked: Launch and grow package")).toBeVisible();
});

test("starting prices say From in the basket", async ({ page }) => {
  await page.goto("/services?add=website-build,shopify-store,ai-training");
  const basket = page.locator("#basket");
  await expect(basket.getByRole("listitem").filter({ hasText: "Shopify store" })).toContainText("From $3,695");
  await expect(basket.getByRole("listitem").filter({ hasText: "AI training" })).not.toContainText("From");
  await expect(basket.getByText("From $6,515")).toBeVisible();
});

test("the basket survives a refresh, leaving and coming back", async ({ page }) => {
  await page.goto("/services?add=search-growth");
  await page.locator('#basket').getByText("Search growth").waitFor();
  await page.getByRole("checkbox", { name: /Website build/ }).click();
  const rows = page.locator("#basket li");
  const before = await rows.allInnerTexts();
  expect(before.length).toBeGreaterThan(1);
  await page.reload();
  await expect(rows).toHaveText(before.map((t) => t.replace(/\n/g, "")));
  await page.goto("/privacy");
  await page.goBack();
  await expect(rows).toHaveText(before.map((t) => t.replace(/\n/g, "")));
});

test("refreshing or closing while it sends makes one request", async ({ page }) => {
  await behave(page, { slow: 1500 });
  await page.goto("/work");
  await toDetails(page);
  await fill(page);
  await send(page).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("link", { name: "Build my website" }).first().click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible({ timeout: 10_000 });
  expect(await ownerMail(page)).toHaveLength(1);

  await page.reload();
  await toDetails(page);
  await fill(page);
  await page.getByLabel("Business name").fill("Second Shop");
  await send(page).click();
  await page.waitForTimeout(300);
  await page.reload();
  await page.getByRole("link", { name: "Build my website" }).first().click();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Continue" }).click();
  await order(page).click();
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible({ timeout: 10_000 });
  expect(await ownerMail(page)).toHaveLength(2);
});

test("a blocked calendar offers another way to book", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: "Book a call" }).first().click();
  await expect(page.getByText("The calendar isn't showing.")).toBeVisible({ timeout: 12_000 });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("there is still a way to get in touch, and every service shows", async ({ page }) => {
    await page.goto("/services");
    await expect(page.locator("noscript p")).toBeVisible();
    await expect(page.getByText("AI receptionist").first()).toBeVisible();
  });
});

test("a failed send says so, keeps the details and can be tried again", async ({ page }) => {
  await behave(page, { emailDown: true, storeDown: true });
  await page.goto("/work");
  await toDetails(page);
  await fill(page);
  await send(page).click();
  await expect(page.getByText("I haven't got your request yet")).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /Dale%20%26%20Sons/);
  await expect(page.getByRole("link", { name: "Send by email" })).toHaveAttribute("href", /sam%40example\.com/);
  await behave(page, { emailDown: false, storeDown: false });
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  expect(await ownerMail(page)).toHaveLength(1);
});

test("losing the connection is handled", async ({ page }) => {
  await page.goto("/work");
  await toDetails(page);
  await fill(page);
  await page.route("**/api/enquiry", (r) => r.abort());
  await send(page).click();
  await expect(page.getByText("I haven't got your request yet")).toBeVisible();
});

test("double clicks on a slow connection send one request", async ({ page }) => {
  await behave(page, { slow: 600 });
  await page.goto("/work");
  await page.getByRole("link", { name: "Build my website" }).first().click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Home services" }).dblclick();
  await expect(page.getByText("Question 3 of 4")).toBeVisible();
  await page.getByRole("button", { name: "Under $2,000" }).click();
  await page.getByRole("button", { name: "As soon as possible" }).dblclick();
  await order(page).click();
  await fill(page);
  await send(page).dblclick();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  expect(await ownerMail(page)).toHaveLength(1);
});

test("missing details are named and focused", async ({ page }) => {
  await page.goto("/work");
  await toDetails(page);
  await send(page).click();
  await expect(page.getByText("Add your business name.")).toBeVisible();
  await expect(page.getByText("Add your town or city.")).toBeVisible();
  await expect(page.getByLabel("Business name")).toBeFocused();
  const [bar, field] = await Promise.all([page.getByRole("dialog").locator("header").boundingBox(), page.getByText("Business name", { exact: true }).boundingBox()]);
  expect(field!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height);
  await fill(page);
  await page.getByLabel("Email").fill("sam@");
  await send(page).click();
  await expect(page.getByText("Add an email address I can reply to")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
  expect((await state(page)).tried).toBe(0);
});

test("going back, closing and refreshing keep what was typed", async ({ page }) => {
  await page.goto("/work");
  await toDetails(page);
  await fill(page);
  await page.getByRole("button", { name: "← Back" }).click();
  await order(page).click();
  await expect(page.getByLabel("Business name")).toHaveValue("Dale & Sons");
  await page.reload();
  await page.getByRole("link", { name: "Build my website" }).first().click();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Continue" }).click();
  await order(page).click();
  await expect(page.getByLabel("Email")).toHaveValue("sam@example.com");
});

test("the whole request works by keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto("/work");
  const press = async (name: string | RegExp, role: "link" | "button" = "button") => {
    const target = page.getByRole(role, { name }).first();
    for (let i = 0; i < 40 && !(await target.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press("Tab");
    await expect(target).toBeFocused();
    expect(await target.evaluate((e) => getComputedStyle(e).outlineStyle !== "none" || getComputedStyle(e).boxShadow !== "none")).toBe(true);
    await page.keyboard.press("Enter");
  };
  await press("Build my website", "link");
  await press("Continue");
  await press("Home services");
  await expect(page.getByText("Question 3 of 4")).toBeVisible();
  await press("Under $2,000");
  await press("As soon as possible");
  await expect(page.getByRole("heading", { name: "Here's what I'd start with" })).toBeFocused();
  await press(/^Order$/);
  await expect(page.getByRole("heading", { name: "Your details" })).toBeFocused();
  for (const v of ["Dale & Sons", "Leeds, UK", "Sam Dale", "sam@example.com"]) {
    await page.keyboard.press("Tab");
    await page.keyboard.type(v);
  }
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the thank-you page only says paid when Stripe does", async ({ page }) => {
  const id = "cs_test_abcdefghij1234";
  await page.goto("/thanks");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("I can't confirm a payment");
  await page.goto(`/thanks?session_id=${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("I can't confirm a payment");
  const s = { status: "complete", payment_status: "paid", amount_total: 69500, currency: "usd", line_items: { data: [{ description: "AI training" }] } };
  await behave(page, { sessions: { [id]: s } });
  await page.goto(`/thanks?session_id=${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Payment received");
  await expect(page.getByText("You paid $695 USD for AI training")).toBeVisible();
  await behave(page, { sessions: { [id]: { ...s, status: "open", payment_status: "unpaid" } } });
  await page.goto(`/thanks?session_id=${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("hasn't been paid");
});

test("adding from another page keeps what was already picked", async ({ page }) => {
  await page.goto("/services?add=website-chat");
  const basket = page.locator("#basket");
  await expect(basket.getByText("Website chat", { exact: true })).toBeVisible();
  await page.goto("/services?add=ai-receptionist");
  await expect(basket.getByText("AI receptionist", { exact: true })).toBeVisible();
  await expect(basket.getByText("Website chat", { exact: true })).toBeVisible();
  await expect(basket.getByText("Website build")).toHaveCount(0);
  await page.goto("/services?bundle=website");
  await expect(basket.getByText("AI receptionist", { exact: true })).toBeVisible();
});

test("the basket empties once it's paid for or sent, and only then", async ({ page }) => {
  const id = "cs_test_abcdefghij12345";
  await behave(page, { sessions: { [id]: { payment_status: "paid", status: "complete", amount_total: 39900, currency: "usd" }, cs_test_unpaid1234567: { payment_status: "unpaid", status: "open" } } });
  const kept = () => page.evaluate(() => sessionStorage.getItem("basket") ?? "");
  await page.goto("/services?add=search-growth");
  await expect.poll(kept).toContain("Search growth");
  await page.goto("/thanks?session_id=cs_test_unpaid1234567");
  await expect(page.getByText("Nothing has been taken")).toBeVisible();
  expect(await kept()).toContain("Search growth");
  await page.goto(`/thanks?session_id=${id}`);
  await expect.poll(kept).toBe("");
  // Looking at that order again leaves a new basket alone.
  await page.goto("/services?add=connect-a-tool");
  await expect.poll(kept).toContain("Connect a tool");
  expect(await kept()).not.toContain("Search growth");
  await page.goto(`/thanks?session_id=${id}`);
  await page.waitForTimeout(500);
  expect(await kept()).toContain("Connect a tool");

  await page.goto("/services?add=ai-plan");
  await page.locator("#basket").getByRole("link", { name: "Send my request" }).click();
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await page.getByLabel("Business name").fill("Dale & Sons");
  await page.getByLabel("Your name").fill("Sam Dale");
  await page.getByLabel("Email").fill("sam@example.com");
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  await page.goto("/services");
  await expect(page.locator("#basket").getByText("AI plan")).toHaveCount(0);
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
  await page.goto("/services?add=search-growth");
  await expect(page.locator('[data-bar="on"]')).toBeVisible();
  expect(await walk("Tab", 45)).toEqual([]);
  expect(await walk("Shift+Tab", 40)).toEqual([]);
  await page.goto("/start?services=AI%20plan");
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await send(page).focus();
  expect(await walk("Shift+Tab", 8)).toEqual([]);
});

test("pounds are shown and quoted once picked, and dollars otherwise", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("$1,495");
  await page.getByRole("button", { name: "£ GBP, pounds" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("£1,035");
  for (const path of ["/", "/pricing", "/services", "/ai"]) {
    await page.goto(path);
    await expect(page.locator("main")).toContainText("£");
    expect(await page.locator("main").innerText(), path).not.toMatch(/\$\d|US dollars|USD, /);
  }
  // The request says which prices they saw.
  await page.goto("/start?services=AI%20plan");
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("heading", { name: "Thanks, Sam." })).toBeVisible();
  expect((await ownerMail(page))[0].text).toContain("£1,215 one-off (pounds)");
});

test("visitors in the UK see pounds, and their own choice wins", async ({ request }) => {
  const h1 = async (headers: Record<string, string>) => (await (await request.get("/pricing", { headers })).text()).match(/Websites from (?:<!-- -->)?([$£][\d,]+)/)?.[1];
  expect(await h1({ "x-vercel-ip-country": "GB" })).toBe("£1,035");
  expect(await h1({ "x-vercel-ip-country": "US" })).toBe("$1,495");
  expect(await h1({ "x-vercel-ip-country": "FR" })).toBe("$1,495");
  expect(await h1({ "x-vercel-ip-country": "GB", cookie: "currency=usd" })).toBe("$1,495");
});

test("a clock on UK time gets pounds when the country looks wrong, unless dollars were picked", async ({ browser }) => {
  const page = await (await browser.newContext({ timezoneId: "Europe/London", locale: "en-US", extraHTTPHeaders: { "x-vercel-ip-country": "US" } })).newPage();
  const h1 = page.getByRole("heading", { level: 1 });
  await page.goto("/pricing");
  await expect(h1).toContainText("£1,035");
  // Their phone number starts on the UK too, though the phone is set to US English.
  await page.goto("/start?services=AI%20plan");
  await page.getByRole("button", { name: "Home services" }).click();
  await page.getByRole("button", { name: "Just exploring" }).click();
  await expect(page.getByLabel("Country code")).toHaveValue("GB +44");
  await page.goto("/pricing");
  await page.getByRole("button", { name: "$ USD, US dollars" }).first().click();
  await expect(h1).toContainText("$1,495");
  await page.reload();
  await expect(h1).toContainText("$1,495");
});
