"use client";

import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";
import { Floor } from "@/components/floor";
import { HEAD, TextLink, Tick, WRAP } from "@/components/ui";
import { bezier, useStrands, watch, type Line } from "@/lib/strands";
import { isStill } from "./site-screen";
import "./receptionist.css";

// One night at a dental office, as one picture: three calls come in after closing, each is answered, and a bundle of lines
// carries it over the night into tomorrow's diary. Press a call to hear about that one. It's a script for one made-up
// office, labelled Example. Nothing is sent anywhere.
const day: [string, string][] = [["8:00 AM", ""], ["9:15 AM", "Maya, cleaning"], ["10:30 AM", ""], ["11:45 AM", "Sam, filling"], ["2:00 PM", ""], ["3:30 PM", "Ana, checkup"]];
const calls: { ask: string; when: string; answer: string; book: string; who: string; free?: string; near: string[]; text: string }[] = [
  { ask: "Can I come in tomorrow?", when: "7:42 PM", answer: "Yes. Dr. Lee has 10:30 tomorrow morning. I've booked it for you.", book: "10:30 AM", who: "New patient, checkup", near: ["9:15 AM", "11:45 AM"], text: "You're booked for Thursday at 10:30\u00a0AM." },
  { ask: "Can I move my 9:15?", when: "9:20 PM", answer: "Of course, Maya. I've moved you to 2:00 on Thursday.", book: "2:00 PM", who: "Maya, cleaning", free: "9:15 AM", near: ["9:15 AM", "3:30 PM"], text: "Your visit is now Thursday at 2:00\u00a0PM." },
  { ask: "My filling came out. Help?", when: "11:08 PM", answer: "We open at 8:00, and the first visit is yours. See you in the morning.", book: "8:00 AM", who: "New patient, filling", near: ["9:15 AM", "10:30 AM"], text: "We'll see you Thursday at 8:00\u00a0AM." },
];
const LETTER = 26; // ms
const REST = 110; // letters' worth of time a finished call stays before the next one rings
const GAP = 300; // the sky between the words and the calls on a computer (row-gap in receptionist.css)
const slot = (time: string) => `[data-slot="${time}"]`;

