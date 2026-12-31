"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";
import { next } from "@/components/service-menu";
import { find, priceLabel } from "@/lib/basket";
import type { ServiceId } from "@/content/site";
import { isStill } from "./site-screen";

// What else is sold, as four large lines beside the lit picture of the one pointed at. The whole line is the link.
const lines: { id: ServiceId; say: string; film: string }[] = [
  { id: "automation", say: "AI for the busywork", film: "grow" },
  { id: "seo", say: "Search for a site you have", film: "discover" },
  { id: "profile", say: "A Google profile", film: "discover" },
  { id: "retainer", say: "Everything, monthly", film: "build" },
];

export function OtherWork() {
  const box = useRef<HTMLDivElement>(null);
  const [film, setFilm] = useState(lines[0].film);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    setPlaying(!isStill());
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    box.current!.querySelectorAll("video").forEach((v) => (v.dataset.film === film && playing && seen ? v.play().catch(() => {}) : v.pause()));
  }, [film, playing, seen]);

  return (
    <div className="after-head grid gap-x-20 gap-y-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
      <ul className="group/list order-2 border-t border-ink/15 lg:order-1">
        {lines.map(({ id, say, film: mine }) => {
          const s = find(id);
          return (
            <li key={id} className="border-b border-ink/15" onPointerEnter={(e) => e.pointerType === "mouse" && setFilm(mine)} onFocus={() => setFilm(mine)}>
              <a
                href={id === "automation" ? "/ai" : id === "retainer" ? next(s).href : "/search#prices"}
                className="group grid gap-x-10 gap-y-1 py-7 transition duration-150 sm:grid-cols-[1fr_auto_32px] sm:items-baseline lg:py-9 [@media(hover:hover)]:group-hover/list:opacity-50 [@media(hover:hover)]:hover:!opacity-100"
              >
                <h3 className="text-[30px] leading-9 tracking-[-0.02em] transition-transform duration-150 group-hover:translate-x-2 lg:text-[36px] lg:leading-[44px]">{say}</h3>
                <p className="text-[17px] leading-7 text-muted tabular-nums">{priceLabel(s)}</p>
                <span aria-hidden="true" className="text-[20px] max-sm:hidden">
                  →
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <div ref={box} className="order-1 lg:order-2">
        <div data-main aria-hidden="true" className="three-shot relative aspect-[4/3] overflow-clip rounded-2xl bg-[#060607] lg:aspect-[4/5]">
          {["grow", "discover", "build"].map((f) => (
            <span key={f} className={`absolute inset-0 transition-opacity duration-500 ${f === film ? "" : "opacity-0"}`}>
              <Image src={`/three/${f}.webp`} alt="" fill sizes="(min-width: 1024px) 460px, 92vw" className="object-cover" />
              {seen && <video data-film={f} src={`/three/${f}.mp4`} muted loop playsInline autoPlay={f === film && playing} preload="auto" tabIndex={-1} className="absolute inset-0 h-full w-full object-cover" />}
            </span>
          ))}
        </div>
        <p className="mt-1 flex justify-end motion-reduce:hidden">
          <Pause playing={playing} onChange={setPlaying} what="the picture" />
        </p>
      </div>
    </div>
  );
}
