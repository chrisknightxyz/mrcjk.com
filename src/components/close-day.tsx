"use client";

import { Bagel_Fat_One } from "next/font/google";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { WRAP } from "@/components/ui";
import { Actions, clock, Deadline, hourOf, PLAIN, ROOM, useLight, useNow, Wall } from "@/components/wall";
import { site } from "@/content/site";

// Only the example homepage uses it.
const juice = Bagel_Fat_One({ subsets: ["latin"], weight: "400", preload: false });

const SECONDS = 15;
const stages: [from: number, label: string][] = [
  [0, "The brief"],
  [0.2, "The words"],
  [0.4, "The layout"],
  [0.56, "The design"],
  [0.97, "Your homepage"],
];
const stageAt = (p: number) => stages.findLast(([from]) => p >= from)![1];
const later = (now: Date, p: number) => new Date(now.getTime() + p * 864e5);
// 0 to 1 as the day goes from a to b, for styles.
const from = (a: number, b: number) => `clamp(0, (var(--p) - ${a}) / ${b - a}, 1)`;

// The last word on the homepage: the 24 hours after someone pays. Sun crosses the wall, night falls, and their homepage gets made.
// It plays once, then only the leaves move. The time can be dragged. Still, and finished, for reduced motion and without JavaScript.
export function CloseDay() {
  const now = useNow();
  const room = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const hours = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const at = useRef(1);
  const wind = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(false);
  const [stage, setStage] = useState("Your homepage");
  const { lit, draw } = useLight(
    () => {
      const hour = hourOf(later(new Date(), at.current));
      room.current!.style.setProperty("--night", hour > 6 && hour < 20 ? "0" : "1");
      const blue = Math.min(1, Math.max(0, (at.current - 0.56) / 0.34));
      const mix = (a: number, b: number) => a + (b - a) * blue;
      return { hour, time: wind.current, glow: [mix(0.95, 0.5), mix(0.93, 0.76), mix(0.88, 1)] };
    },
    { room, canvas, photo, page },
  );

  const go = useCallback((to: number) => {
    const p = Math.min(1, Math.max(0, to)); // A first frame can come from just before the start.
    at.current = p;
    room.current!.style.setProperty("--p", p.toFixed(4));
    slider.current!.value = String(p);
    slider.current!.setAttribute("aria-valuetext", `${stageAt(p)}, ${Math.round(p * 24)} hours after paying`);
    setStage(stageAt(p));
    draw.current();
  }, [draw]);

  // Starts the first time the time itself is in view, so nobody misses the beginning, and rests while the homepage isn't.
  useEffect(() => {
    let started = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return;
      started = true;
      go(0);
      setPlaying(true);
    }, { threshold: 0.9 });
    const rest = new IntersectionObserver(([e]) => setNear(e.isIntersecting));
    start.observe(hours.current!);
    rest.observe(page.current!);
    return () => {
      start.disconnect();
      rest.disconnect();
    };
  }, [go]);

  useEffect(() => {
    if (!playing || !near) return;
    let frame = 0;
    let last = performance.now();
    const step = (t: number) => {
      frame = requestAnimationFrame(step);
      // Once the day is over only leaves move, and half the frames are enough.
      if (at.current >= 1 && t - last < 30) return;
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      wind.current += dt;
      if (at.current < 1) go(Math.min(1, at.current + dt / SECONDS));
      else draw.current();
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, near, go, draw]);

  const play = (on: boolean) => {
    if (on && at.current >= 1) go(0);
    setPlaying(on);
  };

  const marks = now ? [6, 12, 18].map((h) => ({ h, at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + h) })) : [];

  return (
    <section ref={room} data-lit={lit ? "" : undefined} className={`${ROOM} pb-24 pt-24 lg:pb-32`} style={{ "--p": 1 } as React.CSSProperties}>
      <Wall canvas={canvas} />
      <div className={`${WRAP} relative z-20 flex flex-col gap-9 lg:flex-row lg:items-end lg:justify-between`}>
        <Deadline title={PLAIN} now={now} />
        <Actions />
      </div>

      <div className={`${WRAP} mt-14 grid gap-x-10 lg:mt-8 lg:grid-cols-[1fr_270px]`}>
        <div ref={page} role="img" aria-label="Example: a juice bar's homepage, from its brief to the finished draft, over 24 hours" className={`relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#f3efe6] text-[#14213d] [container-type:size] sm:aspect-[16/9] lg:aspect-[16/7.5] ${juice.className}`}>
          <Homepage />
        </div>

        <div className="relative z-20 mt-7 lg:col-start-1 lg:mt-5">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => play(!playing)} aria-label={`${playing ? "Pause" : "Play"} the 24 hours`} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink/10 text-ink ring-1 ring-inset ring-ink/15 transition hover:bg-ink/20">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
                {playing ? <path d="M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z" /> : <path d="M5 3.5v9l7.5-4.5z" />}
              </svg>
            </button>
            <p className="text-[14px] leading-5" aria-hidden="true">
              {stage}
              <span className="block text-body">
                <Moment now={now} room={room} />
              </span>
            </p>
            <span className="ml-auto text-[13px] text-body">Example</span>
          </div>
          <div data-main className="relative mt-2">
            <Ticks className="opacity-30" />
            <Ticks className="[clip-path:inset(0_calc(100%-var(--p)*100%-1px)_0_0)]" />
            <input
              ref={slider}
              type="range"
              min={0}
              max={1}
              step={0.002}
              defaultValue={1}
              aria-label="Time, from paying to seeing your homepage"
              onChange={(e) => {
                setPlaying(false);
                go(Number(e.target.value));
              }}
              onKeyDown={(e) => {
                const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
                if (!by) return;
                e.preventDefault();
                setPlaying(false);
                go(Math.min(1, Math.max(0, at.current + by / 24)));
              }}
              className="day relative -mx-[13px] block h-11 w-[calc(100%+26px)]"
            />
            <div ref={hours} aria-hidden="true" className="relative h-5 text-[13px] leading-5 text-body">
              <span className="absolute left-0">Today</span>
              {marks.map((m) => (
                <span key={m.h} className={`absolute -translate-x-1/2 ${m.h === 18 ? "max-[359px]:hidden" : ""}`} style={{ left: `${(m.h / 24) * 100}%` }}>
                  {m.at.toLocaleTimeString("en-US", { hour: "numeric" })}
                </span>
              ))}
              <span className="absolute right-0">Tomorrow</span>
            </div>
          </div>
        </div>

        <div ref={photo} data-main className="relative mt-16 aspect-[8/5] w-full bg-[#f6f5f2] p-[10px] sm:max-w-[560px] lg:col-start-2 lg:row-start-1 lg:mt-0 lg:aspect-[4/5] lg:self-end">
          <Image src="/chris-knight.jpg" alt={site.name} width={1518} height={1012} sizes="(min-width: 1024px) 560px, 92vw" className="h-full w-full object-cover object-[54%_0%]" />
        </div>
        <p data-main className="relative z-20 mt-6 pt-0.5 text-[14px] leading-5 lg:mt-5 lg:col-start-2 lg:row-start-2">
          {site.name}
          <span className="block text-body">One person, start to finish</span>
        </p>
      </div>
    </section>
  );
}

