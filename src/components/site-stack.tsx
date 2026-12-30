"use client";

import { useEffect, useRef, useState } from "react";
import { caseStudies } from "@/content/site";
import { isStill, lean, roll, ROLL_MS, SiteScreen } from "./site-screen";

const n = caseStudies.length;

// Live websites as a stack of screens. The front one scrolls through its page, lifts away, and the next comes forward.
// A mouse takes over the scrolling: the higher the pointer, the nearer the top. A finger drags the screen aside.
export function SiteStack() {
  const [active, setActive] = useState(0);
  const [out, setOut] = useState(0); // Which way the last one left: -1 left, 1 right, 0 down.
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLSpanElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const anims = useRef<Animation[]>([]);
  const scrub = useRef<{ to: number; frame: number } | null>(null);
  const from = useRef<[number, number] | null>(null);
  const run = useRef(false);

  const step = (by: number, dir = 0) => {
    setOut(dir);
    setActive((a) => (a + by + n) % n);
  };

  useEffect(() => {
    if (!isStill()) setPlaying(true);
    const near = new IntersectionObserver(
      ([e]) => {
        setSeen(e.intersectionRatio >= 0.35);
        if (e.isIntersecting) setLoaded(true);
      },
      { threshold: [0, 0.35], rootMargin: "120px 0px" },
    );
    near.observe(stage.current!);
    return () => near.disconnect();
  }, []);

  // One clock for the front screen: its page, its phone and the line under its name move together.
  useEffect(() => {
    const card = cards.current[active];
    if (!card || isStill()) return;
    const bar = bars.current[active]!.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: ROLL_MS, fill: "both" });
    const all = [...roll(card), bar];
    all.forEach((a) => a.pause());
    if (run.current) all.forEach((a) => a.play());
    bar.onfinish = () => {
      // The pointer can scrub to the end; only playing moves on.
      if (!scrub.current) step(1);
    };
    anims.current = all;
    return () => {
      bar.cancel();
      all.forEach((a) => a.pause());
      // Goes back to the top once it's out of sight.
      setTimeout(() => all.forEach((a) => a.cancel()), 900);
    };
  }, [active]);

  useEffect(() => {
    run.current = playing && seen;
    if (!scrub.current) anims.current.forEach((a) => (run.current ? a.play() : a.pause()));
  }, [playing, seen]);

  const follow = (e: React.PointerEvent<HTMLElement>) => {
    const card = cards.current[active];
    if (e.pointerType !== "mouse" || !card || isStill()) return;
    const r = e.currentTarget.getBoundingClientRect();
    lean(card, e.clientX, e.clientY);
    const to = Math.min(1, Math.max(0, ((e.clientY - r.top) / r.height - 0.12) / 0.76)) * ROLL_MS * 0.92;
    if (scrub.current) return void (scrub.current.to = to);
    const s = (scrub.current = { to, frame: 0 });
    anims.current.forEach((a) => a.pause());
    const tick = () => {
      const at = Number(anims.current[0]?.currentTime ?? 0);
      const next = at + (s.to - at) * 0.07;
      anims.current.forEach((a) => (a.currentTime = next));
      s.frame = requestAnimationFrame(tick);
    };
    s.frame = requestAnimationFrame(tick);
  };
  const release = () => {
    cards.current.forEach((c) => c && lean(c));
    if (!scrub.current) return;
    cancelAnimationFrame(scrub.current.frame);
    scrub.current = null;
    if (run.current) anims.current.forEach((a) => a.play());
  };
  useEffect(() => () => void (scrub.current && cancelAnimationFrame(scrub.current.frame)), []);

  // The front screen follows a sideways finger; up and down still scrolls the page.
  const drag = (x: number, y: number) => {
    const card = cards.current[active];
    if (!from.current || !card || isStill()) return;
    const [dx, dy] = [x - from.current[0], y - from.current[1]];
    if (Math.abs(dx) < Math.abs(dy)) return;
    card.style.transition = "none";
    card.style.transform = `translateX(${dx}px) rotate(${dx / 45}deg)`;
  };
  const drop = (x: number, y: number) => {
    const card = cards.current[active];
    if (card) card.style.transition = card.style.transform = "";
    if (!from.current) return;
    const [dx, dy] = [x - from.current[0], y - from.current[1]];
    from.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1, Math.sign(dx));
  };

  const now = caseStudies[active];
  return (
    <div>
      <div className="-mx-5 overflow-x-clip px-5 sm:mx-0 sm:overflow-x-visible sm:px-0">
        <div
          ref={stage}
          className="touch-pan-y pb-[15%] pt-[13%] sm:pb-[6%] sm:pt-[12%]"
          onTouchStart={(e) => (from.current = [e.touches[0].clientX, e.touches[0].clientY])}
          onTouchMove={(e) => drag(e.touches[0].clientX, e.touches[0].clientY)}
          onTouchEnd={(e) => drop(e.changedTouches[0].clientX, e.changedTouches[0].clientY)}
          onTouchCancel={() => drop(from.current?.[0] ?? 0, 0)}
        >
          <div className="relative mx-auto aspect-[16/10] w-full sm:w-[78%]" onPointerMove={follow} onPointerLeave={release}>
            {caseStudies.map((c, i) => {
              const depth = (i - active + n) % n;
              const leaving = depth === n - 1;
              const gone = out ? `translateX(${out * 70}%) rotate(${out * 7}deg)` : "translateY(14%) scale(1.03)";
              return (
                <a
                  key={c.url}
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-hidden={depth !== 0}
                  tabIndex={depth === 0 ? undefined : -1}
                  className={`absolute inset-0 block origin-top transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${depth ? "pointer-events-none" : ""}`}
                  style={{
                    zIndex: leaving ? n + 1 : n - depth,
                    opacity: leaving || depth > 3 ? 0 : 1,
                    transform: leaving ? gone : `translateY(${-depth * 5.6}%) scale(${1 - depth * 0.075})`,
                  }}
                >
                  <span ref={(el) => void (cards.current[i] = el)} className="absolute inset-0 block rounded-lg transition-transform duration-300 ease-out sm:rounded-xl sm:shadow-[0_-10px_40px_rgb(0_0_0/0.35)]">
                    {(loaded || i === 0) && (
                      <SiteScreen site={c} alt={depth ? "" : `${c.name} homepage`} eager={i === 0} phone={depth === 0 || leaving} sizes="(min-width: 1280px) 1000px, 92vw" phoneSizes="(min-width: 640px) 200px, 24vw" />
                    )}
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-lg bg-black transition-opacity duration-[900ms] motion-reduce:transition-none sm:rounded-xl" style={{ opacity: leaving ? 0 : Math.min(depth, 3) * 0.24 }} />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-4 lg:mt-10">
        <ul className="grid flex-1 grid-cols-5 gap-2 sm:gap-4">
          {caseStudies.map((c, i) => (
            <li key={c.url}>
              <button type="button" aria-pressed={i === active} onClick={() => step(i - active)} className={`block min-h-11 w-full text-left transition ${i === active ? "text-ink" : "text-muted hover:text-ink"}`}>
                <span className="relative block h-px bg-ink/20">
                  <span ref={(el) => void (bars.current[i] = el)} className={`absolute inset-0 origin-left bg-ink ${i === active ? "" : "invisible"}`} />
                </span>
                <span className="text-[16px] leading-6 max-md:sr-only md:mt-4 md:block">{c.name}</span>
                <span className="hidden text-[15px] leading-6 text-muted lg:block">{c.sector}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"} className="-mr-3 -mt-3 flex motion-reduce:hidden h-11 w-11 shrink-0 items-center justify-center text-muted hover:text-ink">
          <PlayIcon playing={playing} />
        </button>
      </div>
      <p className="-mt-3 text-[18px] leading-7 md:hidden">
        {now.name}
        <span className="block text-[16px] leading-6 text-muted">{now.sector}</span>
      </p>
    </div>
  );
}

export function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="currentColor">
      {playing ? <path d="M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z" /> : <path d="M5 3.5v9l7.5-4.5z" />}
    </svg>
  );
}
