"use client";

import { useEffect, useRef, useState } from "react";
import { EMPTY, RequestForm, type Details } from "@/components/request-form";
import { Tick } from "@/components/tick";
import { bundles, questions, suggestions } from "@/content/site";
import { findService, priceLabel } from "@/lib/basket";
import { emptyBasket } from "@/lib/kept-basket";

type Answers = Record<string, string[]>;
type Kept = { answers: Answers; details: Details };

// What's been answered and typed is kept in this tab until the request is sent, so going back,
// opening another page or refreshing loses nothing.
const KEEP = "start-flow";
// A request that went through after its page was left, so coming back says so.
const DONE = "start-done";
function kept(): Kept {
  try {
    const k = JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
    if (k) return { answers: k.answers ?? {}, details: { ...EMPTY, ...k.details } };
  } catch {}
  return { answers: {}, details: EMPTY };
}
const forget = () => {
  try {
    sessionStorage.removeItem(KEEP);
  } catch {}
};

function done(): (Kept & { draft: boolean }) | null {
  try {
    const k = JSON.parse(sessionStorage.getItem(DONE) ?? "null");
    return k?.details ? k : null;
  } catch {
    return null;
  }
}

const WEBSITE = ["Website build", "New website", "Redesign my website"];

export function StartFlow({ need, services, bundle }: { need: string | null; services: string[]; bundle: string | null }) {
  // Someone coming from the basket has already said what they want, so what and how much are skipped.
  const asked = services.length ? questions.filter((q) => q.id !== "needs" && q.id !== "budget") : questions;
  const [finished] = useState(done);
  const [step, setStep] = useState(0);
  const [start] = useState(() => finished ?? kept());
  const [answers, setAnswers] = useState<Answers>(() => ({
    ...start.answers,
    needs: need && questions[0].options.includes(need) ? [need] : (start.answers.needs ?? ["New website"]),
  }));
  const [details, setDetails] = useState<Details>(start.details);
  const [sent, setSent] = useState(!!finished);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    try {
      sessionStorage.removeItem(DONE);
    } catch {}
    return () => {
      here.current = false;
    };
  }, []);

  useEffect(() => {
    if (sent) {
      try {
        sessionStorage.removeItem(DONE);
      } catch {}
      return forget();
    }
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({ answers, details }));
    } catch {}
  }, [answers, details, sent]);

  // Each step starts at its top, with its heading read out.
  const body = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    const heading = body.current?.querySelector<HTMLElement>("h2");
    heading?.focus({ preventScroll: true });
    const top = body.current?.getBoundingClientRect().top ?? 0;
    if (top < 130 || top > innerHeight / 2) body.current?.scrollIntoView();
  }, [step, sent]);

  const progress = sent ? 1 : (step + 1) / (asked.length + 2);
  const wants = services.length ? services : (answers.needs ?? []);
  const draft = finished ? finished.draft : wants.some((w) => WEBSITE.includes(w));
  const notes = asked.filter((q) => q.id !== "needs" && answers[q.id]?.length).map((q) => [q.label, answers[q.id].join(", ")] as [string, string]);
  const picked = bundles.find((b) => b.id === bundle);
  // What I'd start with, from the first answer. Someone from the menu has already chosen.
  const ideas = services.length ? [] : Array.from(new Set(wants.flatMap((w) => suggestions[w] ?? [])));
  const extras = services.filter((s) => !picked?.includes.includes(s));

  function choose(q: (typeof questions)[number], option: string) {
    const current = answers[q.id] ?? [];
    if (q.multi) {
      setAnswers({ ...answers, [q.id]: current.includes(option) ? current.filter((o) => o !== option) : [...current, option] });
      return;
    }
    setAnswers({ ...answers, [q.id]: [option] });
    // To the step after this one, not "one further", so a double click can't skip a question.
    setTimeout(() => setStep(step + 1), 220);
  }

  function onSent() {
    if (services.length) emptyBasket();
    if (here.current) return setSent(true);
    try {
      // Already sent again, and answered, from the page they came back to.
      if (!sessionStorage.getItem(KEEP)) return;
      forget();
      sessionStorage.setItem(DONE, JSON.stringify({ answers, details, draft }));
    } catch {}
  }

  const total = asked.length;
  return (
    <div ref={body}>
      <div className="h-0.5 bg-ink/15" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Progress">
        <div className="h-full bg-ink transition-[width] duration-500 ease-door" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="mt-5">
        {step < total && !sent ? (
          <Question
            key={step}
            index={step}
            total={total}
            question={asked[step]}
            selected={answers[asked[step].id] ?? []}
            onChoose={(o) => choose(asked[step], o)}
            onNext={() => setStep(step + 1)}
            onBack={step > 0 ? () => setStep(step - 1) : undefined}
            picked={step === 0 && services.length ? [picked && `${picked.name} bundle`, ...extras].filter(Boolean).join(", ") : ""}
          />
        ) : (
          <div key="details" className="step">
            <RequestForm draft={draft} services={wants} bundle={bundle} notes={notes} details={details} onDetails={setDetails} onBack={() => setStep(step - 1)} sent={sent} onSent={onSent}>
              {ideas.length > 0 && (
                <section aria-label="Where I'd start" className="mt-8">
                  <h3 className="font-medium">Where I&apos;d start</h3>
                  <ul className="mt-2">
                    {ideas.map((t) => (
                      <li key={t} className="rule flex justify-between gap-6 py-2 last:border-b">
                        <span>{t}</span>
                        <span className="text-right tabular-nums text-body">{priceLabel(findService(t)!)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[14px] leading-5 text-muted">
                    A guide from your answers. I&apos;ll confirm the price before you pay.
                  </p>
                </section>
              )}
            </RequestForm>
          </div>
        )}
      </div>
    </div>
  );
}

function Question({
  index,
  total,
  question,
  selected,
  onChoose,
  onNext,
  onBack,
  picked,
}: {
  index: number;
  total: number;
  question: (typeof questions)[number];
  selected: string[];
  onChoose: (option: string) => void;
  onNext: () => void;
  onBack?: () => void;
  picked: string;
}) {
  // A question already answered (after going back) can be passed without choosing again.
  const canContinue = question.multi || selected.length > 0;
  return (
    <fieldset className="step min-w-0">
      <legend className="sr-only">{question.title}</legend>
      <p className="text-muted">
        Question {index + 1} of {total}
      </p>
      <h2 tabIndex={-1} className="t-lg mt-2 outline-none">
        {question.title}
      </h2>
      {question.hint && <p className="mt-2 text-body">{question.hint}</p>}
      {picked && (
        <p className="mt-4 text-body">
          You picked: <span className="font-medium text-ink">{picked}</span>
        </p>
      )}

      <div className="mt-6">
        {question.options.map((o) => {
          const on = selected.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              onClick={() => onChoose(o)}
              className={`rule group flex min-h-14 w-full items-center gap-4 py-3 text-left text-[18px] transition-[padding] duration-300 ease-door last:border-b hover:pl-2 ${on ? "font-medium" : ""}`}
            >
              <Tick on={on} round={!question.multi} />
              {o}
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex min-h-11 items-center justify-between">
        {onBack ? (
          <button type="button" onClick={onBack} className="link min-h-11">
            Back
          </button>
        ) : (
          <span />
        )}
        {canContinue && (
          <button type="button" onClick={onNext} disabled={!selected.length} className="btn btn-main">
            Continue
          </button>
        )}
      </div>
    </fieldset>
  );
}
