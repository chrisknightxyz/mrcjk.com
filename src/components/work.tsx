"use client";

import Image from "next/image";
import { useState } from "react";
import { caseStudies, comingSoon } from "@/content/site";

type Item = (typeof caseStudies)[number];

// A live website as a tilted screen on a dark tile.
export function WorkTile({ item: c, wide = false }: { item: Item; wide?: boolean }) {
  return (
    <a href={c.url} target="_blank" rel="noopener noreferrer" className="group block">
      <span className={`dark relative block aspect-[5/4] overflow-hidden rounded-xl bg-[radial-gradient(120%_90%_at_80%_0%,rgb(var(--surface)),rgb(var(--stone))_60%)] [perspective:1100px] ${wide ? "" : "md:aspect-[4/5]"}`}>
        <span className={`absolute left-[16%] top-[16%] block origin-top-left ${wide ? "w-[125%]" : "w-[190%]"} overflow-hidden rounded-2xl border-l border-t border-white/50 shadow-[-20px_30px_80px_#000] transition duration-700 ease-out [transform:rotateY(-24deg)_rotateX(10deg)] group-hover:[transform:rotateY(-18deg)_rotateX(7deg)]`}>
          <Image src={c.image} alt={`${c.name} homepage`} width={1440} height={900} sizes="(min-width: 768px) 760px, 180vw" className="w-full" />
        </span>
        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(200deg,transparent_45%,rgb(10_10_10/0.75))]" />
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
  const shown = caseStudies.filter((c) => type === "All" || c.type === type);
  return (
    <>
      <div role="group" aria-label="Kind of business" className="-mx-3 flex flex-wrap">
        {types.map((t) => (
          <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)} className={`h-11 px-3 text-[16px] transition ${t === type ? "text-ink" : "text-muted hover:text-ink"}`}>
            {t}
          </button>
        ))}
      </div>
      <ul className="mt-8 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-y-20">
        {shown.map((c) => (
          <li key={c.url} className="rise">
            <WorkTile item={c} wide />
            <p className="mt-2 text-[15px] text-muted">{c.built.join(" · ")}</p>
          </li>
        ))}
        {type === "All" &&
          comingSoon.map((name) => (
            <li key={name} className="rise">
              <span className="flex aspect-[5/4] flex-col items-center justify-center gap-2 rounded-xl border border-ink/10 text-[30px] tracking-[-0.014em]">
                {name}
                <span className="font-mono text-[13px] tracking-normal text-muted">Coming soon</span>
              </span>
            </li>
          ))}
      </ul>
    </>
  );
}
