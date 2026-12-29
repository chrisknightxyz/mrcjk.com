"use client";

import { emptyBasket } from "@/lib/kept-basket";
import { useEffect, useRef, useState } from "react";
import { EMPTY, RequestForm, type Details } from "@/components/request-form";
import { OrderStep } from "@/components/order-step";
import { bundles, questions } from "@/content/site";
import { bundleFor, suggest, unpriced } from "@/lib/order";

type Answers = Record<string, string[]>;
// `order` is what was ticked on the prices step, for the needs it was suggested from.
type Order = { needs: string; titles: string[] };
type Kept = { answers: Answers; details: Details; order: Order | null };

// What's been answered and typed is kept in this tab until the request is sent, so going back,
// closing the dialog or refreshing the page loses nothing.
const KEEP = "start-flow";
function kept(): Kept {
  try {
    const k = JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
    if (k) return { answers: k.answers ?? {}, details: { ...EMPTY, ...k.details }, order: Array.isArray(k.order?.titles) ? k.order : null };
  } catch {}
  return { answers: {}, details: EMPTY, order: null };
}
export const keptBusiness = () => kept().details.business;
const forget = () => {
  try {
    sessionStorage.removeItem(KEEP);
  } catch {}
};

const WEBSITE = ["Website build", "New website", "Redesign my website"];

