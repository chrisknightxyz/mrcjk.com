"use client";

import { useEffect, useRef, useState } from "react";
import { Marks } from "@/components/logos";
import type { LogoId } from "@/content/site";
import { watch } from "@/lib/strands";

// The site's own moving picture: what customers ask on the left, the thing that answers in the
// middle, and what the business gets on the right. Thin lines draw from one to the next, and small
// pulses keep travelling along the lines.
export type FlowSet = { name: string; asks: [string, string][]; outs: [string, string][]; screen: React.ReactNode };

const SECONDS = 9;
const ys = (n: number, from: number, step: number) => Array.from({ length: n }, (_, i) => from + i * step);

// A bundle: one end spread over a few lines, the other together, so many questions become one answer.
const spread = (n: number, by: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * by);

// `every`: only each nth line carries a pulse.
export function Lines({ paths, delay, every = 1 }: { paths: string[]; delay: number; every?: number }) {
  return paths.map((d, i) => (
    <g key={d} fill="none" stroke="currentColor" className="text-blue">
      <path d={d} pathLength={1} className="flow-line" strokeWidth={1} opacity={0.6} style={{ animationDelay: `${delay + (i * 90) / every}ms` }} />
      {i % every === 0 && <path d={d} pathLength={1} className="flow-pulse" strokeWidth={2} strokeLinecap="round" style={{ animationDelay: `${delay + 900 + ((i * 1370) % 3100)}ms` }} />}
    </g>
  ));
}

// Where a question is asked shows its own mark.
const marks: Record<string, LogoId> = { ChatGPT: "chatgpt", Google: "google", "Google Maps": "googlemaps", Gemini: "gemini", Claude: "claude", Perplexity: "perplexity", Copilot: "copilot" };

function Card({ top, bottom, delay, className, style }: { top: string; bottom: string; delay: number; className: string; style?: React.CSSProperties }) {
  const mark = marks[bottom];
  return (
    <div className={`rise absolute rounded-xl border border-ink/10 bg-stone px-3.5 py-2.5 ${className}`} style={{ ...style, animationDelay: `${delay}ms` }}>
      <p className="whitespace-nowrap text-[16px] leading-6 max-sm:text-[13px]">{top}</p>
      <p className="flex items-center gap-1.5 whitespace-nowrap text-[14px] leading-5 text-muted max-sm:text-[13px]">
        {mark && <Marks ids={[mark]} className="h-4 w-4 max-sm:h-3.5 max-sm:w-3.5" />}
        {bottom}
      </p>
    </div>
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark glint relative text-ink h-[520px] w-[560px] overflow-hidden rounded-xl bg-canvas sm:shadow-[0_0_90px_rgb(0_0_0/0.35)]">
      {children}
    </div>
  );
}

export function Pause({ playing, onChange, what = "the animation" }: { playing: boolean; onChange: (on: boolean) => void; what?: string }) {
  return (
    <button type="button" onClick={() => onChange(!playing)} aria-label={`${playing ? "Pause" : "Play"} ${what}`} className="-mr-3 flex h-11 w-11 items-center justify-center text-muted hover:text-ink">
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="currentColor">
        {playing ? <path d="M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z" /> : <path d="M5 3.5v9l7.5-4.5z" />}
      </svg>
    </button>
  );
}

