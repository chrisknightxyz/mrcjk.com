"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";
import { WRAP, HEAD } from "@/components/ui";
import { pillars, services } from "@/content/site";
import { price } from "@/lib/currency";
import { isStill } from "./site-screen";

// Build, Discover, Grow: three lit pictures of one material, in which one white thing is yours. A page comes together, a
// pin stands above the field, a job runs itself. They play in turn, one at a time, and each ends where it began.
// Films and first frames are in public/three. On a phone the row is swiped and the one in view plays.
const says = { build: "A page that sells for you", discover: "Found on Google, Maps and AI", grow: "Jobs that run by themselves" };

export function Three() {
  const row = useRef<HTMLUListElement>(null);
  const films = useRef<(HTMLVideoElement | null)[]>([]);
  const [turn, setTurn] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    setPlaying(!isStill());
    const close = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), close.disconnect()), { rootMargin: "500px" });
    const on = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    close.observe(row.current!);
    on.observe(row.current!);
    return () => (close.disconnect(), on.disconnect());
  }, []);
  // The one whose turn it is plays; the others finish on the frame they're on.
  useEffect(() => {
    films.current.forEach((f, i) => {
      if (!f) return;
      if (i === turn && playing && seen) f.play().catch(() => {});
      else f.pause();
    });
  }, [turn, playing, seen, near]);
  // Whichever card a swipe brings to the front goes next.
  const swiped = () => {
    const el = row.current!;
    if (el.scrollWidth <= el.clientWidth + 4) return;
    const at = Math.round((el.scrollLeft / (el.scrollWidth - el.clientWidth)) * (pillars.length - 1));
    if (at !== turn) setTurn(at);
  };
  const next = (i: number) => {
    const el = row.current!;
    const f = films.current[i]!;
    f.currentTime = 0;
    if (el.scrollWidth > el.clientWidth + 4) f.play().catch(() => {});
    else setTurn((i + 1) % pillars.length);
  };

  return (
    <div className={WRAP}>
      <div className="flex items-end justify-between gap-6">
        <h2 className={HEAD}>
          Build. Discover. Grow. <span className="block text-muted">Start with one</span>
        </h2>
        <span className="motion-reduce:hidden">
          <Pause playing={playing} onChange={setPlaying} what="the three pictures" />
        </span>
      </div>
      <ul ref={row} tabIndex={0} aria-label="What I do" onScroll={swiped} className="three swipe after-head lg:grid-cols-3">
        {pillars.map((p, i) => {
          const from = Math.min(...services.filter((s) => p.sells.includes(s.id) && !s.add).map((s) => s.once ?? s.monthly!));
          return (
            <li key={p.id} onPointerEnter={(e) => e.pointerType === "mouse" && setTurn(i)}>
              <a href={p.href} className="group block">
                <span data-main className="three-shot relative block aspect-[4/5] overflow-clip lg:aspect-[9/10] rounded-2xl bg-[#060607]">
                  <Image src={`/three/${p.id}.webp`} alt="" fill sizes="(min-width: 1024px) 420px, (min-width: 640px) 46vw, 84vw" className="object-cover" />
                  {near && <video ref={(el) => void (films.current[i] = el)} src={`/three/${p.id}.mp4`} poster="data:," muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} onEnded={() => next(i)} className="absolute inset-0 h-full w-full object-cover" />}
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