// The 24 hours as a ruler: a mark an hour, longer every six.
function Ticks({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 24 44" className={`pointer-events-none absolute inset-x-0 top-0 h-11 w-full overflow-visible ${className}`} stroke="currentColor">
      {Array.from({ length: 25 }, (_, h) => (
        <path key={h} d={h % 6 ? `M${h} 18v8` : `M${h} 13v18`} vectorEffect="non-scaling-stroke" strokeWidth="1" />
      ))}
    </svg>
  );
}

// The time under the sun, read from the room's own --p so it follows every frame.
function Moment({ now, room }: { now?: Date; room: React.RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!now) return;
    const show = () => {
      const p = Number(room.current!.style.getPropertyValue("--p"));
      const d = later(now, p);
      // Every ten minutes on the way, and the exact minute at both ends.
      if (p > 0 && p < 1) d.setMinutes(Math.floor(d.getMinutes() / 10) * 10);
      ref.current!.textContent = `${d.getDate() === now.getDate() ? "Today" : "Tomorrow"}, ${clock(d)}`;
    };
    show();
    const watch = new MutationObserver(show);
    watch.observe(room.current!, { attributeFilter: ["style"] });
    return () => watch.disconnect();
  }, [now, room]);
  return <span ref={ref}>Tomorrow</span>;
}

