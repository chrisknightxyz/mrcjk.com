"use client";

import { useEffect, useState } from "react";

// The site's own moving picture: what customers ask on the left, the thing that answers in the
// middle, and what the business gets on the right. Thin lines draw from one to the next, the screen
// is drawn as a wireframe and then filled in, and small pulses keep travelling along the lines.
export type FlowSet = { name: string; asks: [string, string][]; outs: [string, string][]; screen: React.ReactNode };

const SECONDS = 9;
const ys = (n: number, from: number, step: number) => Array.from({ length: n }, (_, i) => from + i * step);

export function Lines({ paths, delay }: { paths: string[]; delay: number }) {
  return paths.map((d, i) => (
    <g key={d} fill="none" stroke="currentColor">
      <path d={d} pathLength={1} className="flow-line" strokeWidth={1} opacity={0.4} style={{ animationDelay: `${delay + i * 90}ms` }} />
      <path d={d} pathLength={1} className="flow-pulse" strokeWidth={2} strokeLinecap="round" style={{ animationDelay: `${delay + 900 + ((i * 1370) % 3100)}ms` }} />
    </g>
  ));
}

function Card({ top, bottom, delay, className, style }: { top: string; bottom: string; delay: number; className: string; style?: React.CSSProperties }) {
  return (
    <div className={`rise absolute rounded-lg border border-ink/10 bg-stone px-3.5 py-2.5 ${className}`} style={{ ...style, animationDelay: `${delay}ms` }}>
      <p className="whitespace-nowrap text-[14px] leading-5 max-sm:text-[13px]">{top}</p>
      <p className="font-mono text-[12px] leading-4 text-muted">{bottom}</p>
    </div>
  );
}

// The outline of the screen, drawn first and gone once the screen fills in.
function Wire() {
  return (
    <svg viewBox="0 0 560 520" className="wire absolute inset-0 h-full w-full" fill="none" stroke="currentColor" strokeWidth={1}>
      {["M24 34h120", "M330 34h200", "M24 68h512v250h-512z", "M52 170h260", "M52 206h210", "M52 252h96v34h-96z", "M160 252h110v34h-110z", "M24 334h160v150h-160z", "M200 334h160v150h-160z", "M376 334h160v150h-160z"].map((d, i) => (
        <path key={d} d={d} pathLength={1} className="flow-line" style={{ animationDelay: `${350 + i * 90}ms` }} />
      ))}
    </svg>
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark glint relative text-ink h-[520px] w-[560px] overflow-hidden rounded-xl bg-canvas sm:shadow-[0_0_90px_rgb(0_0_0/0.35)]">
      <Wire />
      <div className="fill-in relative h-full">{children}</div>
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
export function Flow({ sets, label, settled }: { sets: FlowSet[]; label: string; settled?: boolean }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const many = sets.length > 1;

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  }, []);
  useEffect(() => {
    if (!playing || !many) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % sets.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [playing, active, many, sets.length]);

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
                className={`h-11 whitespace-nowrap px-2 text-[15px] transition min-[360px]:px-3 sm:text-[16px] ${i === active ? "text-ink" : "text-muted hover:text-ink"}`}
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

      <div role="img" aria-label={`Example: ${label}`} className="overflow-x-clip">
        <div key={active} aria-hidden="true">
          {/* Drawn at one size and scaled as a whole to fit, so nothing leaves the page's sides. */}
          <div className="stage relative hidden h-[560px] w-[1280px] sm:block" style={{ "--w": 1280 } as React.CSSProperties}>
            <svg viewBox="0 0 1280 560" className="absolute inset-0 h-full w-full">
              <Lines delay={300} paths={left.map((y) => `M236 ${y + 28}C300 ${y + 28} 290 280 360 280`)} />
              <Lines delay={1500} paths={right.map((y) => `M920 280C990 280 980 ${y + 28} 1044 ${y + 28}`)} />
            </svg>
            {s.asks.map(([q, where], i) => (
              <Card key={q} top={q} bottom={where} delay={i * 90} className="left-0 w-[236px]" style={{ top: left[i] }} />
            ))}
            <div className="absolute left-[360px] top-[20px]">
              <Screen>{s.screen}</Screen>
            </div>
            {s.outs.map(([what, note], i) => (
              <Card key={what} top={what} bottom={note} delay={2100 + i * 140} className="right-0 w-[236px]" style={{ top: right[i] }} />
            ))}
          </div>

          <div className="stage relative h-[596px] w-[350px] sm:hidden" style={{ "--w": 350 } as React.CSSProperties}>
            <svg viewBox="0 0 350 596" className="absolute inset-0 h-full w-full">
              <Lines delay={300} paths={["M83 66C83 100 175 82 175 116", "M267 66C267 100 175 82 175 116"]} />
              <Lines delay={1500} paths={["M175 440C175 480 83 460 83 496", "M175 440C175 480 267 460 267 496"]} />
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
              <Card key={what} top={what} bottom={note} delay={2100 + i * 140} className="top-[496px] w-[167px]" style={{ left: i * 183 }} />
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
