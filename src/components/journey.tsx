"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/pause";
import { Shot } from "@/components/shot";
import { Tick } from "@/components/ui";
import { businesses, type Business } from "@/content/businesses";
import { shots } from "@/content/shots";
import { pillarNames } from "@/content/site";
import { track } from "@/lib/track";
import { setPicked, setTypedName, tidy, useTypedName } from "@/lib/typed-name";
import "./journey.css";

// One business, three transformations, as the opening of the homepage. The three names under the headline light one
// at a time as the same business gets a website, gets found, and has its messages handled. A typed name goes through all three.
// Everything in it is an example. Nothing is sent, and the name stays in this browser.
export const three = [
  { title: pillarNames.build, plain: "Websites", line: "A website that looks like you, on every screen." },
  { title: pillarNames.discover, plain: "Search", line: "One set of facts, on Google, Maps and AI assistants." },
  { title: pillarNames.grow, plain: "AI automation", line: "Every message handled. You say yes before it goes out." },
];
const SECONDS = [8, 8];

export function Journey({ eyebrow, children }: { eyebrow: React.ReactNode; children: React.ReactNode }) {
  const typed = useTypedName();
  const stage = useRef<HTMLDivElement>(null);
  const began = useRef(false);
  const [step, setStep] = useState(0);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [auto, setAuto] = useState(false); // goes on to the next one by itself
  const [playing, setPlaying] = useState(false); // the pictures move
  const b = businesses[active];
  const name = tidy(typed);
  const shown = name || b.name;

  useEffect(() => {
    const moves = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPlaying(moves);
    setAuto(moves);
    const close = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), close.disconnect()), { rootMargin: "500px" });
    const on = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    close.observe(stage.current!);
    on.observe(stage.current!);
    return () => (close.disconnect(), on.disconnect());
  }, []);
  const running = auto && playing && seen;

  const used = () => {
    setAuto(false);
    if (began.current) return;
    began.current = true;
    track("demo_started");
  };
  const go = (i: number) => (used(), setStep(i));
  const arrows = (e: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: 2 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = (step + by) % 3;
    go(to);
    document.getElementById(`tab-${to}`)?.focus();
  };

  return (
    <section aria-label="One business, three transformations" className="journey">
      <div className="journey-top">
        <h1 className="rise">
          <span className="block text-[16px] leading-6 text-muted">{eyebrow}</span>{" "}
          <span className="journey-lines mt-3 block">
            <span className="block">Websites </span>
            <span className="block">that make </span>
            <span className="block">you money</span>
          </span>
        </h1>
        {children}
      </div>

      <div className="rise [animation-delay:160ms]">
        <div role="tablist" aria-label="See it on one business" onKeyDown={arrows} className="journey-tabs">
          {three.map((t, i) => (
            <button key={t.title} id={`tab-${i}`} role="tab" type="button" aria-selected={i === step} aria-controls={`panel-${i}`} tabIndex={i === step ? 0 : -1} onClick={() => go(i)}>
              <span aria-hidden="true" className="journey-bar">
                {i < step && <span className="is-done" />}
                {i === step && <span key={`${active}${running}`} className={running && i < 2 ? "is-running" : "is-done"} style={{ animationDuration: `${SECONDS[i]}s` }} onAnimationEnd={() => setStep(i + 1)} />}
              </span>
              <span className="journey-name">{t.title}</span> <span className="journey-plain">{t.plain}</span>
            </button>
          ))}
        </div>

        <div ref={stage} data-main data-step={step} className="journey-stage">
          <div id="panel-0" role="tabpanel" aria-labelledby="tab-0" aria-hidden={step !== 0} data-on={step === 0 ? "" : undefined} className="journey-panel">
            <Shot key={b.page} id={b.page} page={b.page} stops={b.wide} label={`Example website for ${shown} on a computer`} near={near} name={name} playing={playing && seen && step === 0} />
          </div>
          <div id="panel-1" role="tabpanel" aria-labelledby="tab-1" aria-hidden={step !== 1} inert={step !== 1} data-on={step === 1 ? "" : undefined} className="journey-panel bg-[#ececee]">
            <Found key={`${b.page}${step === 1}`} b={b} name={shown} />
          </div>
          <div id="panel-2" role="tabpanel" aria-labelledby="tab-2" aria-hidden={step !== 2} inert={step !== 2} data-on={step === 2 ? "" : undefined} className="journey-panel bg-[#dcdcdf]">
            <Handled key={b.page} b={b} name={shown} on={step === 2 && seen} onYes={() => (used(), track("demo_finished"))} />
          </div>

          <div className="journey-words">
            <span className="float-right ml-3 text-[13px] leading-6 lg:hidden">Example</span>
            <p className="text-[17px] leading-6 lg:text-[clamp(17px,1.6vw,22px)] lg:leading-[1.3]">{three[step].line}</p>
            <div className="mt-3 lg:mt-6">
              <label htmlFor="your-name" className="text-[14px]">
                Your business name
              </label>
              <input
                id="your-name"
                value={typed}
                onFocus={used}
                onChange={(e) => (setTypedName(e.target.value), setPicked(b.page))}
                maxLength={40}
                placeholder={b.name}
                autoComplete="organization"
                enterKeyHint="done"
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              />
              <div role="group" aria-label="Kind of business" className="mt-3 flex flex-wrap gap-2">
                {businesses.map(({ kind, page }, i) => (
                  <button key={kind} type="button" aria-pressed={i === active} onClick={() => (used(), setActive(i), setPicked(page))} className={`h-11 whitespace-nowrap rounded-full px-3.5 text-[14px] transition ${i === active ? "bg-black text-white" : "bg-white/50 hover:bg-white"}`}>
                    {kind}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <span className="absolute right-7 top-4 z-[2] text-[13px] leading-6 max-lg:hidden">Example</span>
        </div>
        <div className="mt-3 flex min-h-11 items-center justify-between gap-4 text-[14px] leading-5 text-muted lg:text-[16px]">
          <p>One joined-up digital experience, designed around the business.</p>
          <span className="-mr-3 shrink-0">
            <Pause playing={playing} onChange={setPlaying} what="the example" />
          </span>
        </div>
      </div>
      {/* The other businesses' pictures load early, so none starts as an empty box. */}
      <div className="hidden" aria-hidden="true">
        {seen && businesses.flatMap(({ page }) => ["w", "t"].map((v) => shots[`${page}-${v}`])).flatMap((s) => [s.src, s.front]).map((src) => <Image key={src} src={src} alt="" width={10} height={10} sizes="95vw" />)}
      </div>
      <p aria-live="polite" className="sr-only">
        {name ? `${name} is now in all three examples.` : ""}
      </p>
    </section>
  );
}

const host = (name: string) => `${name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "").slice(0, 26) || "yourbusiness"}.com`;

function Initial({ b, name }: { b: Business; name: string }) {
  return (
    <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] text-white" style={{ background: b.color }}>
      {name.replace(/^your\s+/i, "").charAt(0).toUpperCase()}
    </span>
  );
}

// The same business in three places people look. It shows how a listing can read, never a rank or a real recommendation.
function Found({ b, name }: { b: Business; name: string }) {
  return (
    <div className="journey-body found">
      <div className="card come" style={{ "--n": 0 } as React.CSSProperties}>
        <p className="kind">Search</p>
        <p className="mt-2 flex items-center gap-3">
          <Initial b={b} name={name} />
          <span className="min-w-0 text-[14px] leading-5">
            <span className="block truncate">{name}</span>
            <span className="block truncate text-[#5c5c5c]">{host(name)}</span>
          </span>
        </p>
        <p className="mt-2 text-[17px] leading-6 tracking-[-0.01em] lg:text-[22px] lg:leading-7">{b.title}</p>
        <p className="mt-1 text-[14px] leading-5 text-[#4a4a4a] lg:text-[16px] lg:leading-6">{b.text}</p>
      </div>
      <div className="card come overflow-clip !p-0" style={{ "--n": 1 } as React.CSSProperties}>
        <Streets color={b.color} />
        <div className="relative p-4 lg:p-5">
          <p className="kind">Maps</p>
          <p className="mt-1 truncate text-[16px] leading-6 lg:text-[17px]">{name}</p>
          <p className="text-[14px] leading-5 text-[#4a4a4a]">{b.near}</p>
        </div>
      </div>
      <div className="card come" style={{ "--n": 2 } as React.CSSProperties}>
        <p className="kind">AI assistant</p>
        <p className="mt-3 ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-md bg-[#ececee] px-3.5 py-2 text-[14px] leading-5 lg:text-[16px] lg:leading-6">{b.ask}</p>
        <p className="mt-3 text-[16px] leading-6 lg:text-[17px]">
          {name} {b.answer}
        </p>
      </div>
    </div>
  );
}

function Streets({ color }: { color: string }) {
  return (
    <div aria-hidden="true" className="relative h-[84px] bg-[#e3e3e6] sm:h-[130px]">
      <svg viewBox="0 0 320 130" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" className="absolute inset-0 h-full w-full">
        <path d="M-10 96 330 58M-10 34 330 8M46-10 74 140M128-10 150 140M214-10 228 140M284-10 296 140" strokeWidth="7" />
        <path d="M-10 66C80 40 180 118 330 100" strokeWidth="13" />
      </svg>
      <svg viewBox="0 0 42 60" className="absolute left-1/2 top-1/2 h-[58px] -translate-x-1/2 -translate-y-1/2">
        <path d="M21 60C7 41 0 31 0 21a21 21 0 0 1 42 0c0 10-7 20-21 39Z" fill={color} />
        <circle cx="21" cy="21" r="8" fill="#fff" />
      </svg>
    </div>
  );
}

// One message, from arriving to done. It stops and waits for a yes, because a person has the last word.
const AT = [0, 900, 2000, 3100];
function Handled({ b, name, on, onYes }: { b: Business; name: string; on: boolean; onYes: () => void }) {
  const { from, at, via, says, read, check, reply, done } = b.job;
  const [n, setN] = useState(0);
  const [yes, setYes] = useState(false);
  useEffect(() => {
    if (!on) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(4);
    const all = AT.map((ms, i) => setTimeout(() => setN((was) => Math.max(was, i + 1)), ms + 250));
    return () => all.forEach(clearTimeout);
  }, [on]);
  const part = (i: number) => ({ "data-in": n >= i ? "" : undefined });
  return (
    <div className="journey-body handled">
      <div className="card part" {...part(1)}>
        <p className="kind flex justify-between gap-3">
          <span>{via}</span>
          <span>{at}</span>
        </p>
        <p className="mt-2 text-[16px] leading-[22px] lg:text-[20px] lg:leading-7">
          {from}: “{says}”
        </p>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:gap-4">
        <div className="card part max-sm:!py-3" {...part(2)}>
          <p className="kind">Understood</p>
          <dl className="mt-1.5 text-[14px] leading-5 lg:text-[16px] lg:leading-6">
            {read.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-[#5c5c5c]">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="card part max-sm:!py-3" {...part(3)}>
          <p className="kind">Checked</p>
          <p className="mt-1.5 text-[14px] leading-5 lg:text-[16px] lg:leading-6">
            <span className="text-[#5c5c5c]">{check[0]}</span>
            <span className="block">{check[1]}</span>
          </p>
        </div>
      </div>
      <div className="card part !bg-black text-white" {...part(4)}>
        <p className="kind !text-[#b4b4b4]">{yes ? `Sent from ${name}` : "Reply ready. Your call."}</p>
        <p className="mt-2 text-[16px] leading-[22px] lg:text-[20px] lg:leading-7">{reply}</p>
        <div className="mt-3 grid min-h-[68px] items-end lg:mt-4">
          {yes ? (
            <ul className="grid gap-1 text-[14px] leading-5 lg:text-[16px] lg:leading-6">
              {done.map((d, i) => (
                <li key={d} className="come flex gap-2.5" style={{ "--n": i } as React.CSSProperties}>
                  <Tick /> {d}
                </li>
              ))}
            </ul>
          ) : (
            <button type="button" onClick={() => (setYes(true), onYes())} className="h-11 w-full rounded-full bg-white px-5 text-[16px] font-medium text-black transition hover:bg-white/85 focus-visible:outline-white sm:w-fit">
              Yes, send it
            </button>
          )}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {yes ? `Example: sent. ${done.join(". ")}.` : ""}
      </p>
    </div>
  );
}
