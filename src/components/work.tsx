"use client";

import { useState } from "react";
import { caseStudies, comingSoon } from "@/content/site";
import { PlayOnHover, SiteScreen, type Site } from "./site-screen";
import { PlayIcon } from "./site-stack";

// A live website on a dark tile: hover plays its opening screen, and on a phone it plays while it's in view.
export function WorkTile({ site: c, moving = true }: { site: Site; moving?: boolean }) {
  return (
    <a href={c.url} target="_blank" rel="noopener noreferrer" className="group block">
      <span className="dark relative block aspect-[4/3] md:aspect-[5/4] overflow-hidden rounded-xl bg-[radial-gradient(120%_90%_at_80%_0%,rgb(var(--line)),rgb(var(--stone))_65%)]">
        <PlayOnHover inView={moving} className="absolute left-[4%] top-[13%] block aspect-[16/10] w-[82%] md:left-[7%] md:top-[20%] md:w-[76%] transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none">
          <SiteScreen site={c} alt={`${c.name} homepage`} sizes="(min-width: 768px) 480px, 75vw" phoneSizes="(min-width: 640px) 90px, 14vw" />
        </PlayOnHover>
      </span>
      <span className="mt-6 block text-[20px] leading-7">{c.name}</span>
      <span className="mt-1 block text-[16px] leading-6 text-muted">
        {c.sector}
        {c.own && ", my product"}
      </span>
    </a>
  );
}

// Every live website, filtered by kind of business.
export function WorkGrid() {
  const types = ["All", ...Array.from(new Set(caseStudies.map((c) => c.type)))];
  const [type, setType] = useState("All");
  const [moving, setMoving] = useState(true);
  const shown = caseStudies.filter((c) => type === "All" || c.type === type);
  return (
    <>
      <div role="group" aria-label="Kind of business" className="-mx-3 flex flex-wrap">
        {types.map((t) => (
          <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)} className={`h-11 px-3 text-[16px] transition ${t === type ? "text-ink" : "text-muted hover:text-ink"}`}>
            {t}
          </button>
        ))}
        {/* Touch screens only: there the sites move on their own. */}
        <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? "Pause the pictures" : "Play the pictures"} className="ml-auto hidden h-11 w-11 items-center justify-center text-muted hover:text-ink motion-reduce:!hidden [@media(hover:none)]:flex">
          <PlayIcon playing={moving} />
        </button>
      </div>
      <ul className="mt-8 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-y-20">
        {shown.map((c) => (
          <li key={c.url} className="rise">
            <WorkTile site={c} moving={moving} />
            <p className="mt-2 text-[16px] text-muted">{c.built.join(" · ")}</p>
          </li>
        ))}
        {type === "All" &&
          comingSoon.map((name) => (
            <li key={name} className="rise">
              <span className="flex aspect-[2/1] flex-col md:aspect-[5/4] items-center justify-center gap-2 rounded-xl border border-ink/10 text-[30px] tracking-[-0.014em]">
                {name}
                <span className="font-mono text-[13px] tracking-normal text-muted">Coming soon</span>
              </span>
            </li>
          ))}
      </ul>
    </>
  );
}
