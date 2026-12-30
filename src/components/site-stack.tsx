"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { caseStudies } from "@/content/site";

const SECONDS = 5;

// Live websites as a stack of screens. The front one lifts away and the next comes forward.
export function SiteStack() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const n = caseStudies.length;
  const from = useRef<[number, number] | null>(null);

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % n), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [playing, active, n]);

  // A sideways swipe moves one screen on or back; up and down still scrolls the page.
  const swipe = (x: number, y: number) => {
    if (!from.current) return;
    const [dx, dy] = [x - from.current[0], y - from.current[1]];
    from.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) setActive((a) => (a + (dx < 0 ? 1 : n - 1)) % n);
  };

  const now = caseStudies[active];
  return (
    <div className={playing ? "" : "flow-paused"}>
      <div
        className="touch-pan-y pt-[13%] sm:pt-[12%]"
        onTouchStart={(e) => (from.current = [e.touches[0].clientX, e.touches[0].clientY])}
        onTouchEnd={(e) => swipe(e.changedTouches[0].clientX, e.changedTouches[0].clientY)}
      >
        <div className="relative mx-auto aspect-[16/10] w-full sm:w-[78%]">
          {caseStudies.map((c, i) => {
            const depth = (i - active + n) % n;
            const leaving = depth === n - 1;
            return (
              <a
                key={c.url}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-hidden={depth !== 0}
                tabIndex={depth === 0 ? undefined : -1}
                className={`absolute inset-0 block overflow-hidden rounded-lg bg-stone ring-1 ring-white/20 origin-top sm:shadow-[0_-10px_40px_rgb(0_0_0/0.35)] transition-[transform,opacity,filter] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:rounded-xl ${depth ? "pointer-events-none" : ""}`}
                style={{
                  zIndex: leaving ? n + 1 : n - depth,
                  opacity: leaving || depth > 3 ? 0 : 1,
                  filter: `brightness(${1 - Math.min(depth, 3) * 0.24})`,
                  transform: leaving ? "translateY(14%) scale(1.03)" : `translateY(${-depth * 5.6}%) scale(${1 - depth * 0.075})`,
                }}
              >
                <Image src={c.image} alt={depth ? "" : `${c.name} homepage`} width={1440} height={900} priority={i === 0} sizes="(min-width: 1280px) 1000px, 100vw" className="h-full w-full object-cover object-top" />
              </a>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-start gap-4 lg:mt-10">
        <ul className="grid flex-1 grid-cols-5 gap-2 sm:gap-4">
          {caseStudies.map((c, i) => (
            <li key={c.url}>
              <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={`block min-h-11 w-full text-left transition ${i === active ? "text-ink" : "text-muted hover:text-ink"}`}>
                <span className="relative block h-px bg-ink/20">
                  {i === active && <span key={String(playing)} className={`absolute inset-0 bg-ink ${playing ? "stack-progress" : ""}`} style={{ animationDuration: `${SECONDS}s` }} />}
                </span>
                <span className="text-[16px] leading-6 max-md:sr-only md:mt-4 md:block">{c.name}</span>
                <span className="hidden text-[15px] leading-6 text-muted lg:block">{c.sector}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"} className="-mr-3 -mt-3 flex h-11 w-11 shrink-0 items-center justify-center text-muted hover:text-ink">
          <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="currentColor">
            {playing ? <path d="M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z" /> : <path d="M5 3.5v9l7.5-4.5z" />}
          </svg>
        </button>
      </div>
      <p className="-mt-3 text-[18px] leading-7 md:hidden">
        {now.name}
        <span className="block text-[16px] leading-6 text-muted">{now.sector}</span>
      </p>
    </div>
  );
}
