"use client";

import { useEffect, useRef, useState } from "react";
import { Marks } from "@/components/logos";
import { Pause } from "@/components/pause";
import { Tick } from "@/components/ui";
import { jobs, type Job } from "@/content/jobs";
import { track } from "@/lib/track";
import "./workflow.css";

// A job from the moment it arrives to the follow-up, one step at a time. Pick any of the eight. It goes on by itself while it's
// on screen, and stops where a person decides. It's a simulation of one made-up company: nothing is connected or sent.
const steps = ["Arrives", "Gets understood", "Fills the gap", "Prepares it", "Checks with you", "Does it", "Follows up"];
const DECIDE = 4;
const SECONDS = 3.2;

export function Workflow() {
  const box = useRef<HTMLDivElement>(null);
  const began = useRef(false);
  const [pick, setPick] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const job = jobs[pick];
  const waits = at === DECIDE && job.who === "you";

  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || !seen || waits || at === steps.length - 1) return;
    const t = setTimeout(() => setAt(at + 1), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [playing, seen, waits, at, pick]);

  const used = () => {
    if (began.current) return;
    began.current = true;
    track("demo_started", { demo: "workflow" });
  };
  const choose = (i: number) => (used(), setPick(i), setAt(0));
  const keys = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = (pick + by + jobs.length) % jobs.length;
    choose(to);
    document.getElementById(`job-${to}`)?.focus();
  };

  return (
    <div ref={box} data-main>
      <div className="paper flow-box">
        <div role="tablist" aria-label="Pick a job" onKeyDown={keys} className="flow-jobs">
          {jobs.map((j, i) => (
            <button key={j.id} id={`job-${i}`} role="tab" type="button" aria-selected={i === pick} aria-controls="job" tabIndex={i === pick ? 0 : -1} onClick={() => choose(i)}>
              {j.title}
            </button>
          ))}
        </div>
        <div id="job" role="tabpanel" aria-labelledby={`job-${pick}`} className="flow-main">
          <div>
            <div className="flex items-center justify-between gap-4 text-[14px] leading-5 text-[#4a4a4a]">
              <span>Simulation: a made-up plumbing company</span>
              <span className="flex shrink-0 gap-2.5">
                <Marks ids={job.logos} />
              </span>
            </div>
          </div>
          <ol className="flow-steps">
            {steps.map((s, i) => (
              <li key={s} data-state={i < at ? "past" : i === at ? "now" : "next"}>
                <button type="button" aria-current={i === at ? "step" : undefined} onClick={() => (used(), setAt(i))}>
                  <i aria-hidden="true" />
                  <span className="flow-title">{i === DECIDE && job.who === "alone" ? "Checks your rule" : s}</span>
                  {i < at && <span className="flow-so-far">{soFar(job, i)}</span>}
                </button>
                {i === at && (
                  <div key={`${pick}${at}`} className="flow-now">
                    <div className="come" style={{ "--n": -1 } as React.CSSProperties}>
                      <Step job={job} at={at} onYes={() => (used(), track("demo_finished", { demo: "workflow" }), setAt(DECIDE + 1))} />
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <div className="-mx-2 flex items-center justify-between text-[16px]">
            <button type="button" disabled={at === 0} onClick={() => (used(), setAt(at - 1))} className="h-11 rounded-full px-3 transition-opacity disabled:opacity-0">
              Back
            </button>
            <span className="flex items-center">
              <Pause playing={playing} onChange={setPlaying} what="the simulation" />
              {at === steps.length - 1 ? (
                <button type="button" onClick={() => choose((pick + 1) % jobs.length)} className="h-11 rounded-full px-3">
                  Next job
                </button>
              ) : (
                <button type="button" disabled={waits} onClick={() => (used(), setAt(at + 1))} className="h-11 rounded-full px-3 disabled:opacity-0">
                  Next step
                </button>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// A finished step, in a few words.
const soFar = (job: Job, i: number) => [job.from, job.read[0][1], job.gap[1], job.ready[0], job.who === "you" ? "You said yes" : "Allowed", job.done[0]][i];

const small = "text-[14px] leading-5 text-[#5c5c5c]";
const large = "text-[17px] leading-6 sm:text-[20px] sm:leading-7 sm:tracking-[-0.01em] lg:text-[24px] lg:leading-8";

function Step({ job, at, onYes }: { job: Job; at: number; onYes: () => void }) {
  if (at === 0)
    return (
      <div className="card">
        <p className={small}>{job.from}</p>
        <p className={`mt-2 ${large}`}>“{job.says}”</p>
      </div>
    );
  if (at === 1)
    return (
      <dl className="card grid gap-3">
        {job.read.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-6 border-b border-black/10 pb-3 last:border-0 last:pb-0">
            <dt className="text-[16px] leading-6 text-[#5c5c5c]">{k}</dt>
            <dd className={`text-right ${large}`}>{v}</dd>
          </div>
        ))}
      </dl>
    );
  if (at === 2)
    return (
      <div className="grid gap-3">
        <p className={`card ${large}`}>{job.gap[0]}</p>
        <p className={`come ml-auto w-fit rounded-[20px] bg-black px-5 py-4 text-white ${large}`} style={{ "--n": 5 } as React.CSSProperties}>
          {job.gap[1]}
        </p>
      </div>
    );
  if (at === 3 || (at === DECIDE && job.who === "you"))
    return (
      <div className="card">
        <p className={small}>{job.ready[0]}</p>
        <p className={`mt-2 ${large}`}>{job.ready[1]}</p>
        {at === DECIDE && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-black/10 pt-4 sm:mt-6 sm:pt-5">
            <button type="button" onClick={onYes} className="h-11 rounded-full bg-black px-6 text-[16px] font-medium text-white transition hover:bg-black/80 max-sm:w-full">
              Yes, go ahead
            </button>
            <p className="text-[16px] leading-6 text-[#4a4a4a]">{job.rule}</p>
          </div>
        )}
      </div>
    );
  if (at === DECIDE)
    return (
      <div className="card flex items-start gap-4">
        <Tick />
        <p className={`-mt-1 ${large}`}>{job.rule}</p>
      </div>
    );
  if (at === 5)
    return (
      <ul className="card grid gap-4">
        {job.done.map((d) => (
          <li key={d} className="flex items-start gap-4">
            <Tick />
            <span className={`-mt-1 ${large}`}>{d}</span>
          </li>
        ))}
      </ul>
    );
  return (
    <div className="card">
      <p className={small}>Later</p>
      <p className={`mt-2 ${large}`}>{job.after}</p>
    </div>
  );
}
