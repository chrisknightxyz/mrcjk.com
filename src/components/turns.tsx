"use client";

import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";

const SECONDS = 3.2;

// Lets the finished pictures inside it (stage.tsx) move one at a time while they're on screen: a drop falls, a plate turns.
// Every picture is complete before, during and after its turn.
export function Turns({ note = "", what, className = "", children }: { note?: string; what: string; className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  useEffect(() => {
    if (!playing) return;
    const all = [...box.current!.querySelectorAll<HTMLElement>("[data-stage]")];
    const clear = () => all.forEach((el) => el.removeAttribute("data-now"));
    let last = -1;
    const turn = () => {
      clear();
      // Only pictures that can be seen take a turn.
      for (let k = 1; k <= all.length; k++) {
        const n = (last + k) % all.length;
        const b = all[n].getBoundingClientRect();
        if (b.top > innerHeight * 0.75 || b.bottom < innerHeight * 0.25) continue;
        last = n;
        void all[n].offsetWidth;
        return all[n].setAttribute("data-now", "");
      }
    };
    const t = setInterval(turn, SECONDS * 1000);
    return () => {
      clearInterval(t);
      clear();
    };
  }, [playing]);

  return (
    <div ref={box} className={className}>
      <div className="mb-2 flex min-h-11 items-center justify-between gap-4 text-[13px] leading-5 text-muted">
        <span>{note}</span>
        <Pause playing={playing} onChange={setPlaying} what={what} />
      </div>
      {children}
    </div>
  );
}