export function AiBand() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const [at, setAt] = useState(Infinity); // letters typed so far, then the diary, then the text
  const t = calls[active];
  const typed = t.answer.slice(0, Math.max(0, at)); // it starts below zero: the pause before the first letter
  const booked = at > t.answer.length + 22;
  const texted = at > t.answer.length + 40;
  const over = at > t.answer.length + 60;

  const time = useStrands(
    box,
    canvas,
    (rect) => {
      const lines: Line[] = [];
      const wide = matchMedia("(min-width: 1024px)").matches; // the same line as in receptionist.css
      calls.forEach((c, i) => {
        const from = rect(`[data-call="${i}"]`);
        const to = rect(slot(c.book));
        if (!from || !to || (!wide && i !== active)) return;
        const mine = i === active;
        const n = mine ? 16 : 2;
        for (let j = 0; j < n; j++) {
          const u = j / (n - 1);
          const spot = { seed: (i * 5 + j * 2.3) % 4, quiet: !mine };
          if (wide) {
            // Over the night, from the call to its place in the diary. Each line of a bundle flies a little higher.
            const x0 = from.l + 22 + (from.r - from.l - 44) * u;
            const x1 = to.r - 12 - (to.r - to.l - 24) * u;
            const top = from.t - Math.min(GAP - 24, 70 + (x1 - x0) * 0.3) / 0.75;
            lines.push({ ...bezier([x0, from.t], [x0 + (x1 - x0) * 0.04, top], [x1 - (x1 - x0) * 0.04, top], [x1, to.t]), start: j * 0.02 + 0.5, ...spot });
          } else {
            const words = rect("[data-words]")!;
            const x0 = from.l + 12 + (from.r - from.l - 24) * u;
            const x1 = words.l + 14 + (words.r - words.l - 28) * u;
            lines.push({ ...bezier([x0, from.b], [x0, (from.b + words.t) / 2], [x1, (from.b + words.t) / 2], [x1, words.t]), start: j * 0.02, ...spot });
            const down = (words.b + to.t) / 2;
            lines.push({ ...bezier([x1, words.b], [x1, down], [to.l + 20 + (to.r - to.l - 40) * u, down], [to.l + 20 + (to.r - to.l - 40) * u, to.t]), start: 1.1 + j * 0.02, ...spot });
          }
        }
      });
      return lines;
    },
    { color: "#a9cdff", playing, seen },
    [active],
  );

  const play = (i: number) => {
    setActive(i);
    setAt(isStill() ? Infinity : -12);
    time.current = isStill() ? 99 : 0;
  };
  useEffect(() => {
    if (!isStill()) setPlaying(true);
    return watch(box.current!, setSeen, 0.4);
  }, []);
  // It starts the first time it's on screen.
  const begun = useRef(false);
  useEffect(() => {
    if (!seen || !playing || begun.current) return;
    begun.current = true;
    play(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, [seen, playing]);
  const waiting = at === Infinity || (over && chosen);
  useEffect(() => {
    if (!playing || !seen || waiting) return;
    const timer = setInterval(() => setAt((n) => n + 1), LETTER);
    return () => clearInterval(timer);
  }, [playing, seen, waiting, active]);
  useEffect(() => {
    if (at !== Infinity && at > t.answer.length + 60 + REST && !chosen && !box.current!.contains(document.activeElement)) play((active + 1) % calls.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  return (
    <Floor id="ai" tone="set" className="night-floor">
      <div className={WRAP}>
        <div ref={box} data-main className="desk">
          <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
          <h2 className={`desk-head ${HEAD}`}>
            It answers <span className="block">when you can&apos;t</span>
          </h2>
          <div data-words className="desk-words">
            <p className="text-[16px] leading-6 text-white/85">{t.ask}</p>
            {/* The whole answer holds its place, so nothing moves while it types. */}
            <p className="mt-2 text-balance text-[24px] leading-8 tracking-[-0.01em] lg:min-h-[88px] lg:text-[36px] lg:leading-[44px]">
              {typed}
              <span aria-hidden="true" className="opacity-0">
                {t.answer.slice(typed.length)}
              </span>
            </p>
            <p className={`mt-4 flex items-start gap-2.5 text-[16px] leading-6 ${texted ? "transition duration-300" : "translate-y-2 opacity-0"}`}>
              <Tick />
              <span>Text sent. {t.text}</span>
            </p>
          </div>

          <div className="desk-calls">
            <p className="desk-when">Wednesday night, closed</p>
            <div role="group" aria-label="Calls after closing" className="grid grid-cols-3 gap-2 lg:flex-1 lg:gap-3">
              {calls.map((c, i) => (
                <button
                  key={c.ask}
                  type="button"
                  data-call={i}
                  aria-pressed={i === active}
                  onClick={() => ((begun.current = true), setChosen(true), setPlaying(!isStill()), play(i))}
                  className={`relative min-h-11 rounded-xl px-3 py-2.5 text-left transition duration-150 focus-visible:outline-white max-lg:text-center lg:min-h-[108px] lg:p-4 ${i === active ? "bg-white text-[#06122e]" : "bg-[#101d3f] text-white ring-1 ring-inset ring-white/25 hover:ring-white"}`}
                >
                  <span className="block text-[16px] leading-6 tabular-nums">{c.when}</span>
                  <span className={`mt-1 block text-[16px] leading-[22px] max-lg:sr-only ${i === active ? "" : "text-white/80"}`}>{c.ask}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="desk-day">
            <p className="desk-when">Thursday, open at 8</p>
            <ul className="grid gap-1.5 lg:flex-1 lg:grid-cols-6 lg:gap-2">
              {day.map(([time, was]) => {
                const mine = booked && time === t.book;
                const who = mine ? t.who : booked && time === t.free ? "" : was;
                // A phone shows three rows: the one that's booked and the ones around it.
                return (
                  <li key={time} data-slot={time} className={`flex min-h-11 items-center gap-4 rounded-xl px-3 text-[14px] leading-5 lg:min-h-[108px] lg:flex-col lg:items-start lg:justify-between lg:gap-1 lg:py-3.5 ${booked ? "transition duration-300" : ""} ${mine ? "bg-white text-[#06122e]" : who ? "bg-[#0a2258] text-white ring-1 ring-inset ring-white/20" : "text-white ring-1 ring-inset ring-white/60 max-lg:bg-[#1040a6]"} ${time === t.book || t.near.includes(time) ? "" : "max-lg:hidden"}`}>
                    <span className="w-[72px] shrink-0 whitespace-nowrap text-[14px] tabular-nums lg:w-auto">{time}</span>
                    <span>{who || "Open"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <p className="mt-6 flex items-center justify-between gap-4 lg:mt-10 [&_a]:text-white [&_button]:text-white">
          <TextLink href="/ai">See AI services</TextLink>
          <span className="flex items-center gap-1 text-[13px]">
            Example
            <span className="motion-reduce:hidden">
              <Pause playing={playing} onChange={setPlaying} what="the calls" />
            </span>
          </span>
        </p>
        <p aria-live="polite" className="sr-only">
          {chosen && over ? `${t.answer} ${t.text}` : ""}
        </p>
      </div>
    </Floor>
  );
}
