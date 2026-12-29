"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Tick } from "@/components/tick";
import { bundles, contact, disciplines, services, slug } from "@/content/site";
import { basketLines, basketTotals, bundleFrom, findBundle, findService, gbp, onceFrom, priceLabel } from "@/lib/basket";
import { EMPTIED, keep, kept, type Kept } from "@/lib/kept-basket";
import { track } from "@/lib/track";

// The menu follows the services page: the same six headings, in the same order.
const groups = disciplines.map((d) => ({ id: d.id, category: d.name, items: services.filter((s) => (d.categories as readonly string[]).includes(s.category)) }));

// The basket, one service per row on every screen: tick what you want (or pick a bundle) and the
// total adds up beside the list. Then send a request; or, once checkout is on, pay online for anything
// that doesn't start with one (see `request` in content/site.ts). Links can fill the basket: /pricing?bundle=get-leads or ?add=local-seo,aeo.
export function Catalogue({ checkout: checkoutOn }: { checkout: boolean }) {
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
  }, [selected, bundleId]);

  const lines = basketLines(selected, bundleId);
  const { today, monthly } = basketTotals(lines);
  const chosen = Array.from(new Set([...(bundle?.includes ?? []), ...selected]));
  const hasWebsite = chosen.includes("Website build");
  const checkout = checkoutOn && !chosen.some((t) => findService(t)?.request);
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
        body: JSON.stringify({ items: selected, bundle: bundleId }),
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

  // A link to one part of the menu (/pricing#ai) unfolds it on phones.
  useEffect(() => {
    const g = groups.find((x) => `#${x.id}` === location.hash);
    if (!g) return;
    setOpen((cur) => [...cur, g.category]);
    requestAnimationFrame(() => document.getElementById(g.id)?.scrollIntoView());
  }, []);

  // The floating bar on phones steps aside once the basket card is on screen, and stays aside below it.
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

  const oneOff = checkout ? today : today - monthly;

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-16 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Bundles: several services for less than their parts. */}
          <section aria-labelledby="bundles">
            <h2 id="bundles" className="t-lg">Bundles</h2>
            <ul className="mt-6">
              {bundles.map((b) => {
                const on = b.id === bundleId;
                const inner = (
                  <>
                    <span className="min-w-0">
                      <span className="t-md block font-medium">{b.name}</span>
                      <span className={`mt-1 block max-w-[48ch] ${on ? "text-room/80" : "text-body"}`}>{b.blurb}</span>
                    </span>
                    <span className="tabular-nums sm:text-right">
                      <span className="t-md block font-medium">
                        {b.call ? "From " : ""}
                        {gbp(b.monthly)} a month
                      </span>
                      <span className={`block ${on ? "text-room/80" : "text-body"}`}>
                        {b.call || bundleFrom(b) ? "after from " : "after "}
                        {gbp(b.once)} setup
                      </span>
                      <span className={`mt-2 inline-flex items-center gap-2 font-medium ${on ? "text-lamp" : "underline decoration-ink/30 underline-offset-4 group-hover:decoration-ink"}`}>
                        {b.call ? "Book a call" : on ? "Chosen" : `Choose ${b.name}`}
                      </span>
                    </span>
                  </>
                );
                const row = "group grid w-full gap-x-8 gap-y-4 py-5 text-left transition-[background-color,color,padding] duration-300 sm:grid-cols-[1fr_auto]";
                return (
                  <li key={b.id} className="rule last:border-b">
                    {b.call ? (
                      <a href={contact.calUrl} className={row}>{inner}</a>
                    ) : (
                      <button type="button" aria-pressed={on} onClick={() => pickBundle(b.id)} className={`${row} ${on ? "bg-ink px-5 text-room" : ""}`}>
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {groups.map((g) => {
            const picked = g.items.filter((s) => chosen.includes(s.title)).length;
            const isOpen = open.includes(g.category);
            return (
              <section key={g.id} id={g.id} aria-label={g.category} className="mt-6 lg:mt-20">
                {/* Folds on phones; on desktop everything is open. */}
                <h2 className="t-lg max-lg:hidden">{g.category}</h2>
                <h2 className="lg:hidden">
                  <button type="button" onClick={() => fold(g.category)} aria-expanded={isOpen} className="flex min-h-14 w-full items-center justify-between gap-4 text-left">
                    <span className="t-lg">{g.category}</span>
                    <span className="flex items-center gap-4 text-muted">
                      {picked > 0 && <span className="whitespace-nowrap">{picked} chosen</span>}
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0">
                        <path d="M1 8h14" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M8 1v14" stroke="currentColor" strokeWidth="1.5" className={`origin-center transition-transform duration-300 ${isOpen ? "scale-y-0" : ""}`} />
                      </svg>
                    </span>
                  </button>
                </h2>
                <ul className={`fold lg:mt-6 ${isOpen ? "" : "max-lg:hidden"}`}>
                  {g.items.map((s) => {
                    const covered = inBundle(s.title);
                    const on = covered || selected.includes(s.title);
                    const inner = (
                      <>
                        <span className="flex min-w-0 gap-4">
                          {s.call ? null : <Tick on={on} />}
                          <span className="min-w-0">
                            <span className="block font-medium">{s.title}</span>
                            <span className="block text-body">{s.body}</span>
                          </span>
                        </span>
                        <span className="tabular-nums max-sm:pl-9 sm:text-right">
                          <span className={covered ? "text-muted" : ""}>{covered ? `In ${bundle!.name}` : priceLabel(s)}</span>
                          {s.call && <span className="link block">Book a call</span>}
                        </span>
                      </>
                    );
                    const row = "grid w-full gap-x-8 gap-y-1 py-3.5 text-left sm:grid-cols-[1fr_auto]";
                    return (
                      <li key={s.title} className="rule last:border-b">
                        {s.call ? (
                          <a href={contact.calUrl} className={`${row} sm:pl-9`}>{inner}</a>
                        ) : (
                          <button type="button" role="checkbox" aria-checked={on} aria-disabled={covered} onClick={() => !covered && toggle(s.title)} className={`${row} ${covered ? "cursor-default" : ""}`}>
                            {inner}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>

        {/* What you've chosen: under the menu on phones, beside it on desktop. */}
        <aside id="basket" ref={card} aria-label="What you've chosen" className="dusk -mx-5 px-5 py-8 sm:mx-0 sm:px-8 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <h2 className="t-md font-medium">What you&apos;ve chosen</h2>
          {lines.length ? (
            <ul className="mt-5">
              {lines.map((l) => (
                <li key={`${l.name}-${l.monthly}`} className="rule flex justify-between gap-4 py-2.5 last:border-b">
                  <span className="min-w-0">{l.name}</span>
                  <span className="whitespace-nowrap tabular-nums text-body">
                    {l.from ? "From " : ""}
                    {gbp(l.amount)}
                    {l.monthly ? "/mo" : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-body">Nothing yet. Pick a bundle, or tap anything on the menu.</p>
          )}
          {lines.length > 0 && (
            <dl className="mt-6">
              {(oneOff > 0 || !monthly) && (
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-body">{checkout ? "Due today" : "One-off"}</dt>
                  <dd className="t-lg tabular-nums">{onceFrom(lines) ? "From " : ""}{gbp(oneOff)}</dd>
                </div>
              )}
              {monthly > 0 && (
                <div className="mt-1 flex items-baseline justify-between gap-4">
                  <dt className="text-body">{checkout ? "Then monthly" : "Monthly"}</dt>
                  <dd className={`tabular-nums ${oneOff > 0 ? "t-md" : "t-lg"}`}>{gbp(monthly)}</dd>
                </div>
              )}
            </dl>
          )}

          {checkout && lines.length > 0 ? (
            <>
              <button type="button" onClick={pay} disabled={status === "sending"} className="btn btn-lamp mt-6 w-full">
                {status === "sending" ? "Opening checkout…" : "Pay with Stripe"}
              </button>
              {status === "error" && <p role="alert" className="mt-3 text-danger">Checkout didn&apos;t open. Try again, or send a request below.</p>}
              <p className="mt-3 text-[14px] leading-5 text-body">Today covers one-off items and your first month. Monthly services renew until you cancel. No VAT to add.</p>
              <Link href={request} className="btn btn-line mt-4 w-full">
                Send a request instead
              </Link>
            </>
          ) : chosen.length > 0 ? (
            <>
              <Link href={request} className="btn btn-lamp mt-6 w-full">
                {requestLabel}
              </Link>
              <p className="mt-3 text-[14px] leading-5 text-body">
                {hasWebsite ? "No payment now. You pay once you've approved your homepage draft." : "No payment now. I'll email you with the price and the next step."} No VAT to add.
              </p>
            </>
          ) : null}
        </aside>
      </div>

      {/* Phones: the total and the next step stay in reach while you scroll. */}
      <div
        className={`dusk fixed inset-x-0 bottom-0 z-10 px-5 py-3 transition-[transform,visibility] duration-300 lg:hidden ${showBar ? "visible translate-y-0" : "invisible translate-y-full"}`}
        aria-hidden={!showBar}
        data-bar={showBar ? "on" : "off"}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="min-w-0 leading-5">
            <span className="block font-medium tabular-nums">{checkout && status === "error" ? "Checkout didn't open" : checkout ? `${gbp(today)} today` : today > monthly ? `${onceFrom(lines) ? "From " : ""}${gbp(today - monthly)} one-off` : `${gbp(monthly)} a month`}</span>
            {monthly > 0 && (checkout || today > monthly) && <span className="block tabular-nums text-body">then {gbp(monthly)} a month</span>}
          </p>
          {checkout ? (
            <button type="button" onClick={pay} tabIndex={showBar ? 0 : -1} disabled={status === "sending"} className="btn btn-lamp">
              {status === "sending" ? "Opening…" : status === "error" ? "Try again" : "Pay with Stripe"}
            </button>
          ) : (
            <Link href={request} tabIndex={showBar ? 0 : -1} className="btn btn-lamp">
              {requestLabel}
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
