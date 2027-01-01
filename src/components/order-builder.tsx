"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { Count } from "@/components/count";
import { Lines } from "@/components/flow";
import { Marks } from "@/components/logos";
import { Tick } from "@/components/ui";
import { scopeNote, inWebsite, services, type Service, type ServiceId } from "@/content/site";
import { find, priceLabel, startLink, tidy, totals } from "@/lib/basket";
import { price } from "@/lib/currency";
import { track } from "@/lib/track";

const ROW = 124;
// Bought another way, so these lead to their own page instead of the order.
const elsewhere: Partial<Record<ServiceId, string>> = { automation: "/ai", retainer: "/pricing#retainer" };
const HEIGHT = ROW * services.length;

// Order from the menu: pick services on the left, and a line runs from each into the order on the right.
export function OrderBuilder({ checkout }: { checkout: boolean }) {
  const [picked, setPicked] = useState<ServiceId[]>(["website"]);
  const [added, setAdded] = useState<ServiceId>();
  const box = useRef<HTMLElement>(null);
  const [atOrder, setAtOrder] = useState(false);
  // The running total gives way once the order itself is on screen.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setAtOrder(e.isIntersecting || e.boundingClientRect.top < 0));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  const hasWebsite = picked.includes("website");
  const order = tidy(picked);
  const { once, atLaunch } = totals(order);

  // The rush and the hosting go with a website: picking one adds it, and dropping the website drops them.
  const toggle = (s: Service) => {
    setAdded(s.id);
    track("price_changed", { service: s.id });
    setPicked((p) => {
      if (!p.includes(s.id)) return s.add && !p.includes("website") ? [...p, "website", s.id] : [...p, s.id];
      return p.filter((id) => id !== s.id && !(s.id === "website" && find(id).add));
    });
  };

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_120px_400px]">
      <div>
        <ul className="border-t border-ink/10" aria-label="Services">
          {services.map((s) => {
            const included = hasWebsite && inWebsite.includes(s.id);
            const on = included || picked.includes(s.id);
            const page = elsewhere[s.id];
            const cell = "group flex h-full w-full scroll-mb-20 items-center gap-4 py-4 text-left";
            const words = (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] leading-6 sm:text-[20px] sm:leading-7">{s.title}</span>
                  <span className="hidden text-[14px] leading-5 text-muted sm:block">{included ? "Part of every new website." : s.line}</span>
                  {s.logos.length > 0 && (
                    <span className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      <Marks ids={s.logos} className="h-[18px] w-[18px]" />
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-right text-[16px] leading-6 tabular-nums sm:text-[17px]">
                  {included ? (
                    <span className="text-muted">Included</span>
                  ) : s.monthly !== undefined ? (
                    <>
                      From {price(s.monthly)}
                      <span className="block text-[14px] leading-5 text-muted">a month</span>
                    </>
                  ) : (
                    priceLabel(s)
                  )}
                </span>
              </>
            );
            return (
              <li key={s.id} className="border-b border-ink/10 lg:h-[124px]">
                {page ? (
                  <a href={page} className={cell}>
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center text-muted transition group-hover:translate-x-0.5 group-hover:text-ink">
                      →
                    </span>
                    {words}
                  </a>
                ) : (
                  <button type="button" aria-pressed={on} disabled={included} onClick={() => toggle(s)} className={cell}>
                    <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${on ? "border-ink bg-ink text-canvas" : "border-ink/30 group-hover:border-ink"}`}>
                      {on && (
                        <span className="-mt-1">
                          <Tick />
                        </span>
                      )}
                    </span>
                    {words}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {/* On a phone the running total is a solid bar along the bottom edge, so a service is either clear of it or below the screen, never half under it. The order itself is what gets read out. */}
        {order.length > 0 && (
          <a
            href="#order"
            aria-hidden="true"
            tabIndex={-1}
            data-main={atOrder ? undefined : ""}
            className={`dark sticky bottom-0 z-10 -mx-5 -mb-16 mt-6 flex h-16 items-center justify-between border-t border-ink/10 bg-surface px-5 text-ink lg:hidden ${atOrder ? "invisible" : ""}`}
          >
            <span className="text-[16px] text-muted">Total</span>
            <Count value={once} from="From " className="text-[20px] tabular-nums tracking-[-0.01em]" />
          </a>
        )}
      </div>

      <svg viewBox={`0 0 120 ${HEIGHT}`} width={120} height={HEIGHT} aria-hidden="true" className="hidden lg:block">
        {services.map((s, i) => {
          if (!order.includes(s.id)) return null;
          const y = ROW * i + ROW / 2;
          const mid = HEIGHT / 2;
          return <Lines key={s.id} delay={0} paths={[`M8 ${y}C72 ${y} 48 ${mid} 120 ${mid + 0.01}`]} />;
        })}
      </svg>

      <section ref={box} id="order" aria-label="Your order" className="dark glint relative z-10 mt-6 flex scroll-mt-24 flex-col rounded-xl bg-stone p-6 text-ink sm:p-8 lg:mt-0 lg:min-h-[420px] lg:self-center">
        <h2 className="font-mono text-[13px] text-muted">Your order</h2>
        <ul className="mt-6 space-y-3 text-[17px] leading-7">
          {order.map((id) => (
            <li key={id} className={id === added ? "lit" : ""}>
              {find(id).title}
              {id === "website" && <span className="block text-[14px] leading-6 text-muted">{find(id).line}</span>}
            </li>
          ))}
          {!order.length && <li className="text-muted">Pick a service to start.</li>}
        </ul>
        <div className="mt-10 lg:mt-auto lg:pt-10" aria-live="polite">
          {order.length > 0 && (
            <div className="border-t border-ink/10 pt-5">
              <p className="flex items-baseline justify-between gap-4">
                <span className="text-[16px] text-muted">Total</span>
                <Count value={once} from="From " className="whitespace-nowrap text-[30px] tabular-nums tracking-[-0.01em] sm:text-[36px]" />
              </p>
              {atLaunch > 0 && <p className="mt-1 text-right text-[14px] tabular-nums text-muted">Then from {price(atLaunch)} a month after launch</p>}
              {hasWebsite && <p className="mt-1 text-right text-[14px] text-muted">Website: half now, half when it&apos;s completed</p>}
              <p className="mt-1 text-right text-[14px] text-muted">{scopeNote}</p>
            </div>
          )}
        </div>
        {order.length > 0 && (
          <Button href={startLink(...order)} arrow className="mt-6 w-full">
            {checkout ? "Continue" : hasWebsite ? "Build my website" : "Order this"}
          </Button>
        )}
      </section>
    </div>
  );
}
