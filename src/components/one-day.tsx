"use client";

import { useEffect, useRef, useState } from "react";

// A homepage being made, from the first payment to the draft, within a day. Scrolling moves the clock; it never holds the scroll.
// The page is public/e/day.html. With reduced motion, or without JavaScript, the day is over and the homepage is done.
const parts: [from: number, title: string][] = [[0, "You pay half"], [0.14, "The words"], [0.36, "Type and color"], [0.58, "The pictures"], [0.94, "Ready to see"]];
const clock: [at: number, minutes: number][] = [[0, 0], [0.14, 40], [0.28, 150], [0.5, 330], [0.7, 430], [0.9, 520], [1, 1387]];
const START = 10 * 60 + 5; // Monday, 10:05 AM

function timeAt(p: number) {
  const i = Math.max(1, clock.findIndex(([at]) => at >= p));
  const [[a, from], [b, to]] = [clock[i - 1], clock[i]];
  const exact = START + from + ((to - from) * (p - a)) / (b - a);
  const m = p >= 1 ? Math.round(exact) : Math.floor(exact / 5) * 5;
  const hour = Math.floor(m / 60) % 24;
  return { day: m >= 24 * 60 ? "Tuesday" : "Monday", time: `${hour % 12 || 12}:${String(m % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}` };
}

export function OneDay({ half }: { half: string }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [width, setWidth] = useState(0);
  const [p, setP] = useState(1);

  useEffect(() => {
    const el = box.current!;
    const fit = new ResizeObserver(() => setWidth(el.clientWidth));
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    const heard = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data.ready) setReady(true);
    };
    fit.observe(el);
    io.observe(el);
    addEventListener("message", heard);
    return () => (fit.disconnect(), io.disconnect(), removeEventListener("message", heard));
  }, []);

  // The clock follows the scroll, a little behind it.
  useEffect(() => {
    if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let shown = 0;
    const goal = () => {
      const { top, height } = box.current!.getBoundingClientRect();
      const [from, to] = [innerHeight * 0.62, Math.max(80, (innerHeight - height) * 0.45)];
      return Math.min(1, Math.max(0, (1.03 * (from - top)) / (from - to)));
    };
    const step = () => {
      const left = goal() - shown;
      shown = Math.abs(left) < 0.002 ? goal() : shown + left * 0.14;
      setP(shown);
      raf = shown === goal() ? 0 : requestAnimationFrame(step);
    };
    const wake = () => (raf ||= requestAnimationFrame(step));
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => (cancelAnimationFrame(raf), removeEventListener("scroll", wake), removeEventListener("resize", wake));
  }, [ready]);

  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ at: p }, location.origin);
  }, [ready, p]);

  const wide = width > 560;
  const [w, h] = wide ? [1200, 750] : [390, 600];
  const now = parts.findLastIndex(([from]) => p >= from);
  const { day, time } = timeAt(p);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-10">
      <div className="flex justify-between gap-4 lg:flex-col lg:justify-start lg:gap-10">
        <p className="whitespace-nowrap text-[24px] leading-8 tracking-[-0.01em] [font-variant-numeric:tabular-nums] lg:text-[36px] lg:leading-[44px]" aria-hidden="true">
          <span className="block text-muted">{day}</span>
          {time}
        </p>
        <ol className="grid content-end text-right text-[14px] leading-6 max-lg:hidden lg:gap-2 lg:text-left lg:text-[17px]">
          {parts.map(([, title], i) => (
            <li key={title} className={`transition-colors duration-150 ${i === now ? "text-ink" : "text-muted"}`}>
              {title}
              {i === 0 && <span className="block text-[14px] leading-5 text-muted">{half} for a 5-page site</span>}
            </li>
          ))}
        </ol>
        <p className="self-end text-[17px] leading-8 lg:hidden" aria-hidden="true">
          {parts[now][1]}
        </p>
      </div>
      <div className="min-w-0">
        <div ref={box} data-main role="img" aria-label="Example: a flower shop's homepage made in a day, from notes to words, type and color, and pictures" className="relative overflow-clip rounded-xl bg-stone" style={{ aspectRatio: width ? `${w} / ${h}` : "8 / 5" }}>
          {near && width > 0 && (
            <iframe ref={frame} src="/e/day.html" title="Example homepage being made" aria-hidden tabIndex={-1} width={w} height={h} className={`pointer-events-none max-w-none origin-top-left border-0 transition-opacity duration-300 ${ready ? "" : "opacity-0"}`} style={{ transform: `scale(${width / w})` }} />
          )}
        </div>
        <p className="mt-2 flex justify-between gap-4 text-[13px] text-muted lg:justify-end">
          <span className="lg:hidden">Half is {half} for a 5-page site</span>
          Example
        </p>
      </div>
    </div>
  );
}
