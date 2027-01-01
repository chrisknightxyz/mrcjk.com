"use client";

import { serviceArt, WebsiteWide } from "@/components/diner-scenes";
import { Marks } from "@/components/logos";
import { ShopPicture } from "@/components/shop-scenes";
import { useEffect, useRef, useState } from "react";
import { forgetOrder, keepOrder, keptOrder, type Order } from "@/lib/kept-order";
import { Count } from "@/components/count";
import { Tick, WRAP } from "@/components/ui";
import { contact, mailto, quoted, refunds, retainerIncludes, scopeNote, services, site, websiteIncludes, type ServiceId } from "@/content/site";
import { covered, find, lines, priceLabel, tidy, totals } from "@/lib/basket";
import { price } from "@/lib/currency";
import { isEmail } from "@/lib/is-email";
import { openCheckout } from "@/lib/open-checkout";
import { source } from "@/lib/source";
import { track } from "@/lib/track";

const PRIMARY = "inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full bg-ink px-5 text-[16px] font-medium text-canvas transition hover:bg-ink/80 disabled:opacity-50";
export const INPUT = "mt-1.5 block h-12 w-full rounded-xl bg-card px-4 text-[16px] text-ink outline-none ring-1 ring-inset ring-ink/40 transition placeholder:text-muted focus:ring-2 focus:ring-ink";
const H1 = "text-balance text-[36px] leading-[42px] tracking-[-0.02em] outline-none sm:text-[48px] sm:leading-[56px]";

const EMAIL_ERROR = "Add an email address I can reply to, like name@example.com.";
// What someone can ask for in their own words, each with the marks of what it covers.
const needs: { id: ServiceId; say: string; line: string }[] = [
  { id: "website", say: "A new website", line: "Designed, written and built for you" },
  { id: "seo", say: "Get my website found", line: "On Google and in AI answers" },
  { id: "profile", say: "Get on Google Maps", line: "Your Google Business Profile" },
  { id: "automation", say: "Take a job off my hands", line: "AI automation. We agree it on a call" },
  { id: "retainer", say: "Everything, every month", line: "One request at a time" },
];

type Status = "idle" | "working" | "failed" | "busy" | "sent";

