"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";
import { WRAP, HEAD } from "@/components/ui";
import { pillars, services } from "@/content/site";
import { price } from "@/lib/currency";
import { isStill } from "./site-screen";

// Build, Discover, Grow: three films in one light. Example websites come up one behind another, the questions people ask
// turn over into your business, and a day's work runs by on a tape. Each loops without a seam and starts on its best frame.
// Films and first frames are in public/three. They play while they're on screen.
// A new film gets a new name, or caches keep the old one.
const film = { build: "pages", discover: "asks", grow: "day" };
const says = { build: "A page that sells for you", discover: "Found on Google, Maps and AI", grow: "Jobs that run by themselves" };

export function Three() {
  const row = useRef<HTMLUListElement>(null);
  const films = useRef<(HTMLVideoElement | null)[]>([]);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    setPlaying(!isStill());
    const close = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), close.disconnect()), { rootMargin: "500px" });
    const on = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    close.observe(row.current!);
    on.observe(row.current!);
    return () => (close.disconnect(), on.disconnect());
  }, []);
  useEffect(() => {
    films.current.forEach((f) => (playing && seen ? f?.play().catch(() => {}) : f?.pause()));
  }, [playing, seen, near]);

  return (
    <div className={WRAP}>
      <div className="flex items-end justify-between gap-6">
        <h2 className={HEAD}>
          Build. Discover. Grow. <span className="block text-muted">Start with one</span>
        </h2>
        <span className="flex items-center gap-3 text-[13px] text-muted">
          Examples
          <span className="motion-reduce:hidden">
            <Pause playing={playing} onChange={setPlaying} what="the three pictures" />
          </span>
        </span>
      </div>
      <ul ref={row} tabIndex={0} aria-label="What I do" className="three swipe after-head lg:grid-cols-3">
        {pillars.map((p, i) => {
          const from = Math.min(...services.filter((s) => p.sells.includes(s.id) && !s.add).map((s) => s.once ?? s.monthly!));
          return (
            <li key={p.id}>
              <a href={p.href} className="group block">
                <span data-main className="three-shot relative block aspect-[4/5] overflow-clip lg:aspect-[9/10] rounded-2xl bg-[#060607]">
                  <Image src={`/three/${film[p.id]}.webp`} alt="" fill sizes="(min-width: 1024px) 420px, (min-width: 640px) 46vw, 84vw" className="object-cover" />
                  {near && <video ref={(el) => void (films.current[i] = el)} src={`/three/${film[p.id]}.mp4`} poster="data:," muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} className="absolute inset-0 h-full w-full object-cover" />}
                </span>
                <span className="mt-5 flex items-baseline justify-between gap-4 text-[24px] leading-8 tracking-[-0.02em]">
                  <h3>
                    {p.title} <span className="text-muted">{p.plain}</span>
                  </h3>
                  <span aria-hidden="true" className="text-[20px] transition group-hover:translate-x-1">
                    →
                  </span>
                </span>
                <span className="mt-1 block text-[17px] leading-7">{says[p.id]}</span>
                <span className="block text-[17px] leading-7 text-muted tabular-nums">From {price(from)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