// Questions, then prices, then details. It fills the dialog, or, with `inline`, the homepage itself.
export function StartFlow({
  need,
  services,
  bundle,
  business,
  checkout,
  inline = false,
  onClose,
  onSending = () => {},
}: {
  need: string | null;
  services: string[];
  bundle: string | null;
  // The name typed on the homepage.
  business?: string;
  checkout: boolean;
  inline?: boolean;
  onClose: () => void;
  onSending?: (on: boolean) => void;
}) {
  // Someone coming from the basket has already said what they want, so what and how much are skipped.
  const asked = services.length ? questions.filter((q) => q.id !== "needs" && q.id !== "budget") : questions;
  const [step, setStep] = useState(0);
  const [start] = useState(kept);
  const [answers, setAnswers] = useState<Answers>(() => ({
    ...start.answers,
    needs: need && questions[0].options.includes(need) ? [need] : (start.answers.needs ?? ["New website"]),
  }));
  const [details, setDetails] = useState<Details>(() => (business?.trim() ? { ...start.details, business: business.trim() } : start.details));
  const [order, setOrder] = useState<Order | null>(start.order);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (sent) return forget();
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({ answers, details, order }));
    } catch {}
  }, [answers, details, order, sent]);

  // Each step starts at its top, with its heading read out.
  const body = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      if (!inline) return;
    }
    const heading = body.current?.querySelector<HTMLElement>("h2");
    heading?.focus({ preventScroll: true });
    body.current?.closest("dialog")?.scrollTo(0, 0);
    if (inline) window.scrollTo({ top: 0, behavior: "instant" });
  }, [step, sent, inline]);

  const progress = sent ? 1 : (step + 1) / (asked.length + 3);
  // What they asked for, as services with prices. Someone from the basket has seen theirs.
  const needs = answers.needs ?? [];
  const offer = suggest(services.length ? [] : needs);
  const priced = offer.core.length > 0;
  const chosen = order?.needs === needs.join() ? order.titles : offer.core;
  const wants = services.length ? services : chosen.length ? [...chosen, ...unpriced(needs)] : needs;
  const sendBundle = services.length ? bundle : (bundleFor(chosen)?.id ?? null);
  const detailsStep = asked.length + (priced ? 1 : 0);
  const draft = wants.some((w) => WEBSITE.includes(w));
  const notes = asked.filter((q) => q.id !== "needs" && answers[q.id]?.length).map((q) => [q.label, answers[q.id].join(", ")] as [string, string]);
  const picked = bundles.find((b) => b.id === bundle);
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

  return (
    <div className="flex min-h-full flex-col">
      <header className={`sticky top-0 z-10 flex items-center gap-4 ${inline ? "mx-auto w-full max-w-xl bg-canvas py-4" : "bg-card px-5 pb-4 pt-5 sm:px-8 sm:pt-6"}`}>
        <div className={`${inline ? "h-px" : "h-1"} flex-1 overflow-hidden rounded-full ${inline ? "bg-ink/15" : "bg-surface"}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Progress">
          <div className="h-full rounded-full bg-ink transition-[width] duration-500 ease-out" style={{ width: `${progress * 100}%` }} />
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:text-ink ${inline ? "" : "bg-surface"}`}>
          ✕
        </button>
      </header>

      <div ref={body} className={`mx-auto flex w-full max-w-xl flex-1 flex-col pb-10 pt-6 sm:pb-12 sm:pt-8 ${inline ? "sm:pt-[7vh]" : "px-5 sm:px-8"}`}>
        {step < asked.length ? (
          <Question
            key={step}
            index={step}
            total={asked.length}
            question={asked[step]}
            selected={answers[asked[step].id] ?? []}
            onChoose={(o) => choose(asked[step], o)}
            onNext={() => setStep(step + 1)}
            onBack={step > 0 ? () => setStep(step - 1) : undefined}
            plain={inline}
            picked={step === 0 && services.length ? [picked && `${picked.name} bundle`, ...extras].filter(Boolean).join(", ") : ""}
          />
        ) : step < detailsStep ? (
          <OrderStep
            offered={[...offer.core, ...offer.more]}
            chosen={chosen}
            onChosen={(titles) => setOrder({ needs: needs.join(), titles })}
            budget={answers.budget?.[0]}
            checkout={checkout && !unpriced(needs).length}
            onNext={() => setStep(step + 1)}
            onBack={() => setStep(step - 1)}
          />
        ) : (
          <div key="details" className="rise">
            <RequestForm draft={draft} services={wants} bundle={sendBundle} notes={notes} details={details} onDetails={setDetails} onBack={() => setStep(step - 1)} sent={sent} onSent={() => { setSent(true); if (services.length) emptyBasket(); }} onSending={onSending} />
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
  plain,
}: {
  index: number;
  total: number;
  question: (typeof questions)[number];
  selected: string[];
  onChoose: (option: string) => void;
  onNext: () => void;
  onBack?: () => void;
  picked: string;
  // Hairline rows instead of filled ones, for the homepage.
  plain: boolean;
}) {
  // A question already answered (after going back) can be passed without choosing again.
  const canContinue = question.multi || selected.length > 0;
  return (
    <fieldset className="rise">
      <legend className="sr-only">{question.title}</legend>
      <p className="text-[14px] text-muted">
        Question {index + 1} of {total}
      </p>
      <h2 tabIndex={-1} className="mt-3 text-balance font-display text-3xl font-light leading-[1.1] tracking-[-0.03em] outline-none sm:text-4xl">
        {question.title}
      </h2>
      {question.hint && <p className="mt-3 text-body">{question.hint}</p>}
      {picked && (
        <p className="mt-4 rounded-2xl bg-stone px-4 py-3 text-sm text-body">
          You picked: <span className="text-ink">{picked}</span>
        </p>
      )}

      <div className={`mt-8 grid ${plain ? "border-t border-ink/10" : "gap-2.5"} ${!plain && question.options.length > 4 && question.options.every((o) => o.length <= 24) ? "sm:grid-cols-2" : ""}`}>
        {question.options.map((o) => {
          const on = selected.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              onClick={() => onChoose(o)}
              className={`flex min-h-14 items-center justify-between gap-3 py-3 text-left transition ${plain ? "border-b text-[17px]" : "rounded-2xl px-5 text-[16px]"} ${
                plain ? (on ? "border-ink" : "border-ink/10 hover:border-ink/40") : on ? "bg-ink text-canvas" : "bg-stone ring-1 ring-inset ring-ink/[0.06] hover:ring-ink/25"
              }`}
            >
              {o}
              <span
                aria-hidden="true"
                className={`flex h-5 w-5 shrink-0 items-center justify-center text-[11px] ${question.multi ? "rounded-md" : "rounded-full"} ${on ? (plain ? "bg-ink text-canvas" : "bg-canvas text-ink") : plain ? "ring-1 ring-ink/25" : "ring-1 ring-ink/15"}`}
              >
                {on ? "✓" : ""}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex items-center justify-between">
        {onBack ? (
          <button type="button" onClick={onBack} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[16px] text-body hover:text-ink">
            ← Back
          </button>
        ) : (
          <span />
        )}
        {canContinue && (
          <button
            type="button"
            onClick={onNext}
            disabled={!selected.length}
            className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[16px] text-canvas transition hover:bg-ink/80 disabled:cursor-not-allowed disabled:opacity-30"
          >
            Continue
          </button>
        )}
      </div>
    </fieldset>
  );
}
