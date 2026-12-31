"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { HEAD, WRAP } from "@/components/ui";
import { Actions, Deadline, hourOf, PLAIN, ROOM, useLight, useNow, Wall } from "@/components/wall";
import { site } from "@/content/site";

// The last word on a page (close-day.tsx, on /websites, has the full day): Chris on the wall, in the light of
// the visitor's own hour. The light moves only as the page is scrolled. Still for reduced motion.
// `sub`: the second line, where the page isn't about a website and the 24 hours don't apply. `children`: its own buttons.
export function Close({ title = PLAIN, sub, children }: { title?: string; sub?: string; children?: React.ReactNode }) {
  const now = useNow();
  const room = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const calm = useRef<HTMLDivElement>(null);
  const seen = useRef(1);
  const { lit, draw } = useLight(() => ({ hour: (hourOf(new Date()) + 21 + 3 * seen.current) % 24, time: seen.current * 9, glow: [0, 0, 0] }), { room, canvas, photo, calm });

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const step = () => {
      const b = room.current!.getBoundingClientRect();
      const to = Math.min(1, Math.max(0, (innerHeight - b.top) / b.height));
      const gap = to - seen.current;
      frame = 0;
      if (Math.abs(gap) < 0.0005 || b.top > innerHeight || b.bottom < 0) return;
      seen.current += gap * 0.12;
      draw.current();
      frame = requestAnimationFrame(step);
    };
    const soon = () => (frame ||= requestAnimationFrame(step));
    soon();
    addEventListener("scroll", soon, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", soon);
    };
  }, [draw]);

  return (
    <section ref={room} data-lit={lit ? "" : undefined} className={`${ROOM} py-24 lg:py-28`}>
      <Wall canvas={canvas} />
      <div className={`${WRAP} grid items-center gap-x-20 gap-y-16 lg:grid-cols-2`}>
        <div ref={calm} className="relative z-20 grid gap-9 lg:w-fit lg:gap-12">
          {sub ? (
            <h2 className={HEAD}>
              {title} <span className="block text-body">{sub}</span>
            </h2>
          ) : (
            <Deadline title={title} now={now} />
          )}
          {children ?? <Actions />}
        </div>
        <div>
          <div ref={photo} data-main className="relative aspect-[8/5] w-full bg-[#f6f5f2] p-[10px] sm:max-w-[560px] lg:aspect-square lg:max-w-none">
            <Image src="/chris-knight.jpg" alt={site.name} width={1518} height={1012} sizes="(min-width: 1024px) 900px, 92vw" className="h-full w-full object-cover object-[54%_0%]" />
          </div>
          <p className="relative z-20 mt-6 text-[14px] leading-5">
            {site.name}
            <span className="block text-body">One person, start to finish</span>
          </p>
        </div>
      </div>
    </section>
  );
}