// `settled` opens on the finished picture, with only the pulses moving.
// `first` is the set it opens on.
export function Flow({ sets, label, settled, first = 0 }: { sets: FlowSet[]; label: string; settled?: boolean; first?: number }) {
  const [active, setActive] = useState(first);
  const [playing, setPlaying] = useState(false);
  const many = sets.length > 1;
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
    return watch(box.current!, setSeen);
  }, []);
  useEffect(() => {
    if (!playing || !many || !seen) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % sets.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [playing, active, many, seen, sets.length]);

  const s = sets[active];
  const left = ys(s.asks.length, 60, 104);
  const right = ys(s.outs.length, 112, 128);
  const narrow = s.asks.slice(0, 2);
  const pause = <Pause playing={playing} onChange={setPlaying} />;

  return (
    <div className={`${playing ? "" : "flow-paused"} ${settled ? "flow-settled" : ""}`}>
      <div className={`mb-6 flex min-h-11 items-center justify-between gap-4 ${many ? "" : "max-sm:hidden"}`}>
        {many ? (
          <div role="group" aria-label="Kinds of business" className="-ml-3 flex">
            {sets.map((x, i) => (
              <button
                key={x.name}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`h-11 whitespace-nowrap px-2 text-[14px] transition min-[360px]:px-3 sm:text-[16px] ${i === active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {x.name}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <span className="flex items-center gap-1">
          <span className="text-[13px] text-muted max-sm:hidden">Example</span>
          {pause}
        </span>
      </div>

      <div ref={box} role="img" aria-label={`Example: ${label}`} className="overflow-x-clip">
        {/* It plays from the start each time it comes into view. */}
        <div key={`${active}${seen}`} aria-hidden="true">
          {/* Drawn at one size and scaled as a whole to fit, so nothing leaves the page's sides. */}
          <div className="stage relative hidden h-[560px] w-[1280px] sm:block" style={{ "--w": 1280 } as React.CSSProperties}>
            <svg viewBox="0 0 1280 560" className="absolute inset-0 h-full w-full">
              <Lines delay={300} every={3} paths={left.flatMap((y, i) => spread(9, 1).map((s) => `M236 ${y + 30 + s * 3}C310 ${y + 30 + s * 3} 290 ${110 + i * 113 + s * 11} 360 ${110 + i * 113 + s * 11}`))} />
              <Lines delay={1500} every={3} paths={right.flatMap((y, i) => spread(11, 1).map((s) => `M920 ${130 + i * 150 + s * 13}C990 ${130 + i * 150 + s * 13} 970 ${y + 30 + s * 2.4} 1044 ${y + 30 + s * 2.4}`))} />
            </svg>
            {s.asks.map(([q, where], i) => (
              <Card key={q} top={q} bottom={where} delay={i * 90} className="left-0 w-[236px]" style={{ top: left[i] }} />
            ))}
            <div className="absolute left-[360px] top-[20px]">
              <Screen>{s.screen}</Screen>
            </div>
            {s.outs.map(([what, note], i) => (
              <Card key={what} top={what} bottom={note} delay={2200 + i * 160} className="right-0 w-[236px]" style={{ top: right[i] }} />
            ))}
          </div>

          <div className="stage relative h-[596px] w-[350px] sm:hidden" style={{ "--w": 350 } as React.CSSProperties}>
            <svg viewBox="0 0 350 596" className="absolute inset-0 h-full w-full">
              <Lines delay={300} every={3} paths={[83, 267].flatMap((x) => spread(9, 1).map((s) => `M${x + s * 7} 66C${x + s * 7} 96 ${x + s * 17} 86 ${x + s * 17} 116`))} />
              <Lines delay={1500} every={3} paths={[83, 267].flatMap((x) => spread(9, 1).map((s) => `M${x + s * 17} 441C${x + s * 17} 474 ${x + s * 7} 464 ${x + s * 7} 496`))} />
            </svg>
            {narrow.map(([q, where], i) => (
              <Card key={q} top={q} bottom={where} delay={i * 90} className="top-0 w-[167px]" style={{ left: i * 183 }} />
            ))}
            <div className="absolute left-0 top-[116px]">
              <div className="[zoom:0.625]">
                <Screen>{s.screen}</Screen>
              </div>
            </div>
            {s.outs.slice(0, 2).map(([what, note], i) => (
              <Card key={what} top={what} bottom={note} delay={2200 + i * 160} className="top-[496px] w-[167px]" style={{ left: i * 183 }} />
            ))}
          </div>
        </div>
      </div>
      <div className={`-mt-3 flex min-h-11 items-center text-[13px] text-muted sm:hidden ${many ? "justify-center" : "justify-between"}`}>
        Example
        {!many && pause}
      </div>
    </div>
  );
}
