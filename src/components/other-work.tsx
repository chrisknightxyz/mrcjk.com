"use client";

import { useEffect, useRef, useState } from "react";
import { Lines, Pause } from "@/components/flow";
import { next } from "@/components/service-menu";
import { Marks } from "@/components/logos";
import { find, priceLabel } from "@/lib/basket";
import type { ServiceId } from "@/content/site";
import { watch } from "@/lib/strands";
import { isStill } from "./site-screen";
import "./other-work.css";

// What else is sold, as four large lines beside a drawing of what the one pointed at does. The drawings take turns until
// someone points at a line. The whole line is the link.
const lines: { id: ServiceId; say: string; art: () => React.ReactNode }[] = [
  { id: "automation", say: "AI for the busywork", art: Busywork },
  { id: "seo", say: "Search for a site you have", art: Rising },
  { id: "profile", say: "A Google profile", art: OnTheMap },
  { id: "retainer", say: "Everything, monthly", art: Month },
];

export function OtherWork() {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    setPlaying(!isStill());
    return watch(box.current!, setSeen, 0.25);
  }, []);
  useEffect(() => {
    if (!playing || !seen || chosen) return;
    const t = setTimeout(() => setActive((active + 1) % lines.length), 6500);
    return () => clearTimeout(t);
  }, [active, playing, seen, chosen]);
  const show = (i: number) => (setChosen(true), setActive(i));
  const Art = lines[active].art;

  return (
    <div className="after-head grid gap-x-20 gap-y-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
      <ul className="group/list order-2 border-t border-ink/15 lg:order-1">
        {lines.map(({ id, say }, i) => {
          const s = find(id);
          return (
            <li key={id} className="relative border-b border-ink/15" onPointerEnter={(e) => e.pointerType === "mouse" && show(i)} onFocus={() => show(i)}>
              <span aria-hidden="true" className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-blue transition-transform duration-500 ${i === active ? "" : "scale-x-0"}`} />
              <a
                href={id === "automation" ? "/ai" : id === "retainer" ? next(s).href : "/search#prices"}
                className="group grid gap-x-10 gap-y-2 py-7 transition duration-150 sm:grid-cols-[1fr_auto_32px] sm:items-center lg:py-8"
              >
                <h3 className="text-[30px] leading-9 tracking-[-0.02em] lg:text-[36px] lg:leading-[44px]">
                  {say}
                  <span className="mt-2 flex gap-2">
                    <Marks ids={s.logos.slice(0, 6)} />
                  </span>
                </h3>
                <p className="text-[17px] leading-7 text-muted tabular-nums">{priceLabel(s)}</p>
                <span aria-hidden="true" className="text-[20px] transition-transform duration-150 group-hover:translate-x-1 max-sm:hidden">
                  →
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <div ref={box} className="order-1 lg:order-2">
        <div data-main aria-hidden="true" className={`work-art rounded-2xl bg-stone ring-1 ring-inset ring-ink/10 ${playing ? "" : "flow-paused"}`}>
          <svg key={`${active}${seen}`} viewBox="0 0 400 460" className="block h-auto w-full" fill="none" stroke="currentColor" strokeWidth="1.25">
            <Art />
          </svg>
        </div>
        <p className="mt-1 flex items-center justify-between text-[13px] text-muted">
          Example
          <span className="motion-reduce:hidden">
            <Pause playing={playing} onChange={setPlaying} what="the drawings" />
          </span>
        </p>
      </div>
    </div>
  );
}

// A card with one or two lines of real words.
function Chip({ x, y, w, h = 46, top, note, n = 0, lit }: { x: number; y: number; w: number; h?: number; top: string; note?: string; n?: number; lit?: boolean }) {
  const mid = !note || lit;
  const at = { x: mid ? x + w / 2 : x + 16, textAnchor: mid ? ("middle" as const) : undefined };
  return (
    <g className={`come ${lit ? "text-canvas" : ""}`} style={{ "--n": n } as React.CSSProperties}>
      <rect x={x} y={y} width={w} height={h} rx="10" className={lit ? "work-lit" : "work-card"} />
      <text {...at} y={y + (note ? h / 2 - 3 : h / 2 + 5)} fontSize="16" className="work-word">
        {top}
      </text>
      {note && (
        <text {...at} y={y + h / 2 + 16} fontSize="14" className="work-note">
          {note}
        </text>
      )}
    </g>
  );
}
const bundle = (n: number, by: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * by);

// Three things come in, one yes from the owner, three jobs done.
function Busywork() {
  const xs = [70, 200, 330];
  return (
    <>
      <Lines delay={300} every={3} paths={xs.flatMap((x, i) => bundle(7, 1).map((s) => `M${x + s * 9} 78C${x + s * 9} 140 ${200 + (i - 1) * 62 + s * 7} 128 ${200 + (i - 1) * 62 + s * 7} 190`))} />
      <Lines delay={1400} every={3} paths={xs.flatMap((x, i) => bundle(7, 1).map((s) => `M${200 + (i - 1) * 62 + s * 7} 264C${200 + (i - 1) * 62 + s * 7} 330 ${x + s * 9} 320 ${x + s * 9} 380`))} />
      {["New call", "New form", "New text"].map((t, i) => (
        <Chip key={t} x={xs[i] - 50} y={32} w={100} top={t} n={i} />
      ))}
      <Chip x={88} y={190} w={224} h={74} top="AI writes the reply" note="You say yes" n={8} lit />
      {["Replied", "Booked", "Invoiced"].map((t, i) => (
        <Chip key={t} x={xs[i] - 50} y={380} w={100} top={t} n={18 + i * 2} />
      ))}
    </>
  );
}

// Your result climbs the list.
function Rising() {
  const rows = ["A directory", "The big chain", "The shop across town", "Another directory"];
  return (
    <>
      <Chip x={24} y={24} w={352} h={50} top="best bakery near me" />
      {rows.map((r, i) => (
        <g key={r} className="work-down" style={{ "--i": i } as React.CSSProperties}>
          <rect x="24" y={176 + i * 68} width="352" height="56" rx="10" className="work-card" />
          <text x="42" y={209 + i * 68} fontSize="16" className="work-note">
            {r}
          </text>
        </g>
      ))}
      <g className="work-up text-canvas">
        <rect x="24" y="98" width="352" height="62" rx="10" className="work-lit" />
        <text x="42" y="125" fontSize="18" className="work-word">
          Your bakery
        </text>
        <text x="42" y="146" fontSize="14" className="work-word">
          Fresh at 7, open until 3
        </text>
        <path d="M344 143V116M334 126l10-10 10 10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
      </g>
    </>
  );
}

// Every street leads to the pin.
function OnTheMap() {
  return (
    <>
      <g className="text-ink/15" strokeWidth="7">
        <path d="M0 70L400 20M0 190L400 140M0 310L400 262M60 0L96 340M190 0L214 340M320 0L338 340M0 300L260 0" />
      </g>
      <Lines
        delay={200}
        every={2}
        paths={["M0 190L206 164L204 138", "M0 193L203 168L201 138", "M400 140L204 164L204 138", "M400 143L207 168L207 138", "M89 340L60 0", "M338 340L330 268L214 282L204 138", "M335 340L327 272L211 285L201 138", "M0 300L107 177L204 165"]}
      />
      <g className="come" style={{ "--n": 9 } as React.CSSProperties}>
        <path d="M204 166c-7-22-32-31-32-60a32 32 0 0164 0c0 29-25 38-32 60z" className="work-lit" />
        <circle cx="204" cy="105" r="11" fill="rgb(var(--canvas))" stroke="none" />
      </g>
      <rect x="24" y="312" width="352" height="124" rx="14" className="work-card" />
      <text x="44" y="345" fontSize="20" className="work-word">
        Your bakery
      </text>
      <text x="44" y="368" fontSize="15" className="work-note">
        Open now, closes 3 PM
      </text>
      {["Call", "Directions", "Website"].map((t, i) => (
        <g key={t} className={`come ${i ? "" : "text-canvas"}`} style={{ "--n": 13 + i * 2 } as React.CSSProperties}>
          <rect x={[44, 120, 242][i]} y="384" width={[64, 110, 98][i]} height="36" rx="18" className={i ? "work-pill" : "work-lit"} />
          <text x={[76, 175, 291][i]} y="407" fontSize="15" textAnchor="middle" className="work-word">
            {t}
          </text>
        </g>
      ))}
    </>
  );
}

// A month of requests, finished one after another.
function Month() {
  const jobs: [string, string][] = [["New menu", "Done Tuesday"], ["Spring ad", "Done Thursday"], ["Wedding page", "Done Monday"], ["Price update", "Same day"], ["Email to regulars", "Done Friday"]];
  return (
    <>
      <Lines delay={200} every={2} paths={bundle(5, 3).map((s) => `M${52 + s} 0V460`)} />
      {jobs.map(([t, note], i) => (
        <g key={t}>
          <g className="come text-canvas" style={{ "--n": 4 + i * 5 } as React.CSSProperties}>
            <circle cx="52" cy={58 + i * 86} r="15" className="work-lit" />
            <path d={`M45 ${58 + i * 86}l5 5 9-10`} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <Chip x={88} y={26 + i * 86} w={288} h={64} top={t} note={note} n={3 + i * 5} />
        </g>
      ))}
    </>
  );
}
