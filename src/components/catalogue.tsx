"use client";

import { EMPTIED, keep, kept, type Kept } from "@/lib/kept-basket";
import { useEffect, useRef, useState } from "react";
import { CurrencySwitch, useCurrency } from "@/components/currency";
import { LogoStack } from "@/components/logos";
import { bundles, contact, services, slug } from "@/content/site";
import { basketLines, basketTotals, bundleFrom, findBundle, onceFrom, priceIn, priceLabel, startsWithRequest, price } from "@/lib/basket";
import { currencyName } from "@/lib/currency";
import { track } from "@/lib/track";

const groups = Array.from(new Set(services.map((s) => s.category))).map((category) => ({
  category,
  items: services.filter((s) => s.category === category),
}));

function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${on ? "bg-ink text-canvas" : "ring-1 ring-inset ring-ink/20"}`}
    >
      {on && (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
          <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

// The basket, one service per row on every screen: tick what you want (or pick a bundle) and the
// total adds up beside the list. Then send a request; or, once checkout is on, pay online for anything
// that doesn't start with one (see `request` in content/site.ts). Links can fill the basket: /services?bundle=launch or ?add=ai-plan,connect-a-tool.
export function Catalogue({ checkout: checkoutOn }: { checkout: boolean }) {
  const currency = useCurrency();
  const [selected, setSelected] = useState<string[]>(["Website build"]);
  const [bundleId, setBundleId] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const opening = useRef<AbortController | null>(null);
  const leaving = useRef(false);
  // On phones the groups fold away, except the first; on desktop they're always open.
  const [open, setOpen] = useState<string[]>([groups[0].category]);
  const fold = (category: string) => setOpen((cur) => (cur.includes(category) ? cur.filter((c) => c !== category) : [...cur, category]));

  const bundle = findBundle(bundleId);
  const inBundle = (title: string) => !!bundle && bundle.includes.includes(title);
  const toggle = (title: string) => {
    setTouched(true);
    setSelected((cur) => (cur.includes(title) ? cur.filter((t) => t !== title) : [...cur, title]));
  };
  const pickBundle = (id: string) => {
    setTouched(true);
    setBundleId((cur) => (cur === id ? null : id));
  };

  // Fill the basket from the link, and let "Add" buttons elsewhere on the page tick their service.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const add = (q.get("add") ?? "").split(",").filter(Boolean);
    const picked = services.filter((s) => add.includes(slug(s.title)) && !s.call).map((s) => s.title);
    const linked = findBundle(q.get("bundle"));
    const bundled = linked && !linked.call ? linked.id : null;
    // A link adds to what was already chosen. "Website build" ticked by default doesn't count as chosen.
    const before = kept();
    const mine = before?.touched ? before : null;
    const start: Kept | null =
      picked.length || bundled ? { selected: Array.from(new Set([...(mine?.selected ?? []), ...picked])), bundle: bundled ?? mine?.bundle ?? null, touched: true } : before;
    if (start) {
      setSelected(start.selected);
      setBundleId(start.bundle);
      setTouched(!!start.touched);
      keep(start);
      // The link has done its job. Left in place, a refresh would undo later changes.
      if (picked.length || bundled) history.replaceState(null, "", location.pathname + location.hash);
    }
    setLoaded(true);
    // Back from Stripe, the browser can show this page as it was left, mid "Opening checkout…".
    // If that basket has since been paid for or sent, it's empty now.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      leaving.current = false;
      setStatus("idle");
      const now = kept();
      setSelected(now?.selected ?? []);
      setBundleId(now?.bundle ?? null);
      setTouched(!!now?.touched);
    };
    window.addEventListener("pageshow", onShow);
    const onClick = (e: MouseEvent) => {
      const pick = (e.target as Element | null)?.closest?.("[data-pick]")?.getAttribute("data-pick");
      if (!pick) return;
      setTouched(true);
      setSelected((cur) => (cur.includes(pick) ? cur : [...cur, pick]));
    };
    document.addEventListener("click", onClick);
    const onEmptied = () => {
      setSelected([]);
      setBundleId(null);
      setTouched(false);
    };
    window.addEventListener(EMPTIED, onEmptied);
    return () => {
      window.removeEventListener(EMPTIED, onEmptied);
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
  useEffect(() => {
    if (loaded) keep({ selected, bundle: bundleId, touched });
  }, [loaded, selected, bundleId, touched]);
  // A failed checkout is old news once the basket changes, and one still opening is for the wrong things.
  useEffect(() => {
    opening.current?.abort();
    // Stripe's page may already be on its way, for the old basket.
    if (leaving.current) window.stop();
    leaving.current = false;
    setStatus("idle");
  }, [selected, bundleId, currency]);

  const code = currency.toUpperCase();
  const lines = basketLines(selected, bundleId, currency);
  const { once, today, monthly, monthlyNow } = basketTotals(lines);
  const chosen = Array.from(new Set([...(bundle?.includes ?? []), ...selected]));
  const hasWebsite = chosen.includes("Website build");
  const checkout = checkoutOn && !startsWithRequest(selected, bundleId);
  const request = `/start?services=${encodeURIComponent(chosen.join("|"))}${bundleId ? `&bundle=${bundleId}` : ""}`;
  const requestLabel = hasWebsite ? "Build my website" : "Send my request";

  async function pay() {
    setStatus("sending");
    opening.current?.abort();
    const mine = (opening.current = new AbortController());
    let slow = false;
    const timer = setTimeout(() => {
      slow = true;
      mine.abort();
    }, 20_000);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: selected, bundle: bundleId, currency }),
        signal: mine.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (mine.signal.aborted) return;
      if (res.ok && data.url) {
        track("checkout_opened");
        clearTimeout(timer);
        leaving.current = true;
        window.location.href = data.url;
        return;
      }
    } catch {}
    clearTimeout(timer);
    if (slow || !mine.signal.aborted) setStatus("error");
  }

  // The floating bar on phones steps aside once the basket card is on screen, and stays away below it.
  const card = useRef<HTMLElement>(null);
  const [atCard, setAtCard] = useState(false);
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setAtCard(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const showBar = touched && lines.length > 0 && !atCard;

  return (
    <>
      {/* Packages: what most businesses start with. */}
      <div className="mb-10 grid grid-cols-[minmax(0,1fr)] gap-3 lg:mb-14 lg:grid-cols-2">
        {bundles.map((b) => {
          const on = b.id === bundleId;
          return (
            <div key={b.id} className={`flex flex-col rounded-xl p-5 transition sm:p-6 ${on ? "bg-ink text-canvas" : "bg-stone ring-[0.5px] ring-ink/10"}`}>
              <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[17px]">
                {b.name}
              </p>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[32px] leading-none tracking-[-0.02em]">
                  {bundleFrom(b) ? "From " : ""}
                  {price(priceIn(b, currency).once!, currency)}
                </span>
                <span className={`text-[15px] ${on ? "text-canvas/70" : "text-muted"}`}>{b.monthly ? `then ${price(priceIn(b, currency).monthly!, currency)} a month` : "one-off"}</span>
              </p>
              <p className={`mt-3 text-[15px] leading-[22px] ${on ? "text-canvas/80" : "text-body"}`}>{b.blurb}</p>
              <div className="mt-auto pt-6">
                {b.call ? (
                  <a
                    href={contact.calUrl}
                    className="inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full bg-card px-5 text-[16px] text-ink shadow-[0_0_0_0.5px_rgb(var(--ink)/0.2)] hover:bg-surface"
                  >
                    Book a call
                  </a>
                ) : (
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => pickBundle(b.id)}
                    className={`inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-full px-5 text-[16px] transition ${
                      on ? "bg-canvas text-ink hover:bg-canvas/90" : "bg-card text-ink shadow-[0_0_0_0.5px_rgb(var(--ink)/0.2)] hover:bg-surface"
                    }`}
                  >
                    {on ? "✓ In your basket" : `Choose ${b.name}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <div>
          {groups.map((g) => {
            const ticked = g.items.filter((s) => chosen.includes(s.title)).length;
            const heading = (
              <>
                <span className="whitespace-nowrap text-[15px] font-medium">{g.category}</span>
                <span className="whitespace-nowrap text-sm text-muted max-sm:hidden">
                  {ticked || g.items.length}
                  {ticked ? " ticked" : ""}
                </span>
              </>
            );
            return (
            <section key={g.category} aria-label={g.category} className="mb-6 lg:mb-10">
              {/* A button that folds the group on phones; a plain heading on desktop, where nothing folds. */}
              <h3 className="lg:hidden">
                <button type="button" onClick={() => fold(g.category)} aria-expanded={open.includes(g.category)} className="flex min-h-11 w-full items-center gap-3 px-1 text-left">
                  {heading}
                  <svg viewBox="0 0 16 16" aria-hidden="true" className={`ml-auto h-4 w-4 text-muted transition ${open.includes(g.category) ? "rotate-180" : ""}`}>
                    <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </h3>
              <h3 className="hidden items-center gap-3 px-1 lg:flex">{heading}</h3>
              <ul className={`mt-3 divide-y divide-ink/[0.06] overflow-hidden rounded-xl bg-card ring-[0.5px] ring-ink/10 fold ${open.includes(g.category) ? "" : "max-lg:hidden"}`}>
                {g.items.map((s) => {
                  const covered = inBundle(s.title);
                  const on = covered || selected.includes(s.title);
                  const label = covered ? "In your package" : priceLabel(s, currency);
                  const text = (
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="min-w-0 text-[16px] font-medium">{s.title}</span>
                        {s.logos && (
                          <span className="hidden shrink-0 sm:inline-flex">
                            <LogoStack ids={s.logos} max={3} />
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-body sm:text-[14px]">{s.body}</span>
                      <span className="mt-2 flex items-center gap-3 sm:hidden">
                        <span className="min-w-0 text-[14px] tabular-nums">{label}</span>
                        {s.logos && (
                          <span className="shrink-0">
                            <LogoStack ids={s.logos} max={3} />
                          </span>
                        )}
                      </span>
                    </span>
                  );
                  // In a bundle, the usual price is struck through to show what the bundle saves.
                  const side = (
                    <span className={`hidden shrink-0 whitespace-nowrap text-[14px] tabular-nums sm:inline ${covered ? "text-muted line-through decoration-ink/30" : ""}`}>
                      {priceLabel(s, currency)}
                    </span>
                  );
                  if (s.call) {
                    return (
                      <li key={s.title}>
                        <a href={contact.calUrl} className="flex w-full items-center gap-4 px-4 py-4 text-left transition hover:bg-surface sm:px-5">
                          <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted ring-1 ring-inset ring-ink/10">
                            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
                              <path d="M5.5 2.5 4 2.5C3 2.5 2.4 3.4 2.6 4.4c.8 4.4 4.6 8.2 9 9 1 .2 1.9-.4 1.9-1.4v-1.5l-2.6-1-1.3 1.3c-1.6-.8-2.9-2.1-3.7-3.7L7.2 5.8 5.5 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                            </svg>
                          </span>
                          {text}
                          {side}
                          <span className="hidden h-8 shrink-0 items-center whitespace-nowrap rounded-full bg-surface px-3.5 text-[13px] sm:inline-flex">Book a call</span>
                        </a>
                      </li>
                    );
                  }
                  return (
                    <li key={s.title}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        aria-disabled={covered}
                        onClick={() => !covered && toggle(s.title)}
                        className={`flex w-full items-center gap-4 px-4 py-4 text-left transition sm:px-5 ${on ? "bg-stone/70" : "hover:bg-surface"} ${covered ? "cursor-default" : ""}`}
                      >
                        <Tick on={on} />
                        {text}
                        {side}
                        <span
                          aria-hidden="true"
                          className={`hidden h-8 shrink-0 items-center whitespace-nowrap rounded-full px-3.5 text-[13px] transition sm:inline-flex ${
                            on ? "bg-ink text-canvas" : "bg-surface text-ink"
                          }`}
                        >
                          {covered ? "In package" : on ? "Added" : "+ Add"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
            );
          })}
        </div>

        {/* The basket: under the list on phones, a sticky card beside it on desktop. */}
        <aside id="basket" ref={card} className="rounded-xl bg-stone p-6 lg:sticky lg:top-24 lg:self-start">
          <div className="-my-3 flex items-center justify-between">
            <p className="text-[14px] text-muted">Your basket</p>
            <CurrencySwitch className="-mr-3" />
          </div>
          {lines.length ? (
            <ul className="mt-3 text-[15px] [&>li]:border-b [&>li]:border-dotted [&>li]:border-ink/15 [&>li]:py-2">
              {lines.map((l) => (
                <li key={`${l.name}-${l.monthly}`} className="flex justify-between gap-3">
                  <span className="min-w-0">{l.name}</span>
                  <span className="whitespace-nowrap tabular-nums text-body">
                    {l.from ? "From " : ""}
                    {price(l.amount, currency)}
                    {l.monthly ? "/mo" : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[15px] text-body">Nothing yet. Pick a package, or tick the services you want.</p>
          )}
          <p className="mt-5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-[15px] text-muted">{checkout ? `Due today, ${code}` : `One-off, ${code}`}</span>
            <span className="text-[30px] leading-none tracking-[-0.02em] tabular-nums sm:text-[36px]">{onceFrom(lines) && !checkout ? "From " : ""}{price(checkout ? today : once, currency)}</span>
          </p>
          {checkout && once > today - monthlyNow && (
            <p className="mt-2 flex items-baseline justify-between gap-3 whitespace-nowrap">
              <span className="text-[15px] text-muted">When completed, {code}</span>
              <span className="text-[20px] tabular-nums">{price(once - (today - monthlyNow), currency)}</span>
            </p>
          )}
          {monthly > 0 && (
            <p className="mt-2 flex items-baseline justify-between gap-3 whitespace-nowrap">
              <span className="text-[15px] text-muted">{checkout ? (hasWebsite ? `Monthly from launch, ${code}` : `Then monthly, ${code}`) : `Monthly, ${code}`}</span>
              <span className="text-[20px] tabular-nums">{price(monthly, currency)}</span>
            </p>
          )}

          {checkout ? (
            <>
              <button
                type="button"
                onClick={pay}
                disabled={!lines.length || status === "sending"}
                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-ink px-5 text-[16px] text-canvas transition hover:bg-ink/80 disabled:cursor-not-allowed disabled:opacity-30"
              >
                {status === "sending" ? "Opening checkout…" : "Checkout"}
              </button>
              {status === "error" && <p role="alert" className="mt-3 text-[14px] text-danger">Checkout didn&apos;t open. Try again, or send a request below.</p>}
              <p className="mt-3 text-center text-[13px] leading-5 text-muted">{hasWebsite ? "Today covers half of your website. The rest is due when it's completed, and monthly from launch. " : monthlyNow > 0 && "Today covers one-off items and your first month. Monthly services renew until you cancel. "}Secure payment by Stripe, in {currencyName[currency]}.</p>
              <a
                href={request}
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-card px-5 text-[16px] shadow-[0_0_0_0.5px_rgb(var(--ink)/0.2)] hover:bg-surface"
              >
                Send a request instead
              </a>
            </>
          ) : (
            <>
              {chosen.length ? (
                <>
                  <a href={request} className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-ink px-5 text-[16px] text-canvas hover:bg-ink/80">
                    {requestLabel}
                  </a>
                  <p className="mt-3 text-center text-[14px] leading-5 text-muted">
                    {hasWebsite ? "Half to start, half when it's completed. I'll email you a link to pay the first half." : "I'll email you with the price and the next step."}
                  </p>
                </>
              ) : (
                <p className="mt-6 text-[14px] text-muted">Your total and the next step show here.</p>
              )}
            </>
          )}
        </aside>
      </div>

      {/* Phones: the totals and the next step stay in reach while you scroll. */}
      <div
        className={`fixed inset-x-0 bottom-0 z-10 p-4 transition-[transform,visibility] duration-300 motion-reduce:transition-none lg:hidden ${showBar ? "visible translate-y-0" : "invisible translate-y-[150%]"}`}
        aria-hidden={!showBar}
        data-bar={showBar ? "on" : "off"}
      >
        <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-full bg-card/90 py-2 pl-5 pr-2 max-[399px]:flex-col max-[399px]:items-stretch max-[399px]:gap-2 max-[399px]:rounded-3xl max-[399px]:p-3 max-[399px]:text-center shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_12px_32px_rgba(78,50,23,0.12)] backdrop-blur-md">
          <p className="min-w-0 whitespace-nowrap text-[13px] leading-4 text-body">
            <span className="block text-[15px] tabular-nums text-ink">{checkout && status === "error" ? "Checkout didn't open" : checkout ? `${price(today, currency)} today` : once > 0 ? `${onceFrom(lines) ? "From " : ""}${price(once, currency)} one-off` : `${price(monthly, currency)} a month`}</span>
            {monthly > 0 && (checkout || once > 0) && <span className="block tabular-nums">then {price(monthly, currency)}/mo</span>}
          </p>
          {checkout ? (
            <button
              type="button"
              onClick={pay}
              tabIndex={showBar ? 0 : -1}
              disabled={status === "sending"}
              className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-ink px-5 text-[15px] text-canvas hover:bg-ink/80 disabled:opacity-50"
            >
              {status === "sending" ? "Opening…" : status === "error" ? "Try again" : "Checkout"}
            </button>
          ) : (
            <a href={request} tabIndex={showBar ? 0 : -1} className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-ink px-5 text-[15px] text-canvas hover:bg-ink/80">
              {requestLabel}
            </a>
          )}
        </div>
      </div>
    </>
  );
}
