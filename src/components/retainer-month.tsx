"use client";

import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";
import { Marks } from "@/components/logos";
import { Bouquet, jobs } from "@/components/shop-scenes";

const SECONDS = 6;

// The retainer at work: press a request and its finished piece opens from behind the bouquet. It plays through
// the month by itself while on screen, until someone picks one. On a phone the requests are swiped.
export function RetainerMonth() {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [[active, last], setShown] = useState<[number, number | null]>([0, null]);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const show = (i: number) => setShown(([now, before]) => (i === now ? [now, before] : [i, now]));

  const pick = (i: number) => {
    setPlaying(false);
    show(i);
  };

  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  const running = playing && seen;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => show((active + 1) % jobs.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [running, active]);
  // On a phone, bring the request that's showing into the row.
  useEffect(() => {
    const row = list.current!;
    const card = row.children[active] as HTMLElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: card.offsetLeft - row.offsetLeft - 20, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);

  const swiped = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const row = list.current!;
      if (row.scrollWidth <= row.clientWidth) return;
      const cards = [...row.children] as HTMLElement[];
      const to = row.scrollLeft + row.offsetLeft + 20;
      const near = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4 ? cards.length - 1 : cards.reduce((best, c, i) => (Math.abs(c.offsetLeft - to) < Math.abs(cards[best].offsetLeft - to) ? i : best), 0);
      if (near === active) return;
      pick(near);
    }, 140);
  };

  const job = jobs[active];
  const [x, y, size, turn] = job.at;
  // A new picture opens from where the bouquet was standing.
  const [fromX, fromY, fromSize] = jobs[last ?? active].at;
  const bloom = `${((fromX + 235 * fromSize) / 640) * 100}% ${((fromY + 200 * fromSize) / 640) * 100}%`;

  return (
    <div ref={box} className="mt-10 lg:mt-14">
      <div className="mb-2 flex min-h-11 items-center justify-between gap-4 text-[13px] text-muted">
        <span>One flower shop, one month</span>
        <span className="flex items-center gap-1">
          Example
          <Pause playing={playing} onChange={setPlaying} what="the month" />
        </span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,min(58%,740px))] lg:gap-10">
        <div data-main role="img" aria-label={`Example: day ${job.day}, ${job.got}`} className="relative aspect-square w-full overflow-hidden rounded-xl shadow-[-1px_-1px_0_rgb(var(--ink)/0.35)] [container-type:inline-size] lg:order-last">
          <div aria-hidden="true" className="absolute left-0 top-0 h-[640px] w-[640px] origin-top-left overflow-hidden [transform:scale(tan(atan2(100cqw,640px)))]">
            {[last, active].map((i, layer) =>
              i === null ? null : (
                <div key={i} className={`absolute inset-0 ${layer && last !== null ? "bloom" : ""}`} style={{ background: jobs[i].ground, "--from": bloom } as React.CSSProperties}>
                  {jobs[i].behind}
                </div>
              ),
            )}
            <div key={`front-${active}`} className="absolute inset-0 z-10">
              {job.front}
            </div>
            <div className="carry absolute left-0 top-0 z-[5] w-[470px] origin-top-left drop-shadow-[18px_26px_22px_rgb(40_5_18/0.35)]" style={{ transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size})` }}>
              <Bouquet sizes="(min-width: 1024px) 600px, 90vw" />
            </div>
          </div>
        </div>

        <ul ref={list} onScroll={swiped} aria-label="Requests" className="flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] max-lg:-mx-5 max-lg:scroll-px-5 max-lg:px-5 lg:grid lg:auto-rows-fr lg:gap-0 lg:overflow-visible lg:border-t lg:border-ink/10">
          {jobs.map((j, i) => {
            const on = i === active;
            return (
              <li key={j.ask} className="relative w-[84%] shrink-0 snap-start max-lg:rounded-xl max-lg:bg-stone sm:max-lg:w-[46%] lg:w-auto lg:border-b lg:border-ink/10">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(i)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && pick(i)}
                  className={`group flex h-full w-full items-center gap-4 text-left transition duration-150 max-lg:p-5 lg:py-3 ${on ? "" : "lg:text-muted lg:hover:text-ink"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] leading-6 xl:text-[20px] xl:leading-7">{j.ask}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] leading-5 text-muted">
                      {j.what}
                      <span className="flex items-center gap-2">
                        <Marks ids={j.logos} className="h-5 w-5" />
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 self-start pt-1 font-mono text-[13px] leading-5 text-muted">Day {j.day}</span>
                </button>
                {on && <span aria-hidden="true" key={String(running)} className={`absolute bottom-[-1px] left-0 h-px w-full origin-left bg-ink max-lg:hidden ${running ? "month-line" : ""}`} style={{ animationDuration: `${SECONDS}s` }} />}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