// Ordering, on one page: your email, then your options and the price, then Stripe. While online payment is off
// the last button sends the order to Chris instead. What's typed stays in this tab, so nothing is lost by going back.
export function Funnel({ checkout, rushFree, reminders }: { checkout: boolean; rushFree: boolean; reminders: boolean }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [rushOpen, setRushOpen] = useState(rushFree);
  const [status, setStatus] = useState<Status>("idle");
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [blank, setBlank] = useState("");
  const [added, setAdded] = useState<ServiceId>();
  const [chosen, setChosen] = useState<ServiceId[]>([]); // the first step's boxes
  const busy = useRef(false);
  const top = useRef<HTMLElement | null>(null);
  const at = (el: HTMLElement | null) => void (top.current = el);

  useEffect(() => {
    const load = () => {
      const kept = keptOrder(rushFree);
      // Someone back from Stripe is still holding the place, so to everyone else, and here, it looks taken.
      if (kept.picks.includes("rush")) setRushOpen(true);
      setOrder(kept);
    };
    load();
    track("start_opened");
    // Back from Stripe, the browser can show this page as it was left, or after the order was paid.
    const shown = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      busy.current = false;
      setStatus("idle");
      load();
    };
    addEventListener("pageshow", shown);
    return () => removeEventListener("pageshow", shown);
  }, [rushFree]);
  useEffect(() => {
    if (order && status !== "sent") keepOrder(order);
  }, [order, status]);

  // Each step starts at its top, with its heading read out.
  const step = status === "sent" ? "sent" : order?.step;
  const seen = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (seen.current && step && seen.current !== step) {
      scrollTo(0, 0);
      top.current?.querySelector("h1")?.focus({ preventScroll: true });
    }
    seen.current = step;
  }, [step]);

  if (!order) return <div className="min-h-[70vh]" />;

  const main = find(order.picks[0]);
  const website = order.picks.includes("website");
  const set = (change: Partial<Order>) => {
    setOrder({ ...order, ...change });
    if (status !== "idle") setStatus("idle");
    setErrors({});
  };
  const pick = (id: ServiceId, on: boolean) => tidy(on ? [...order.picks, id] : order.picks.filter((p) => p !== id));
  const fail = (found: Record<string, string>) => {
    setErrors(found);
    const el = top.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center" });
  };
  const place = website ? "website" : order.picks.length > 1 ? "order" : main.title;

  function giveEmail(e: React.FormEvent) {
    e.preventDefault();
    const email = order!.email.trim();
    if (!isEmail(email)) return fail({ email: EMAIL_ERROR });
    // Saved in the background. If it fails, they carry on all the same.
    void fetch("/api/lead", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: order!.id, email, picks: order!.picks, talk: !!order!.talk, source: source(), leaveBlank: blank }) }).catch(() => {});
    track("email_given");
    set({ email, step: "options" });
  }

  async function finish(e: React.FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    if (website && order!.hosting === null) return fail({ hosting: "Pick one to go on." });
    const missing = { ...(!order!.name.trim() && { name: "Add your name." }), ...(!order!.business.trim() && { business: "Add your business name." }) };
    if (!checkout && Object.keys(missing).length) return fail(missing);
    busy.current = true;
    setErrors({});
    setStatus("working");
    const body = { id: order!.id, email: order!.email, picks: order!.picks, selfHost: order!.hosting === false, talk: !!order!.talk, source: source() };
    if (checkout) {
      const how = await openCheckout(body);
      if (how === "opened") return;
      busy.current = false;
      if (how === "rush") {
        setRushOpen(false);
        setOrder({ ...order!, picks: pick("rush", false) });
        setStatus("idle");
        return fail({ rush: "Someone just took today's rush. Your order is back to the usual timing." });
      }
      if (how === "retainer") return location.assign("/pricing#retainer");
      return setStatus("failed");
    }
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, name: order!.name, business: order!.business, leaveBlank: blank }), signal: AbortSignal.timeout(45_000) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        track("enquiry_sent");
        setConfirmed(!!data.confirmed);
        forgetOrder();
        setStatus("sent");
      } else {
        track("enquiry_failed");
        setStatus(res.status === 429 ? "busy" : "failed");
      }
    } catch {
      track("enquiry_failed");
      setStatus("failed");
    }
    busy.current = false;
  }

  if (status === "sent")
    return (
      <div ref={at} className={`${WRAP} rise pt-12 lg:pt-20`} role="status">
        <h1 tabIndex={-1} className={`${H1} break-words`}>
          Thanks, {order.name.trim().split(" ")[0]} <span className="block text-muted">I&apos;ve got your order</span>
        </h1>
        <p className="mt-6 max-w-xl break-words text-[16px] leading-6 text-body">
          {website ? `I'll email ${order.email} with a link to pay the first half. Your homepage draft follows within 24 hours of paying.` : `I'll email ${order.email} with a link to pay, and we start from there.`}
        </p>
        {order.talk && <p className="mt-3 max-w-xl text-[16px] leading-6 text-body">The AI automation starts with a call, so pick a time below.</p>}
        {confirmed && <p className="mt-3 max-w-xl text-[16px] leading-6 text-muted">I&apos;ve emailed you a confirmation. If it isn&apos;t there, check your spam folder.</p>}
        <div className="mt-8 max-w-[300px]">
          <a href={contact.calUrl} className={PRIMARY}>
            Book a 15-minute call
          </a>
        </div>
      </div>
    );

  // Links that name a service skip the question of what's needed, so they have one step fewer.
  const extra = order.asked ? 0 : 1;
  const stepOf = (n: number) => `Step ${n + extra} of ${3 + extra}`;

  if (order.step === "need") {
    const has = covered(chosen);
    const picks = tidy(chosen);
    const talk = chosen.includes("automation") && !has.includes("automation");
    const sum = totals(picks);
    return (
      <form
        ref={at}
        className={`${WRAP} max-w-[860px] pt-10 lg:pt-20`}
        onSubmit={(e) => {
          e.preventDefault();
          if (!chosen.length) return fail({ need: "Pick at least one, or book a call." });
          picks.forEach((service) => track("service_picked", { service }));
          // Automation on its own starts with the call, so there's nothing to order here.
          if (!picks.length) return location.assign("/ai#book");
          set({ picks, talk, hosting: null, step: "email" });
        }}
      >
        <fieldset className="rise" aria-describedby={errors.need ? "need-error" : undefined}>
          <legend className="contents">
            <span className="block font-mono text-[13px] text-muted">Step 1 of 4</span>
            <h1 tabIndex={-1} className={`${H1} mt-4`}>
              What do you need? <span className="block text-muted">Pick as many as you like</span>
            </h1>
          </legend>
          <ul data-main className="mt-8 grid gap-2.5 lg:mt-12">
            {needs.map((n) => {
              const inside = has.includes(n.id);
              const on = inside || chosen.includes(n.id);
              const s = find(n.id);
              return (
                <li key={n.id}>
                  <label className={`flex min-h-[88px] items-center gap-4 rounded-2xl p-4 transition duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue sm:gap-5 sm:px-6 ${on ? "bg-blue/[0.12] ring-2 ring-inset ring-blue" : "bg-stone ring-1 ring-inset ring-ink/15 hover:ring-ink/40"} ${inside ? "" : "cursor-pointer"}`}>
                    <input
                      type="checkbox"
                      name="need"
                      aria-label={`${n.say}. ${inside ? "Already included" : priceLabel(s)}`}
                      checked={on}
                      disabled={inside}
                      onChange={(e) => {
                        setErrors({});
                        setChosen(e.target.checked ? [...chosen, n.id] : chosen.filter((c) => c !== n.id));
                      }}
                      className="peer sr-only"
                    />
                    <span aria-hidden="true" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition duration-150 ${on ? "bg-blue text-canvas" : "ring-[1.5px] ring-inset ring-ink/40"}`}>
                      {on && <Check />}
                    </span>
                    <span className="grid min-w-0 flex-1 gap-x-6 gap-y-2 sm:grid-cols-[1fr_auto] sm:items-center">
                      <span>
                        <span className="block text-[20px] leading-7 tracking-[-0.01em] sm:text-[24px] sm:leading-8">{n.say}</span>
                        <span className="block text-[16px] leading-6 text-body">{n.line}</span>
                      </span>
                      <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 sm:flex-col sm:items-end">
                        <span className={`text-[17px] leading-6 tabular-nums ${inside ? "text-blue" : ""}`}>{inside ? (chosen.includes("retainer") ? "In the retainer" : "In your website") : priceLabel(s)}</span>
                        <span className="flex gap-1.5 sm:gap-2">
                          <Marks ids={s.logos.slice(0, 6)} className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />
                        </span>
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        {errors.need && (
          <p id="need-error" role="alert" className="mt-4 text-[16px] text-danger">
            {errors.need}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 lg:mt-8">
          <p aria-live="polite" className="text-[16px] leading-6 text-muted">
            {!!(sum.once || sum.monthly) && (
              <span className="block text-[24px] leading-8 tracking-[-0.02em] text-ink tabular-nums">
                From {price(sum.once || sum.monthly)}
                {sum.monthly ? " a month" : ""}
              </span>
            )}
            {talk && <span className="block text-body">{picks.length ? "Plus AI automation" : "AI automation"}, {priceLabel(find("automation")).toLowerCase()}, agreed on a call</span>}
            {scopeNote}
          </p>
          <div className="grid w-full gap-3 sm:w-auto sm:min-w-[300px]">
            <button type="submit" data-main className={PRIMARY}>
              {talk && !picks.length ? "Book a 15-minute call" : "Continue"}
            </button>
            <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center text-[16px] text-muted underline underline-offset-4 hover:text-ink">
              Not sure? Book a 15-minute call
            </a>
          </div>
        </div>
      </form>
    );
  }

  const trap = <input type="text" name="leave_blank" value={blank} onChange={(e) => setBlank(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />;

  const next = [
    ["Check your order", checkout ? `Then pay ${website ? "the first half" : ""} by card`.replace("  ", " ") : "I'll review it, then email you the final price"],
    website ? ["Answer four questions", "Your homepage draft comes within 24 hours of paying"] : ["We start", "I'll email you what I need"],
  ];

  if (order.step === "email")
    return (
      <div ref={at} className={`${WRAP} grid gap-10 pt-10 lg:grid-cols-2 lg:gap-20 lg:pt-20`}>
        <div className="rise">
          <p className="font-mono text-[13px] text-muted">{stepOf(1)}</p>
          <h1 tabIndex={-1} className={`${H1} mt-4`}>
            {website ? "Let's build your website" : "Start your order"} <span className="block text-muted">{website ? "Start with your email" : "Email first"}</span>
          </h1>
          <form onSubmit={giveEmail} noValidate className="mt-8 max-w-md">
            <Field label="Email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={200} value={order.email} onChange={(e) => set({ email: e.target.value })} error={errors.email} />
            {trap}
            <button type="submit" data-main className={`${PRIMARY} mt-4`}>
              Continue
            </button>
            <button type="button" onClick={() => {
                setChosen([...order.picks.filter((p) => !find(p).add), ...(order.talk ? (["automation"] as const) : [])]);
                set({ step: "need", asked: "" });
              }} className="mt-2 inline-flex min-h-11 items-center text-[16px] text-muted underline underline-offset-4 hover:text-ink">
              Change what I need
            </button>
            <p className="mt-3 text-[14px] leading-5 text-muted">
              Nothing to pay on this step. I use your email for this order{reminders ? ", with one reminder if you don't finish" : ""}.{" "}
              <a href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-ink">
                Privacy
              </a>
            </p>
          </form>
          <ol aria-label="What happens next" className="mt-10 max-w-md border-t border-ink/10 lg:mt-14">
            {next.map(([title, line], i) => (
              <li key={title} className="flex gap-5 border-b border-ink/10 py-4 text-[16px] leading-6">
                <span className="font-mono text-[13px] text-muted">{i + 2 + extra}</span>
                <span>
                  {title}
                  <span className="block text-muted">{line}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <Offer picks={order.picks} talk={order.talk} />
      </div>
    );

  const t = totals(order.picks);
  const failed = status === "failed" || status === "busy";
  const summary = [`Hi Chris, I'm ${order.name || "-"}.`, "", `Business: ${order.business || "-"}`, `Order: ${order.picks.map((p) => find(p).title).join(", ")}${order.talk ? ", AI automation" : ""}`, `Email: ${order.email}`].join("\n");
  const words = refundsFor(order.picks);

  return (
    <form ref={at} onSubmit={finish} noValidate className={`${WRAP} grid items-start gap-10 pt-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8 lg:pt-20`}>
      <div className="rise">
        <p className="font-mono text-[13px] text-muted">{stepOf(2)}</p>
        <h1 tabIndex={-1} className={`${H1} mt-4`}>
          Your {place} <span className="block text-muted">{website ? "Two quick choices" : "Check it over"}</span>
        </h1>
        <p className="mt-4 text-[16px] text-muted">
          For <span className="break-all text-ink">{order.email}</span>{" "}
          <button type="button" onClick={() => set({ step: "email" })} className="inline-flex min-h-11 items-center px-1 underline underline-offset-4 hover:text-ink">
            Change
          </button>
        </p>

        {website && (
          <>
            <section aria-label="Speed" className="mt-8 border-t border-ink/10 pt-6">
              <h2 className="text-[20px] leading-7">How fast?</h2>
              <p className="mt-1 text-[16px] leading-6 text-muted">Your homepage draft always comes within 24 hours of paying.</p>
              {rushOpen ? (
                <button type="button" data-main role="switch" name="rush" aria-checked={order.picks.includes("rush")} onClick={() => {
                    setAdded("rush");
                    set({ picks: pick("rush", !order.picks.includes("rush")) });
                  }} className={`mt-4 flex w-full items-start gap-4 rounded-xl p-5 text-left ring-1 ring-inset transition ${order.picks.includes("rush") ? "bg-blue/[0.12] ring-2 ring-blue" : "ring-ink/20 hover:ring-ink/50"}`}>
                  <span aria-hidden="true" className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 ring-1 ring-inset transition ${order.picks.includes("rush") ? "bg-blue ring-blue" : "bg-surface ring-ink/40"}`}>
                    <span className={`h-5 w-5 rounded-full transition ${order.picks.includes("rush") ? "translate-x-5 bg-canvas" : "bg-ink/60"}`} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap justify-between gap-x-4 text-[17px] leading-6">
                      Every page in 24 hours <span className="tabular-nums">From {price(quoted.rush)}</span>
                    </span>
                    <span className="mt-1 block text-[14px] leading-6 text-muted">A first version of the whole site, not just the homepage. The clock starts when you&apos;ve paid and finished your brief. {refunds.rush}</span>
                  </span>
                </button>
              ) : (
                <p className="mt-4 rounded-xl bg-stone p-4 text-[16px] leading-6 text-body">I take one 24-hour rush a day, and today&apos;s is gone.</p>
              )}
            </section>
            <fieldset className="mt-8 border-t border-ink/10 pt-6" aria-describedby={errors.hosting ? "hosting-error" : undefined}>
              <legend className="float-left w-full text-[20px] leading-7">Who hosts it?</legend>
              <div className="clear-both grid gap-3 pt-4">
                {([
                  [true, "Host it for me", `From ${price(quoted.care)} a month`, "Starts at launch. Hosting, updates, fixes and a monthly report. Cancel anytime."],
                  [false, "I'll host it myself", "Nothing monthly", "You get the finished site to put where you like."],
                ] as const).map(([value, title, cost, line]) => (
                  <label key={title} data-main className={`flex cursor-pointer items-start gap-4 rounded-xl p-5 ring-1 ring-inset transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${order.hosting === value ? "bg-blue/[0.12] ring-2 ring-blue" : errors.hosting ? "ring-danger" : "ring-ink/20 hover:ring-ink/50"}`}>
                    <input type="radio" name="hosting" checked={order.hosting === value} onChange={() => {
                        setAdded("hosting");
                        set({ hosting: value, picks: pick("hosting", value) });
                      }} className="mt-1 h-5 w-5 shrink-0 accent-blue outline-none" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap justify-between gap-x-4 text-[17px] leading-6">
                        {title} <span className="tabular-nums">{cost}</span>
                      </span>
                      <span className="mt-1 block text-[14px] leading-6 text-muted">{line}</span>
                    </span>
                  </label>
                ))}
              </div>
              {errors.hosting && (
                <p id="hosting-error" role="alert" className="mt-3 text-[16px] text-danger">
                  {errors.hosting}
                </p>
              )}
            </fieldset>
          </>
        )}
      </div>

      <section data-main aria-label="Your order" className="dark rounded-xl bg-stone p-6 text-ink sm:p-8 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <h2 className="font-mono text-[13px] text-muted">Your order</h2>
        <ul className="mt-5 space-y-2.5 text-[16px] leading-6">
          {lines(order.picks).map((l) => (
            <li key={l.id} className={`flex justify-between gap-4 ${l.id === added ? "lit" : ""}`}>
              <span>{l.name}</span>
              <span className="whitespace-nowrap tabular-nums">
                {checkout ? "" : "From "}
                {price(l.amount)}
                {l.monthly && <span className="text-muted"> a month</span>}
              </span>
            </li>
          ))}
          {order.talk && (
            <li className="flex justify-between gap-4">
              <span>AI automation</span>
              <span className="text-right text-muted">Agreed on a call</span>
            </li>
          )}
        </ul>
        <dl aria-live="polite" className="mt-6 border-t border-ink/10 pt-5 text-[16px] leading-6">
          <div className="flex items-baseline justify-between gap-4">
            <dt>{checkout ? "Due today" : "To start"}</dt>
            <dd className="whitespace-nowrap text-[30px] leading-9 tracking-[-0.02em] tabular-nums">
              <Count value={t.today} from={checkout ? "" : "From "} />
            </dd>
          </div>
          {[
            [t.later, "When it's completed", ""],
            [t.atLaunch, "From launch", " a month"],
            [t.monthly, "Then, until you cancel", " a month"],
          ].map(([n, label, every]) =>
            n ? (
              <div key={label} className="mt-2 flex items-baseline justify-between gap-4 text-muted">
                <dt>{label}</dt>
                <dd className="whitespace-nowrap tabular-nums">
                  {checkout ? "" : "From "}
                  {price(n as number)}
                  {every}
                </dd>
              </div>
            ) : null,
          )}
        </dl>

        {!checkout && (
          <div className="mt-6 grid gap-4 border-t border-ink/10 pt-5">
            <Field label="Your name" name="name" autoComplete="name" maxLength={100} value={order.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} />
            <Field label="Business name" name="business" autoComplete="organization" maxLength={120} value={order.business} onChange={(e) => set({ business: e.target.value })} error={errors.business} />
            {trap}
          </div>
        )}
        {errors.rush && (
          <p role="alert" className="mt-6 rounded-xl bg-surface p-4 text-[16px] leading-6">
            {errors.rush}
          </p>
        )}
        {failed && (
          <div role="alert" className="mt-6 rounded-xl bg-surface p-4 text-[16px] leading-6">
            <p>{checkout ? "Payment didn't open, and nothing was taken. Try again, or send it to me." : status === "busy" ? "That's a few in a row, so this one wasn't sent. Send it to me directly." : "That didn't send, so I haven't got your order yet. Try again, or send it to me directly."}</p>
            <p className="mt-2 flex flex-wrap gap-x-5">
              <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                Send on WhatsApp
              </a>
              <a href={mailto("My order", summary)} className="inline-flex min-h-11 items-center underline underline-offset-4">
                Send by email
              </a>
            </p>
          </div>
        )}
        <button type="submit" data-main disabled={status === "working"} className={`${PRIMARY} mt-6`}>
          {status === "working" ? (checkout ? "Opening…" : "Sending…") : failed ? "Try again" : checkout ? `Pay ${price(t.today)}` : "Send my order"}
        </button>
        <p className="mt-4 text-[14px] leading-5 text-muted">
          {checkout ? "Paid securely with Stripe, in US dollars. Card fees included." : `Nothing to pay now. I'll review your scope of work, then email you the final price and a link to pay. Prices are in US dollars, card fees included.`} {words}{" "}
          {t.monthly ? `Renews every month until you cancel: log in or email ${site.email}.` : ""}{" "}
          {website || order.picks.includes("seo") ? "Nobody can guarantee a place on Google or in an AI answer." : ""}
        </p>
      </section>

      {(website || order.picks[0] === "retainer") && (
        <section className="border-t border-ink/10 pt-6">
          <h2 className="text-[20px] leading-7">What you get</h2>
          <ul className="mt-4 grid gap-x-8 gap-y-3 text-[16px] leading-6 text-body sm:grid-cols-2">
            {(website ? websiteIncludes : retainerIncludes).map((x) => (
              <li key={x} className="flex gap-3">
                <Tick /> {x}
              </li>
            ))}
          </ul>
        </section>
      )}
    </form>
  );
}

const Check = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4">
    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const refundsFor = (picks: ServiceId[]) => (picks.includes("retainer") ? refunds.retainer : picks.includes("website") ? refunds.website : refunds.other);

// What they're ordering, beside the email, so the price is never a surprise later.
function Offer({ picks, talk }: { picks: ServiceId[]; talk?: boolean }) {
  const website = picks.includes("website");
  const list = website ? websiteIncludes : picks.includes("retainer") ? retainerIncludes : [];
  const main = services.find((s) => picks.includes(s.id) && !s.add);
  return (
    <section aria-label="What you're ordering" className="dark glint relative rounded-xl bg-stone p-6 text-ink sm:p-8">
      {main && (
        <div className="mb-6 max-lg:hidden">
          {main.id === "retainer" ? <ShopPicture n={7} /> : website ? <WebsiteWide /> : serviceArt[main.id]}
          <p className="-mt-5 flex justify-end gap-2.5">
            <Marks ids={main.logos} className="h-5 w-5" />
          </p>
        </div>
      )}
      <ul className="space-y-4">
        {services
          .filter((s) => picks.includes(s.id))
          .map((s) => (
            <li key={s.id}>
              <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className={s.add ? "text-[17px]" : "text-[24px] leading-8"}>{s.title}</span>
                <span className={`tabular-nums ${s.add ? "text-[17px]" : "text-[24px] leading-8"}`}>{priceLabel(s)}</span>
              </span>
              <span className="mt-1 block text-[14px] leading-6 text-muted">{s.half ? "Half now, half when it's completed" : s.line}</span>
            </li>
          ))}
        {talk && (
          <li>
            <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-[24px] leading-8">
              AI automation <span className="tabular-nums">{priceLabel(find("automation"))}</span>
            </span>
            <span className="mt-1 block text-[14px] leading-6 text-muted">Not in this order yet. We agree it on a call.</span>
          </li>
        )}
      </ul>
      {list.length > 0 && (
        <ul className="mt-6 grid gap-3 border-t border-ink/10 pt-6 text-[16px] leading-6">
          {list.map((x) => (
            <li key={x} className="flex gap-3">
              <Tick /> {x}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function Field({ label, error, hint, name, ...props }: { label: string; error?: string; hint?: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const notes = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={name} className="text-[16px]">
        {label}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="text-[14px] leading-5 text-muted">
          {hint}
        </p>
      )}
      <input id={name} name={name} aria-invalid={!!error} aria-describedby={notes || undefined} className={`${INPUT} ${error ? "!ring-danger" : ""}`} {...props} />
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1.5 text-[14px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

