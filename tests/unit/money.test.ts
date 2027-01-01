import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakes } from "../fakes.mjs";

// The money path: an enquiry reaches Chris whatever fails, and a paid order does too.

let f: ReturnType<typeof fakes>;
let ip = 0;
const EMAIL = { RESEND_API_KEY: "test", RESEND_FROM: "Site <site@example.com>" };
const STORE = { KV_REST_API_URL: "https://store.test", KV_REST_API_TOKEN: "test" };
const PAY = { STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x", CHECKOUT_ENABLED: "true" };

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
  // These tests also run in the Vercel build, where the real settings are present. Blank them all.
  for (const k of ["RESEND_API_KEY", "RESEND_FROM", "KV_REST_API_URL", "KV_REST_API_TOKEN", "CRON_SECRET", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "CHECKOUT_ENABLED", "REMINDERS_ENABLED"]) vi.stubEnv(k, "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  f = fakes();
  ip++;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const a = f.answer(String(url), init?.body?.toString() ?? "", init?.headers as Record<string, string>);
    if (!a) throw new Error(`Blocked: ${url}`);
    return new Response(JSON.stringify(a[1]), { status: a[0] as number });
  });
});
const setup = (...sets: Record<string, string>[]) => Object.entries(Object.assign({}, ...sets)).forEach(([k, v]) => vi.stubEnv(k, v as string));
const post = (path: string, body: unknown, headers = {}) =>
  new Request(`http://localhost${path}`, { method: "POST", headers: { "x-real-ip": `10.0.0.${ip}`, ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });

const ID = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const good = { id: ID, business: "Test Café", name: "Sam O'Neil", email: "sam@example.com", picks: ["website"] };
const enquire = async (body: unknown = good) => (await import("@/app/api/enquiry/route")).POST(post("/api/enquiry", body));
const cron = async (auth = "Bearer s") => (await import("@/app/api/cron/enquiries/route")).GET(new Request("http://localhost/api/cron/enquiries", { headers: { authorization: auth } }));
const untold = () => [...(f.state.sets.get("enquiries:untold") ?? [])];
const toOwner = () => f.state.emails.filter((e: { to: string }) => e.to === "chris@mrcjk.com");

describe("enquiry", () => {
  it("is saved, sent to Chris and confirmed to the visitor", async () => {
    setup(EMAIL, STORE);
    const res = await enquire();
    expect(await res.json()).toEqual({ ok: true, confirmed: true });
    expect(toOwner()).toHaveLength(1);
    expect(toOwner()[0].text).toContain("Test Café");
    expect(toOwner()[0].reply_to).toBe("sam@example.com");
    expect(f.state.data.has(`enquiry:${ID}`)).toBe(true);
    expect(untold()).toEqual([]);
    expect(f.state.emails.find((e: { to: string }) => e.to === "sam@example.com")?.text).toContain("within 24 hours");
  });

  it("is never called received when nothing is set up", async () => {
    expect((await enquire()).status).toBe(503);
  });

  it("is kept when email is down, and Chris is told once it's back", async () => {
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    f.state.emailDown = true;
    expect(await (await enquire()).json()).toEqual({ ok: true, confirmed: false });
    expect(untold()).toEqual([ID]);
    expect((await cron()).status).toBe(500);
    f.state.emailDown = false;
    expect((await cron()).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
    expect(f.state.emails.filter((e) => e.to === "sam@example.com")).toHaveLength(1);
    expect(untold()).toEqual([]);
  });

  it("still reaches Chris when the store is down", async () => {
    setup(EMAIL, STORE);
    f.state.storeDown = true;
    expect((await enquire()).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
  });

  it("asks the visitor to send it another way when both are down", async () => {
    setup(EMAIL, STORE);
    f.state.storeDown = f.state.emailDown = true;
    expect((await enquire()).status).toBe(503);
  });

  it("sent twice makes one enquiry and one email", async () => {
    setup(EMAIL, STORE);
    await enquire();
    expect((await enquire()).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
  });

  it.each([["business", ""], ["picks", ["nope"]], ["name", ""], ["email", "nope"], ["email", "a@b.com,c@d.com"], ["email", "a..b@example.com"], ["email", ".a@example.com"], ["email", "a@b..com"], ["email", "ü@example.com"]])("names the field to fix: %s", async (field, value) => {
    setup(EMAIL, STORE);
    const res = await enquire({ ...good, [field]: value });
    expect(res.status).toBe(400);
    expect((await res.json()).field).toBe(field);
    expect(f.state.emails).toHaveLength(0);
  });

  it.each(["not json", "null", "[]", '"x"'])("refuses %s", async (body) => {
    setup(EMAIL, STORE);
    expect((await enquire(body)).status).toBe(400);
  });

  it("can't put HTML or extra headers into Chris's email", async () => {
    setup(EMAIL);
    await enquire({ ...good, business: "A\r\nBcc: x@example.com<img src=x><script>" });
    expect(toOwner()[0].html).not.toMatch(/<img|<script/);
    expect(toOwner()[0].subject).not.toMatch(/[\r\n]/);
  });

  it("never repeats what was typed to the visitor's address", async () => {
    setup(EMAIL);
    await enquire({ ...good, name: "Buy at evil.example", business: "evil.example" });
    expect(JSON.stringify(f.state.emails.find((e: { to: string }) => e.to === "sam@example.com"))).not.toContain("evil");
  });

  it("drops bots without telling them", async () => {
    setup(EMAIL, STORE);
    expect((await enquire({ ...good, leaveBlank: "x" })).status).toBe(200);
    expect(f.state.emails).toHaveLength(0);
  });

  it.each([["with a store", STORE], ["without one", {}]])("is limited to five in ten minutes, %s", async (_, store) => {
    setup(EMAIL, store);
    const all = [];
    for (let i = 0; i < 6; i++) all.push((await enquire({ ...good, id: undefined })).status);
    expect(all).toEqual([200, 200, 200, 200, 200, 429]);
  });

  it("tried again past the limit, after its answer got lost, still says it arrived", async () => {
    setup(EMAIL, STORE);
    for (let i = 0; i < 7; i++) expect((await enquire()).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
  });

  it("still reaches Chris when the provider refuses the visitor's address", async () => {
    setup(EMAIL, STORE);
    f.state.badReplyTo = good.email;
    expect((await enquire()).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
    expect(toOwner()[0].text).toContain(good.email);
    expect(untold()).toEqual([]);
  });

  it("isn't dropped if the retry job runs while it's being saved", async () => {
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    f.state.emailDown = true;
    const { fetch } = globalThis;
    let ran = false;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const res = await fetch(url, init);
      if (!ran && f.state.sets.get("enquiries:untold")?.size) {
        ran = true;
        await cron();
      }
      return res;
    });
    await enquire();
    expect(ran).toBe(true);
    expect(untold()).toEqual([ID]);
  });

  it("sent again a minute later, with the store down, still counts as sent", async () => {
    setup(EMAIL);
    await enquire();
    vi.useFakeTimers({ now: Date.now() + 120_000, toFake: ["Date"] });
    expect((await enquire()).status).toBe(200);
    vi.useRealTimers();
    expect(toOwner()).toHaveLength(1);
  });

  it("a flood is saved and sent together, without using up the email allowance", async () => {
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    for (let i = 0; i < 80; i++) {
      ip++;
      expect((await enquire({ ...good, id: undefined, email: `p${i}@example.com` })).status).toBe(200);
    }
    expect(f.state.emails.length).toBeLessThanOrEqual(80);
    expect(untold()).toHaveLength(30);
    await cron();
    expect(untold()).toEqual([]);
    expect(toOwner().at(-1)?.subject).toBe("30 requests waiting");
  });

  it("a slow flood can't use up the email allowance either", async () => {
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    for (let run = 0; run < 12; run++) {
      for (let i = 0; i < (run ? 10 : 50); i++) {
        ip++;
        await enquire({ ...good, id: undefined, email: `p${run}-${i}@example.com` });
      }
      await cron();
    }
    expect(f.state.emails.length).toBeLessThanOrEqual(82);
    // Two hours on, everyone still waiting reaches Chris together.
    f.state.data.delete("enquiries:digest");
    await cron();
    expect(untold()).toEqual([]);
  });

  it("a flood that waits for yesterday's count to run out still can't use up today's emails", async () => {
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    // The fake store never expires anything, so do it here: one enquiry on Monday at 01:00 starts the count.
    const at = (iso: string) => vi.setSystemTime(new Date(iso));
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const flood = async (n: number, tag: string) => {
        for (let i = 0; i < n; i++) {
          ip++;
          await enquire({ ...good, id: undefined, email: `${tag}${i}@example.com` });
        }
      };
      at("2026-03-02T01:00:00Z");
      await flood(1, "first");
      const before = f.state.emails.length;
      at("2026-03-03T00:30:00Z");
      await flood(50, "a");
      at("2026-03-03T01:01:00Z");
      for (const k of [...f.state.data.keys()]) if (/^limit:(enquiry|confirm):all$/.test(k)) f.state.data.delete(k);
      await flood(56, "b");
      expect(f.state.emails.length - before).toBeLessThanOrEqual(80);
      await cron();
      expect(untold()).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("stops before the email allowance runs out when nothing can be saved", async () => {
    setup(EMAIL, STORE);
    f.state.storeDown = true;
    let last = 0;
    for (let i = 0; i < 70; i++) {
      ip++;
      last = (await enquire({ ...good, id: undefined, email: `p${i}@example.com` })).status;
    }
    expect(last).toBe(503);
    expect(toOwner()).toHaveLength(60);
  });

  it("is still saved when the store was slow a moment before", async () => {
    setup(EMAIL, STORE);
    const { fetch } = globalThis;
    let slow = true;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      if (slow && String(url).startsWith("https://store.test")) {
        slow = false;
        throw Object.assign(new Error("slow"), { name: "TimeoutError" });
      }
      return fetch(url, init);
    });
    await enquire();
    expect(f.state.data.has(`enquiry:${ID}`)).toBe(true);
    expect(toOwner()).toHaveLength(1);
  });

  it("one request the provider refuses doesn't hold up the rest", async () => {
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    f.state.emailDown = true;
    for (let i = 0; i < 24; i++) {
      ip++;
      await enquire({ ...good, id: undefined, business: i ? "Fine" : "Refused", email: `p${i}@example.com` });
    }
    f.state.emailDown = false;
    const { fetch } = globalThis;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => (String(url).includes("resend") && String(init.body).includes("Refused") ? new Response("{}", { status: 422 }) : fetch(url, init)));
    for (let i = 0; i < 4; i++) await cron();
    expect(untold()).toHaveLength(1);
  });

  it("can't be used to email a stranger over and over", async () => {
    setup(EMAIL, STORE);
    for (let i = 0; i < 6; i++) {
      ip++;
      await enquire({ ...good, id: undefined, email: `vic.tim+${i}@gmail.com` });
    }
    expect(f.state.emails.filter((e) => e.to.startsWith("vic"))).toHaveLength(2);
  });

  it("keeps anything that isn't sold here out of Chris's email", async () => {
    setup(EMAIL);
    await enquire({ ...good, picks: ["website", "Pay me"], price: 1, notes: [["Promised", "£1"]] });
    expect(toOwner()[0].text).not.toMatch(/£1\b|Pay me/);
  });

  it("carries the price, the hosting choice and where they came from", async () => {
    setup(EMAIL);
    await enquire({ ...good, picks: ["website", "rush", "hosting"], source: { utm_source: "google", gclid: "abc", page: "/pricing", other: "no" } });
    const { text } = toOwner()[0];
    expect(text).toContain("Price: From $1,292.50 to start, from $997.50 when completed, from $95 a month from launch (US dollars)");
    expect(text).toContain("Hosting: Yes, by you");
    expect(text).toContain("Came from: utm_source: google, gclid: abc, page: /pricing");
    ip++;
    await enquire({ ...good, id: OTHER, selfHost: true });
    expect(toOwner()[1].text).toContain("Hosting: They'll host it themselves");
  });
});

describe("what an order costs", () => {
  const basket = () => import("@/lib/basket");
  it.each([
    [["website"], { today: 997.5, later: 997.5, once: 1995, monthly: 0, atLaunch: 0 }],
    [["website", "rush"], { today: 1292.5, later: 997.5, once: 2290, monthly: 0, atLaunch: 0 }],
    [["website", "rush", "hosting"], { today: 1292.5, later: 997.5, once: 2290, monthly: 0, atLaunch: 95 }],
    [["seo", "profile"], { today: 1490, later: 0, once: 1490, monthly: 0, atLaunch: 0 }],
    [["retainer"], { today: 2995, later: 0, once: 0, monthly: 2995, atLaunch: 0 }],
  ])("%j", async (picks, want) => {
    expect((await basket()).totals(picks as never)).toEqual(want);
  });
  it.each([
    ["seo,website,profile", ["website"]],
    ["rush,hosting", []],
    ["retainer,website", ["retainer"]],
    ["automation", []],
    ["website,website,nope", ["website"]],
    [null, []],
  ])("only as it can be ordered: %s", async (asked, want) => {
    expect((await basket()).tidy(asked)).toEqual(want);
  });
});

describe("choosing several things", () => {
  it.each([
    [["website"], ["seo", "profile"]],
    [["retainer", "website"], ["website", "seo", "profile", "automation"]],
    [["seo", "automation"], []],
  ])("%j already covers %j", async (chosen, want) => {
    expect((await import("@/lib/basket")).covered(chosen as never)).toEqual(want);
  });
  it("tells Chris about AI automation without putting it in the price", async () => {
    setup(EMAIL, STORE);
    await enquire({ ...good, talk: true });
    expect(toOwner()[0].text).toContain("Also wants: AI automation, from $1,495");
    expect(toOwner()[0].text).toContain("From $997.50 to start");
  });
  it("leaves it out with the retainer, which has it", async () => {
    setup(EMAIL, STORE);
    await enquire({ ...good, picks: ["retainer"], talk: true });
    expect(toOwner()[0].text).not.toContain("Also wants");
  });
});

describe("leaving before ordering", () => {
  const lead = async (more = {}) => (await import("@/app/api/lead/route")).POST(post("/api/lead", { id: ID, email: "sam@example.com", picks: ["website"], source: { utm_source: "google" }, ...more }));
  const HOUR = 60 * 60 * 1000;
  const later = async (hours: number) => {
    vi.useFakeTimers({ now: Date.now() + hours * HOUR, toFake: ["Date"] });
    f.state.data.delete("leads:digest");
    try {
      await cron();
    } finally {
      vi.useRealTimers();
    }
  };
  const toSam = () => f.state.emails.filter((e) => e.to === "sam@example.com");
  beforeEach(() => setup(EMAIL, STORE, { CRON_SECRET: "s" }));

  it("tells Chris once, and never the customer while reminders are off", async () => {
    expect((await lead()).status).toBe(200);
    await cron();
    expect(toOwner()).toHaveLength(0);
    await later(2);
    await later(24);
    expect(toOwner().map((e) => e.subject)).toEqual(["1 person left before ordering"]);
    expect(toOwner()[0].text).toContain("utm_source: google");
    expect(toSam()).toHaveLength(0);
  });
  it("sends one reminder once they're on, and stops when asked", async () => {
    setup({ REMINDERS_ENABLED: "true" });
    await lead();
    await later(24);
    await later(30);
    expect(toSam()).toHaveLength(1);
    expect(toSam()[0].text).toContain("/start?pick=website");
    expect(toSam()[0].text).toContain(`/stop/${ID}`);
    const { stopReminders } = await import("@/lib/leads");
    expect(await stopReminders(ID)).toBe(true);
  });
  it("doesn't remind an address that said stop, however it's written", async () => {
    setup({ REMINDERS_ENABLED: "true" });
    await lead({ email: "sam.dale@gmail.com" });
    const { stopReminders } = await import("@/lib/leads");
    await stopReminders(ID);
    await lead({ id: OTHER, email: "samdale+2@gmail.com" });
    await later(24);
    expect(f.state.emails.filter((e) => e.to.includes("gmail"))).toHaveLength(0);
  });
  it("chases nobody who ordered", async () => {
    setup({ REMINDERS_ENABLED: "true" });
    await lead();
    await enquire();
    await lead();
    const before = f.state.emails.length;
    await later(24);
    expect(f.state.emails).toHaveLength(before);
  });
  it("refuses a bad address, and never blocks the order when the store is down", async () => {
    expect((await lead({ email: "nope" })).status).toBe(400);
    f.state.storeDown = true;
    expect((await lead()).status).toBe(202);
  });
});

describe("brief", () => {
  const answers = { business: "Dale & Sons", does: "Plumbing in Austin", goal: "Call me", pages: "Home, Contact" };
  const send = async (rush: boolean, body: object = answers) => {
    const { seal } = await import("@/lib/pay-link");
    return (await import("@/app/api/brief/route")).POST(post("/api/brief", { token: seal({ kind: "brief", id: "cs_1", rush }), answers: body }));
  };
  beforeEach(() => setup(EMAIL, STORE, PAY, { CRON_SECRET: "s" }));

  it("starts the 24 hours once, however often it's sent", async () => {
    const first = await (await send(true)).json();
    expect(first.due - Date.now()).toBeGreaterThan(23.9 * 60 * 60 * 1000);
    expect((await (await send(true)).json()).due).toBe(first.due);
    expect(toOwner().map((e) => e.subject)).toEqual(["Rush brief: Dale & Sons"]);
    expect(toOwner()[0].text).toContain("a first version of every page by");
  });
  it("promises only the homepage without the rush, and names what's missing", async () => {
    expect((await (await send(false, { ...answers, goal: "Fly" })).json()).field).toBe("goal");
    expect(await (await send(false)).json()).toEqual({ ok: true, due: null });
    expect(toOwner()[0].text).toContain("Homepage draft within 24 hours of paying");
  });
  it("is kept when email is down, reaches Chris when the store is down, and says so when both are", async () => {
    f.state.emailDown = true;
    expect((await send(false)).status).toBe(200);
    f.state.emailDown = false;
    await cron();
    expect(toOwner().filter((e) => e.subject.startsWith("Brief"))).toHaveLength(1);
    f.state.storeDown = true;
    expect((await send(true)).status).toBe(200);
    f.state.emailDown = true;
    expect((await send(true)).status).toBe(503);
  });
  it("needs its private link", async () => {
    expect((await (await import("@/app/api/brief/route")).POST(post("/api/brief", { token: "x.y", answers }))).status).toBe(400);
  });
});

describe("retry job", () => {
  it.each(["", "Bearer wrong"])("refuses %j", async (auth) => {
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    expect((await cron(auth)).status).toBe(401);
  });
  it("is closed when it has no secret", async () => {
    setup(EMAIL, STORE);
    expect((await cron("Bearer undefined")).status).toBe(401);
  });
});

describe("health", () => {
  const health = async () => (await import("@/app/api/health/route")).GET();
  it("is good only when enquiries are saved, sent and retried", async () => {
    expect((await health()).status).toBe(503);
    vi.resetModules();
    setup(EMAIL, STORE, { CRON_SECRET: "s" });
    await cron();
    expect((await health()).status).toBe(200);
    vi.resetModules();
    f.state.storeDown = true;
    expect((await health()).status).toBe(503);
  });
});

describe("checkout", () => {
  const pay = async (picks: unknown, more = {}) => (await import("@/app/api/checkout/route")).POST(post("/api/checkout", { id: ID, email: "sam@example.com", picks, ...more }));
  const last = () => f.state.checkouts.at(-1)!;
  beforeEach(() => setup(STORE, PAY));

  it.each([[{ CHECKOUT_ENABLED: "" }], [{ STRIPE_WEBHOOK_SECRET: "" }], [{ KV_REST_API_URL: "" }]])("stays off until every setting is there: %j", async (missing) => {
    setup(missing);
    expect((await pay(["website"])).status).toBe(503);
    expect(f.state.checkouts).toHaveLength(0);
  });
  it("charges the price on the site in dollars, whatever the browser says", async () => {
    expect((await pay(["seo"], { amount: 1, price: 1, currency: "gbp" })).status).toBe(200);
    expect(last()).toMatchObject({ mode: "payment", "line_items[0][price_data][unit_amount]": "99500", "line_items[0][price_data][currency]": "usd", customer_email: "sam@example.com", "metadata[order]": ID });
  });
  it("takes half of a website and the whole rush, and says what's still to come", async () => {
    await pay(["website", "rush", "hosting"]);
    expect(last()).toMatchObject({ mode: "payment", "line_items[0][price_data][unit_amount]": "99750", "line_items[1][price_data][unit_amount]": "29500", "metadata[total]": "199500", "metadata[second]": "99750", "metadata[at_launch]": "9500", "metadata[brief]": "rush" });
    expect(last()["line_items[0][price_data][product_data][name]"]).toContain("first half");
    expect(last()["line_items[2][quantity]"]).toBeUndefined();
    expect(last()["custom_text[submit][message]"]).toBe("Today is half of the website, with the 24-hour rush in full. The other half, $997.50 USD, is due when it's completed. Hosting is $95 USD a month from launch, until you cancel.");
  });
  it("starts a retainer that renews, and says so", async () => {
    await pay(["retainer"]);
    expect(last()).toMatchObject({ mode: "subscription", "line_items[0][price_data][unit_amount]": "299500", "line_items[0][price_data][recurring][interval]": "month", "metadata[retainer]": "yes" });
    expect(last()["custom_text[submit][message]"]).toContain("every month until you cancel");
  });
  it.each([[[]], [["rush"]], [["automation"]], [["Nope"]], [null]])("refuses %j", async (picks) => {
    expect((await pay(picks)).status).toBe(400);
  });
  it("sells one rush a day, and lets the same person come back to theirs", async () => {
    const first = await (await pay(["website", "rush"])).json();
    expect(await (await pay(["website", "rush"])).json()).toEqual(first);
    const second = await pay(["website", "rush"], { id: OTHER });
    expect(second.status).toBe(409);
    expect((await second.json()).full).toBe("rush");
    expect(f.state.checkouts).toHaveLength(1);
    // Without the rush, the first page is closed and the place is free again.
    await pay(["website"]);
    expect([...f.state.sessions.values()].map((x) => x.status)).toEqual(["expired", "open"]);
    expect((await pay(["website", "rush"], { id: OTHER })).status).toBe(200);
  });
  it("sells the last rush once when two people press at the same moment", async () => {
    const both = await Promise.all([pay(["website", "rush"]), pay(["website", "rush"], { id: OTHER })]);
    expect(both.map((x) => x.status).sort()).toEqual([200, 409]);
  });
  it("takes three retainers at most", async () => {
    const all = [];
    for (let i = 1; i <= 4; i++) all.push((await pay(["retainer"], { id: ID.replace(/^1/, String(i + 1)) })).status);
    expect(all).toEqual([200, 200, 200, 409]);
  });
  it("never charges an order twice", async () => {
    await pay(["website"]);
    const [id] = f.state.sessions.keys();
    f.state.sessions.set(id, { ...f.state.sessions.get(id), status: "complete", payment_status: "paid" });
    expect((await (await pay(["website", "hosting"])).json()).url).toContain(`/thanks?session_id=${id}`);
    expect(f.state.checkouts).toHaveLength(1);
  });
  it.each(["storeDown", "stripeDown"])("takes nothing, and keeps no place, when it can't check: %s", async (down) => {
    Object.assign(f.state, { [down]: true });
    expect((await pay(["website", "rush"])).status).toBe(502);
    Object.assign(f.state, { [down]: false });
    expect((await pay(["website", "rush"], { id: OTHER })).status).toBe(200);
  });
});

describe("payment links", () => {
  const lib = () => import("@/lib/pay-link");
  const job = { kind: "quote" as const, id: ID, business: "Dale & Sons", currency: "usd" as const, what: "Website", once: 195001, monthly: 12900, halves: true };
  const press = async (token: string) => {
    const res = await (await import("@/app/api/pay/route")).POST(new Request("http://localhost/api/pay", { method: "POST", headers: { "x-real-ip": `10.0.0.${ip}` }, body: new URLSearchParams({ token }) }));
    expect(res.status).toBe(303);
    return res.headers.get("location")!;
  };
  const made = () => [...f.state.sessions.keys()] as string[];
  const mark = (id: string, now: object) => f.state.sessions.set(id, { ...f.state.sessions.get(id), ...now });
  beforeEach(() => setup(EMAIL, STORE, PAY));

  it("splits a price into two halves that add up", async () => {
    const { parts } = await lib();
    expect(parts(job).map((p) => [p.part, p.amount])).toEqual([["first", 97501], ["second", 97500], ["monthly", 12900]]);
    expect(parts({ ...job, halves: false, monthly: 0 }).map((p) => [p.part, p.amount])).toEqual([["full", 195001]]);
    expect(parts({ ...job, once: 0 }).map((p) => p.part)).toEqual(["monthly"]);
  });
  it("takes the rush in full with the first half", async () => {
    const { parts, payName } = await lib();
    const [first, second] = parts({ ...job, once: 199500, upfront: 29500 });
    expect([first.amount, second.amount]).toEqual([129250, 99750]);
    expect(payName(first)).toBe("Website: first half, with the 24-hour rush");
  });
  it.each([["1,950", 195000], ["$1950.50", 195050], ["", 0], ["12.345", null], ["-5", null], ["1e5", null], ["60000", null]])("reads %s", async (text, n) => {
    expect((await lib()).cents(text)).toBe(n);
  });
  it("refuses a link with a changed price, and one kind used as the other", async () => {
    const { parts, seal, unseal } = await lib();
    const pay = parts(job)[0];
    const [, mark] = seal(pay).split(".");
    const cheap = `${Buffer.from(JSON.stringify({ ...pay, amount: 100 })).toString("base64url")}.${mark}`;
    expect(unseal("pay", seal(pay))).toEqual(pay);
    expect(unseal("pay", cheap)).toBeNull();
    expect(unseal("quote", seal(pay))).toBeNull();
    expect(unseal("pay", seal(job))).toBeNull();
    expect(await press(cheap)).toBe("http://localhost/pay/unknown");
    expect(f.state.checkouts).toHaveLength(0);
  });
  it("charges half in dollars, on one page however often it's pressed, and never twice", async () => {
    const { parts, seal } = await lib();
    const token = seal(parts(job)[0]);
    const [a, b] = await Promise.all([press(token), press(token)]);
    expect(a).toContain("https://checkout.stripe.com/");
    expect(b).toBe(a);
    expect(await press(token)).toBe(a);
    expect(f.state.checkouts).toHaveLength(1);
    expect(f.state.checkouts[0]).toMatchObject({ mode: "payment", "adaptive_pricing[enabled]": "false", "line_items[0][price_data][currency]": "usd", "line_items[0][price_data][unit_amount]": "97501", "metadata[basket]": "Website: first half" });
    mark(made()[0], { status: "complete", payment_status: "paid" });
    expect(await press(token)).toBe(`http://localhost/pay/${token}`);
    expect(await press(seal(parts(job)[1]))).toContain("https://checkout.stripe.com/");
    expect(f.state.checkouts).toHaveLength(2);
  });
  it("puts every payment for an order under one Stripe customer", async () => {
    const { parts, seal, rememberBuyer } = await lib();
    await press(seal(parts(job)[0]));
    expect(f.state.checkouts[0]).toMatchObject({ customer_creation: "always", "metadata[order]": ID });
    await rememberBuyer(ID, "cus_1");
    await press(seal(parts(job)[1]));
    await press(seal(parts(job)[2]));
    for (const c of f.state.checkouts.slice(1)) {
      expect(c.customer).toBe("cus_1");
      expect(c.customer_creation).toBeUndefined();
    }
  });
  it("closes the old page when the price changes, and opens a new one after it runs out", async () => {
    const { parts, seal } = await lib();
    await press(seal(parts(job)[0]));
    await press(seal(parts({ ...job, once: 350000 })[0]));
    expect(f.state.sessions.get(made()[0]).status).toBe("expired");
    mark(made()[1], { status: "expired" });
    await press(seal(parts({ ...job, once: 350000 })[0]));
    expect(f.state.checkouts).toHaveLength(3);
  });
  it("starts a monthly service, saying it renews and how to cancel", async () => {
    const { parts, seal } = await lib();
    await press(seal(parts(job)[2]));
    expect(f.state.checkouts[0]).toMatchObject({ mode: "subscription", "line_items[0][price_data][recurring][interval]": "month", "line_items[0][price_data][unit_amount]": "12900" });
    expect(f.state.checkouts[0]["custom_text[submit][message]"]).toBe("$129 USD is taken today, then every month until you cancel. To cancel, email chris@mrcjk.com.");
  });
  it.each(["storeDown", "stripeDown"])("takes nothing when it can't check what's paid: %s", async (down) => {
    const { parts, seal } = await lib();
    Object.assign(f.state, { [down]: true });
    expect(await press(seal(parts(job)[0]))).toContain("?problem=1");
    expect(f.state.checkouts).toHaveLength(0);
  });
  it("can be used again after the bank refuses", async () => {
    const { parts, seal, orderKey } = await lib();
    const pay = parts(job)[0];
    await press(seal(pay));
    mark(made()[0], { status: "complete", payment_status: "unpaid" });
    const body = JSON.stringify({ id: "evt_f", type: "checkout.session.async_payment_failed", created: 1, livemode: true, data: { object: { ...f.state.sessions.get(made()[0]), metadata: { pay: orderKey(pay), basket: "Website: first half", business: "Dale & Sons" } } } });
    const at = Math.floor(Date.now() / 1000);
    const res = await (await import("@/app/api/stripe/webhook/route")).POST(post("/api/stripe/webhook", body, { "stripe-signature": `t=${at},v1=${createHmac("sha256", "whsec_x").update(`${at}.${body}`).digest("hex")}` }));
    expect(res.status).toBe(200);
    expect(toOwner()[0].text).toContain("Business: Dale & Sons");
    expect(await press(seal(pay))).toContain("https://checkout.stripe.com/");
    expect(f.state.checkouts).toHaveLength(2);
  });
  it("gives Chris the link to make them only once payment is on", async () => {
    await enquire();
    const [, token] = toOwner()[0].text.match(/\/quote\/(\S+)/)!;
    expect((await lib()).unseal("quote", token)).toMatchObject({ business: "Test Café", halves: true });
    setup({ CHECKOUT_ENABLED: "" });
    await enquire({ ...good, id: OTHER });
    expect(toOwner()[1].text).not.toContain("/quote/");
  });
});

describe("currency", () => {
  it("is dollars in Chris's email and the payment links, whatever the browser sends", async () => {
    setup(EMAIL, STORE, PAY);
    await enquire({ ...good, picks: ["website", "rush"], currency: "gbp" });
    const { text } = toOwner()[0];
    expect(text).toContain("(US dollars)");
    const { unseal } = await import("@/lib/pay-link");
    expect(unseal("quote", text.match(/\/quote\/(\S+)/)![1])).toMatchObject({ currency: "usd", once: 199500, upfront: 29500 });
  });
});

describe("customer login", () => {
  const url = async () => (await import("@/lib/portal")).loginUrl();
  it("is Stripe's own page, once it's switched on there", async () => {
    setup(PAY);
    expect(await url()).toBeNull();
    vi.resetModules();
    f.state.portal = "https://billing.stripe.com/p/login/test_x";
    expect(await url()).toBe("https://billing.stripe.com/p/login/test_x");
  });
  it("never sends anyone elsewhere, and copes when Stripe is down", async () => {
    setup(PAY);
    f.state.portal = "https://billing.stripe.com.example.com/p/login/x";
    expect(await url()).toBeNull();
    vi.resetModules();
    f.state.stripeDown = true;
    expect(await url()).toBeNull();
  });
});

describe("Stripe webhook", () => {
  const event = (type: string, object: object, id = "evt_1", created = 0) => JSON.stringify({ id, type, created, livemode: true, data: { object } });
  const sign = (body: string, secret = "whsec_x", at = Math.floor(Date.now() / 1000)) => `t=${at},v1=${createHmac("sha256", secret).update(`${at}.${body}`).digest("hex")}`;
  const hook = async (body: string, signature = sign(body)) => (await import("@/app/api/stripe/webhook/route")).POST(post("/api/stripe/webhook", body, { "stripe-signature": signature }));
  const session = { id: "cs_1", payment_intent: "pi_1", payment_status: "paid", amount_total: 69500, currency: "usd", metadata: { basket: "AI training" }, customer_details: { name: "Sam", email: "sam@example.com" } };
  const state = (id = "pi_1") => JSON.parse(f.state.data.get(`order:${id}`) ?? "null")?.state;

  beforeEach(() => setup(EMAIL, STORE, PAY));

  it("gives Chris the links for the rest of a website, once it's paid", async () => {
    const half = { ...session, metadata: { basket: "Website", website: "Website", total: "129900", second: "64950", at_launch: "12900" }, custom_fields: [{ key: "business", text: { value: "Dale & Sons" } }] };
    await hook(event("checkout.session.completed", { ...half, payment_status: "unpaid" }));
    expect(toOwner()[0].text).not.toContain("/pay/");
    await hook(event("checkout.session.async_payment_succeeded", { ...half, customer: "cus_9" }, "evt_2", 1));
    expect([...f.state.data.values()]).toContain("cus_9");
    const { unseal } = await import("@/lib/pay-link");
    const links = [...toOwner()[1].text.matchAll(/\/pay\/(\S+)/g)].map((m) => unseal("pay", m[1]));
    expect(links).toMatchObject([
      { id: "cs_1", business: "Dale & Sons", part: "second", amount: 64950, total: 129900 },
      { id: "cs_1", part: "monthly", amount: 12900 },
    ]);
    expect(links.map((l) => l!.currency)).toEqual(["usd", "usd"]);
  });
  it("keeps the rush place for whoever paid, and warns Chris about a second one", async () => {
    const rush = (id: string, order: string) => ({ ...session, id, payment_intent: `pi_${id}`, metadata: { basket: "Website, 24-hour rush", brief: "rush", order } });
    await hook(event("checkout.session.completed", rush("cs_a", ID)));
    expect(toOwner()[0].text).toMatch(/Brief: .*\/brief\//);
    expect(toOwner()[0].text).not.toContain("Careful");
    expect(f.state.data.get("place:rush:1")).toBe("cs_a");
    await hook(event("checkout.session.completed", rush("cs_b", OTHER), "evt_2"));
    expect(toOwner()[1].text).toContain("Careful: Another rush is already on");
  });
  it("frees a retainer's place when it's cancelled", async () => {
    await hook(event("checkout.session.completed", { ...session, subscription: "sub_1", payment_intent: null, metadata: { basket: "Monthly retainer", retainer: "yes", order: ID } }));
    expect(f.state.data.get("place:retainer:1")).toBe("sub_1");
    await hook(event("customer.subscription.deleted", { id: "sub_1", metadata: {} }, "evt_2", 2));
    expect(f.state.data.has("place:retainer:1")).toBe(false);
  });
  it("reminds about a missing brief only once reminders are on, and never after it arrives", async () => {
    setup({ CRON_SECRET: "s", REMINDERS_ENABLED: "true" });
    await (await import("@/lib/leads")).saveLead({ id: ID, email: "sam@example.com", picks: ["website"], source: "", at: Date.now() });
    await hook(event("checkout.session.completed", { ...session, metadata: { basket: "Website", brief: "rush", order: ID } }));
    vi.useFakeTimers({ now: Date.now() + 3 * 60 * 60 * 1000, toFake: ["Date"] });
    await cron();
    await cron();
    vi.useRealTimers();
    expect(f.state.emails.filter((e) => e.to === "sam@example.com").map((e) => e.subject)).toEqual(["Your brief is next"]);
  });
  it("tells Chris about a paid order, once", async () => {
    const body = event("checkout.session.completed", session);
    expect((await hook(body)).status).toBe(200);
    expect((await hook(body)).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
    expect(toOwner()[0].subject).toBe("Paid order");
    expect(toOwner()[0].text).toContain("$695 USD");
    expect(state()).toBe("paid");
  });
  it("asks Stripe to try again when Chris can't be told", async () => {
    f.state.emailDown = true;
    const body = event("checkout.session.completed", session);
    expect((await hook(body)).status).toBe(500);
    f.state.emailDown = false;
    expect((await hook(body)).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
  });
  it("tells Chris while the store is down, and is saved once it's back", async () => {
    f.state.storeDown = true;
    const body = event("checkout.session.completed", session);
    expect((await hook(body)).status).toBe(500);
    f.state.storeDown = false;
    expect((await hook(body)).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
    expect(state()).toBe("paid");
  });
  it("keeps a monthly refund and a dispute with their order", async () => {
    await hook(event("checkout.session.completed", { ...session, subscription: "sub_1", payment_intent: null }, "evt_1", 1));
    f.state.monthly = "sub_1";
    const charge = { id: "ch_1", payment_intent: "pi_9", amount: 14900, currency: "gbp" };
    await hook(event("charge.refunded", { ...charge, refunded: true, amount_refunded: 14900 }, "evt_2", 2));
    expect(state("sub_1")).toBe("refunded");
    expect(toOwner().at(-1)?.text).toContain("Bought: AI training");
    await hook(event("charge.dispute.created", { ...charge, id: "dp_1" }, "evt_3", 3));
    expect(state("sub_1")).toBe("disputed");
    await hook(event("charge.dispute.closed", { ...charge, id: "dp_1", status: "won" }, "evt_4", 4));
    expect(state("sub_1")).toBe("paid");
  });
  it("says when a failed monthly payment is put right, and only then", async () => {
    const invoice = { id: "in_1", subscription: "sub_1", amount_due: 14900, currency: "gbp" };
    await hook(event("invoice.paid", invoice, "evt_1", 1));
    expect(toOwner()).toHaveLength(0);
    await hook(event("invoice.payment_failed", invoice, "evt_2", 2));
    await hook(event("invoice.paid", invoice, "evt_3", 3));
    expect(toOwner().map((e) => e.subject)).toEqual(["Monthly payment failed", "Monthly payment now received"]);
    expect(state("sub_1")).toBe("paid");
  });
  it("isn't fooled by a late notice of a failure already put right", async () => {
    await hook(event("checkout.session.completed", { ...session, subscription: "sub_1" }, "evt_1", 1));
    const invoice = { id: "in_1", subscription: "sub_1", amount_due: 14900, currency: "gbp" };
    await hook(event("invoice.paid", invoice, "evt_3", 3));
    expect((await hook(event("invoice.payment_failed", invoice, "evt_2", 2))).status).toBe(200);
    expect(state("sub_1")).toBe("paid");
    expect(toOwner().map((e) => e.subject)).toEqual(["Paid order"]);
  });
  it("nor when the order was partly refunded in between", async () => {
    await hook(event("checkout.session.completed", { ...session, subscription: "sub_1", payment_intent: null }, "evt_1", 1));
    f.state.monthly = "sub_1";
    await hook(event("charge.refunded", { id: "ch_1", payment_intent: "pi_9", refunded: false, amount_refunded: 100, currency: "gbp" }, "evt_2", 2));
    const invoice = { id: "in_1", subscription: "sub_1", amount_due: 14900, currency: "gbp" };
    await hook(event("invoice.paid", invoice, "evt_4", 4));
    await hook(event("invoice.payment_failed", invoice, "evt_3", 3));
    expect(state("sub_1")).toBe("partly refunded");
    expect(toOwner().map((e) => e.subject)).toEqual(["Paid order", "Order partly refunded"]);
  });
  it.each([
    ["in order", ["dispute", "failed", "won", "paid"], ["Paid order", "Payment disputed: reply in Stripe", "Monthly payment failed", "Dispute closed in your favour", "Monthly payment now received"]],
    ["with the failure late", ["dispute", "won", "failed", "paid"], ["Paid order", "Payment disputed: reply in Stripe", "Dispute closed in your favour", "Monthly payment failed", "Monthly payment now received"]],
  ])("doesn't take a won dispute for a payment, %s", async (_, order, told) => {
    await hook(event("checkout.session.completed", { ...session, subscription: "sub_1", payment_intent: null }, "evt_1", 1));
    f.state.monthly = "sub_1";
    const charge = { id: "dp_1", payment_intent: "pi_9", amount: 14900, currency: "gbp" };
    const invoice = { id: "in_2", subscription: "sub_1", amount_due: 14900, currency: "gbp" };
    const events: Record<string, string> = {
      dispute: event("charge.dispute.created", charge, "evt_2", 2),
      failed: event("invoice.payment_failed", invoice, "evt_3", 3),
      won: event("charge.dispute.closed", { ...charge, status: "won" }, "evt_4", 4),
      paid: event("invoice.paid", invoice, "evt_5", 5),
    };
    for (const e of order.slice(0, 3)) await hook(events[e]);
    expect(state("sub_1")).toBe("payment failed");
    await hook(events.paid);
    expect(state("sub_1")).toBe("paid");
    expect(toOwner().map((e) => e.subject)).toEqual(told);
  });
  it("tells Chris about a sale when its first invoice arrives in the same moment", async () => {
    f.state.data.set("lock:sub_1", "1");
    setTimeout(() => f.state.data.delete("lock:sub_1"), 300);
    expect((await hook(event("checkout.session.completed", { ...session, subscription: "sub_1" }))).status).toBe(200);
    expect(toOwner()).toHaveLength(1);
  });
  it("files nothing under the wrong order when Stripe can't say which it is", async () => {
    const { fetch } = globalThis;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => (String(url).includes("invoice_payments") ? new Response("{}", { status: 500 }) : fetch(url, init)));
    const body = event("charge.refunded", { id: "ch_1", payment_intent: "pi_9", refunded: true, amount_refunded: 100, currency: "gbp" });
    expect((await hook(body)).status).toBe(500);
    f.state.emails.forEach((e) => (e.id = "forgotten"));
    await hook(body);
    expect(toOwner()).toHaveLength(1);
    expect(state("pi_9")).toBeUndefined();
  });
  it("refuses a forged, altered or old event", async () => {
    const body = event("checkout.session.completed", session);
    expect((await hook(body, "")).status).toBe(400);
    expect((await hook(body, sign(body, "wrong"))).status).toBe(400);
    expect((await hook(body + " ", sign(body))).status).toBe(400);
    expect((await hook(body, sign(body, "whsec_x", Math.floor(Date.now() / 1000) - 600))).status).toBe(400);
    expect(f.state.emails).toHaveLength(0);
  });
  it("keeps the right state through declines, refunds and late events", async () => {
    await hook(event("checkout.session.completed", { ...session, payment_status: "unpaid" }, "evt_a"));
    expect(state()).toBe("pending");
    await hook(event("checkout.session.async_payment_succeeded", session, "evt_b"));
    expect(state()).toBe("paid");
    await hook(event("charge.refunded", { id: "ch_1", payment_intent: "pi_1", refunded: true, amount: 69500, amount_refunded: 69500, currency: "gbp" }, "evt_c"));
    expect(state()).toBe("refunded");
    await hook(event("checkout.session.completed", session, "evt_late"));
    expect(state()).toBe("refunded");
  });
  it("tells Chris when a monthly service fails to pay or is cancelled", async () => {
    await hook(event("invoice.payment_failed", { id: "in_1", subscription: "sub_1", amount_due: 14900, currency: "gbp" }, "evt_d"));
    await hook(event("customer.subscription.deleted", { id: "sub_1", metadata: { basket: "AI receptionist" } }, "evt_e"));
    expect(toOwner().map((e: { subject: string }) => e.subject)).toEqual(["Monthly payment failed", "Monthly service cancelled"]);
    expect(state("sub_1")).toBe("cancelled");
  });
});

it("has every picture the site points to", async () => {
  const { existsSync, readdirSync, readFileSync } = await import("node:fs");
  const used = (readdirSync("src", { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f)).flatMap((f) => [...readFileSync(`src/${f}`, "utf8").matchAll(/["'](\/[\w./-]+\.(?:jpe?g|png|svg|webp))["']/g)].map((m) => m[1]));
  expect(used.length).toBeGreaterThan(20);
  expect(used.filter((p) => !existsSync(`public${p}`) && !existsSync(`src/app${p}`))).toEqual([]);
});
