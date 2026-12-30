"use client";

import { useEffect, useRef, useState } from "react";
import { Tick } from "@/components/ui";

// Ask the receptionist: tap a question, the answer types itself, the diary changes and a text goes out.
// It's a script for one made-up dental office, labelled Example, in the office's own colors. Nothing is sent anywhere.
type Diary = Record<string, string>;
const day: Diary = { "8:00 AM": "", "9:15 AM": "Maya, cleaning", "10:30 AM": "", "11:45 AM": "Sam, filling", "2:00 PM": "", "3:30 PM": "Ana, checkup" };
const talks: { ask: string; when: string; answer: string; book: string; who: string; free?: string; near: string[]; text: string }[] = [
  { ask: "Can I come in tomorrow?", when: "7:42 PM", answer: "Yes. Dr. Lee has 10:30 tomorrow morning. I've booked it for you.", book: "10:30 AM", who: "New patient, checkup", near: ["9:15 AM", "11:45 AM"], text: "You're booked for Thursday at 10:30\u00a0AM." },
  { ask: "My filling came out. Help?", when: "11:08 PM", answer: "We open at 8:00, and the first visit is yours. See you in the morning.", book: "8:00 AM", who: "New patient, filling", near: ["9:15 AM", "10:30 AM"], text: "We'll see you Thursday at 8:00\u00a0AM." },
  { ask: "Can I move my 9:15?", when: "9:20 PM", answer: "Of course, Maya. I've moved you to 2:00 on Thursday.", book: "2:00 PM", who: "Maya, cleaning", free: "9:15 AM", near: ["9:15 AM", "3:30 PM"], text: "Your visit is now Thursday at 2:00\u00a0PM." },
];
const LETTER = 26; // ms

export function Receptionist() {
  const box = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const [active, setActive] = useState(0);
  const [at, setAt] = useState(Infinity); // letters typed so far, then the diary, then the text
  const t = talks[active];
  const typed = t.answer.slice(0, Math.max(0, at)); // it starts below zero: the pause before the first letter
  const booked = at > t.answer.length + 12;
  const texted = at > t.answer.length + 40;
  const over = at > t.answer.length + 60;

  const play = (i: number) => {
    asked.current = true;
    setActive(i);
    setAt(matchMedia("(prefers-reduced-motion: reduce)").matches ? Infinity : -5);
  };
  useEffect(() => {
    if (over) return;
    const timer = setInterval(() => setAt((n) => n + 1), LETTER);
    return () => clearInterval(timer);
  }, [over, active]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (io.disconnect(), asked.current || play(0)), { threshold: 0.6 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} data-main className="grid text-white md:grid-cols-2 lg:gap-4">
      <div className="flex flex-col bg-[#063b39] px-5 py-6 md:p-8 lg:rounded-2xl">
        <div role="group" aria-label="Ask the receptionist" className="grid gap-2">
          {talks.map((x, i) => (
            <button
              key={x.ask}
              aria-pressed={i === active}
              onClick={() => play(i)}
              className={`h-11 rounded-full px-4 text-left text-[16px] ring-1 ring-inset transition focus-visible:outline-white ${i === active ? "bg-white text-[#063b39] ring-white" : "text-white ring-white/30 hover:ring-white"}`}
            >
              {x.ask}
            </button>
          ))}
        </div>
        <div className="mt-5 grid flex-1 content-start md:mt-8 gap-3">
          <p className="text-[13px] text-white/80">Wednesday, {t.when}</p>
          {/* On a phone the question is already lit just above. */}
          <p className="w-fit max-w-[85%] justify-self-end rounded-2xl rounded-br-md bg-white/15 max-md:hidden px-4 py-2.5 text-[16px] leading-6 lg:text-[20px] lg:leading-7">{t.ask}</p>
          {/* The whole answer holds its place, so nothing moves while it types. */}
          <p className="relative w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-[#ff7a59] px-4 py-2.5 text-[16px] leading-6 text-[#2b0b02] lg:text-[20px] lg:leading-7">
            {typed}
            <span aria-hidden="true" className="opacity-0">
              {t.answer.slice(typed.length)}
            </span>
          </p>
        </div>
      </div>
      <div className="bg-[#e6f7f4] px-5 pb-12 pt-5 text-[#063b39] md:p-8 lg:rounded-2xl">
        <p className="flex justify-between text-[17px] leading-6">
          Thursday
          <span className="text-[13px]">Example</span>
        </p>
        <ul className="mt-3 lg:mt-4">
          {Object.entries(day).map(([time, was]) => {
            const mine = booked && time === t.book;
            const who = mine ? t.who : booked && time === t.free ? "" : was;
            // A phone shows three rows: the one that's booked and the ones around it.
            return (
              <li key={time} className={`flex h-11 items-center gap-4 border-t border-[#063b39]/15 text-[14px] leading-5 lg:h-12 xl:text-[16px] ${time === t.book || t.near.includes(time) ? "" : "max-md:hidden"}`}>
                <span className="w-[72px] shrink-0 whitespace-nowrap">{time}</span>
                <span className={`flex h-8 flex-1 items-center rounded-lg px-3 ${booked ? "transition duration-300" : ""} ${mine ? "bg-[#ff7a59] text-[#2b0b02]" : who ? "bg-[#063b39]/10" : ""}`}>{who || "Open"}</span>
              </li>
            );
          })}
        </ul>
        <p className={`mt-4 flex gap-2.5 rounded-2xl bg-white px-4 py-3 text-[14px] leading-5 lg:mt-6 ${texted ? "transition duration-300" : "translate-y-2 opacity-0"}`}>
          <Tick />
          <span>
            Text sent.{" "}
            {t.text}
          </span>
        </p>
      </div>
      <p aria-live="polite" className="sr-only">{over ? `${t.answer} ${t.text}` : ""}</p>
    </div>
  );
}