// One example homepage in three states, stacked: the brief, the drawing and the finished draft, which rises over the drawing in the same place, so any moment looks whole.
function Homepage() {
  const headline = "absolute inset-x-0 top-[17cqh] whitespace-nowrap text-center text-[18.5cqw] leading-[0.86] tracking-[-0.03em] sm:top-[13cqh] sm:text-[13.2cqw]";
  const slice = "absolute left-[-6cqw] aspect-square w-[112cqw] max-w-none sm:left-[22cqw] sm:w-[56cqw]";
  const mono = "font-mono";
  return (
    <div aria-hidden="true" className="absolute inset-0 select-none">
      <div className={`absolute inset-[7cqw] ${mono} text-[6cqw] leading-[1.4] sm:inset-[4cqw] sm:text-[4.3cqw]`}>
        {["Your Juice Bar, Austin.", "Opens at six. Wants", "more orders by nine."].map((l, i) => (
          <p key={l} style={i ? { opacity: from(i * 0.03, i * 0.03 + 0.02) } : undefined}>
            {l}
          </p>
        ))}
        <p className="mt-[1.2em] text-[#c2411c]" style={{ opacity: from(0.12, 0.14) }}>
          They press at sunrise.
        </p>
        <p className="text-[#c2411c]" style={{ opacity: from(0.18, 0.2) }}>
          So say that. Big.
        </p>
      </div>

      <div className="absolute inset-0 bg-[#f3efe6]" style={{ clipPath: `inset(0 0 calc(100% * (1 - ${from(0.36, 0.44)})) 0)` }}>
        <p className={`${headline} text-transparent [-webkit-text-stroke:1.2px_#14213d]`}>
          Pressed at
          <br />
          sunrise
        </p>
        <svg viewBox="0 0 200 200" className={`${slice} top-[50cqh] sm:top-[67cqh]`} fill="none" stroke="#14213d" strokeWidth="0.7">
          {[99, 84].map((r, i) => (
            <circle key={r} cx="100" cy="100" r={r} pathLength={1} strokeDasharray="1" transform="rotate(180 100 100)" style={{ strokeDashoffset: `calc(1 - ${from(0.42 + i * 0.04, 0.52 + i * 0.04)})` }} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="100" y1="100" x2="100" y2="16" pathLength={1} strokeDasharray="1" transform={`rotate(${i * 30 + 15} 100 100)`} style={{ strokeDashoffset: `calc(1 - ${from(0.48 + i * 0.006, 0.54 + i * 0.006)})` }} />
          ))}
        </svg>
        <div className={`${mono} text-[3.2cqw] leading-[1.35] sm:text-[1.5cqw]`} style={{ opacity: from(0.48, 0.52) }}>
          <p className="absolute left-[4cqw] top-[4cqh]">Name</p>
          <p className="absolute right-[4cqw] top-[3cqh] border border-[#14213d] px-[1.6cqw] py-[0.6cqw]">One button</p>
          <p className="absolute bottom-[7cqh] left-[4cqw] max-sm:hidden">
            What&apos;s in it,
            <br />
            and the price
          </p>
          <p className="absolute bottom-[7cqh] right-[4cqw] text-right max-sm:hidden">
            Where,
            <br />
            and when
          </p>
          <p className="absolute left-1/2 top-[82cqh] -translate-x-1/2 bg-[#f3efe6] px-[1cqw] text-[#c2411c]">The sun is a grapefruit</p>
        </div>
      </div>

      {/* The edge the drawing comes in behind. */}
      <div className="absolute inset-x-0 h-px bg-[#c2411c]" style={{ top: `calc(100% * ${from(0.36, 0.44)})`, opacity: `min(${from(0.36, 0.365)}, 1 - ${from(0.435, 0.44)})` }} />

      <div className="absolute inset-0 overflow-hidden bg-[#a9d3f5]" style={{ clipPath: `inset(calc(100% * (1 - ${from(0.56, 0.9)})) 0 0 0)` }}>
        <p className={headline}>
          Pressed at
          <br />
          sunrise
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/examples/slice.webp" alt="" loading="lazy" width={1100} height={1097} className={`${slice} top-[50cqh] drop-shadow-[0_-1cqw_3cqw_rgb(20_33_61/0.18)] sm:top-[67cqh]`} style={{ rotate: `calc(-40deg * (1 - ${from(0.56, 0.96)}))` }} />
        <div>
          <p className="absolute left-[4cqw] top-[4cqh] text-[5cqw] leading-none sm:text-[2.2cqw]">Your Juice Bar</p>
          <p className="absolute right-[4cqw] top-[2.6cqh] rounded-full bg-[#14213d] px-[4cqw] py-[2.2cqw] text-[3.8cqw] leading-none text-white sm:px-[2cqw] sm:py-[1.1cqw] sm:text-[1.6cqw]">Order ahead</p>
          <p className="absolute bottom-[6cqh] left-[4cqw] text-[1.75cqw] leading-[1.25] max-sm:hidden">
            Grapefruit, ginger
            <br />
            and nothing else, $9
          </p>
          <p className="absolute bottom-[6cqh] right-[4cqw] text-right text-[1.75cqw] leading-[1.25] max-sm:hidden">
            Open 6 AM to 2 PM
            <br />
            South Congress, Austin
          </p>
        </div>
      </div>
    </div>
  );
}
