"use client";

import { useEffect, useRef, useState } from "react";
import { Field, INPUT } from "@/components/funnel";
import { briefFields, site } from "@/content/site";
import { track } from "@/lib/track";

// The brief, after paying for a website. What's typed is kept in this browser until it's sent.
export function BriefForm({ token, id, rush }: { token: string; id: string; rush: boolean }) {
  const KEEP = `brief:${id}`;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [due, setDue] = useState<number | null>(null);
  const busy = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const kept = JSON.parse(localStorage.getItem(KEEP) ?? "null");
      if (kept && typeof kept === "object") setAnswers(kept);
    } catch {}
  }, [KEEP]);
  useEffect(() => {
    if (status !== "sent") return;
    scrollTo(0, 0);
    done.current?.focus({ preventScroll: true });
  }, [status]);

  const set = (name: string, value: string) => {
    const next = { ...answers, [name]: value };
    setAnswers(next);
    if (errors[name]) setErrors({ ...errors, [name]: "" });
    try {
      localStorage.setItem(KEEP, JSON.stringify(next));
    } catch {}
  };
  const fail = (names: string[]) => {
    setErrors(Object.fromEntries(names.map((n) => [n, briefFields.find((f) => f.name === n)?.options ? "Pick one." : "Add this one."])));
    const el = form.current?.querySelector<HTMLElement>(`[name="${names[0]}"]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center" });
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    const missing = briefFields.filter((f) => !f.optional && !answers[f.name]?.trim()).map((f) => f.name);
    if (missing.length) return fail(missing);
    busy.current = true;
    setStatus("sending");
    try {
      const res = await fetch("/api/brief", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, answers }), signal: AbortSignal.timeout(45_000) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        track("brief_sent");
        setDue(data.due);
        setStatus("sent");
        try {
          localStorage.removeItem(KEEP);
        } catch {}
      } else {
        setStatus("failed");
        if (data.field) fail([data.field]);
      }
    } catch {
      setStatus("failed");
    }
    busy.current = false;
  }

  if (status === "sent")
    return (
      <div role="status" className="rise max-w-xl">
        <h2 ref={done} tabIndex={-1} className="text-[30px] leading-[38px] tracking-[-0.014em] outline-none">
          That&apos;s everything <span className="block text-muted">I&apos;ll take it from here</span>
        </h2>
        <p className="mt-4 text-[16px] leading-6 text-body">{briefPromise(rush, due)}</p>
      </div>
    );

  return (
    <form ref={form} onSubmit={send} noValidate className="grid max-w-xl gap-7">
      {briefFields.map((f) => {
        const label = f.optional ? `${f.ask} (optional)` : f.ask;
        if (f.options)
          return (
            <fieldset key={f.name}>
              <legend className="text-[15px]">{label}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {f.options.map((o) => (
                  <label key={o} data-main className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-4 text-[16px] ring-1 ring-inset transition focus-within:ring-2 focus-within:ring-ink ${answers[f.name] === o ? "bg-stone ring-ink" : errors[f.name] ? "ring-danger" : "ring-ink/20 hover:ring-ink/50"}`}>
                    <input type="radio" name={f.name} value={o} checked={answers[f.name] === o} onChange={() => set(f.name, o)} className="h-5 w-5 accent-ink outline-none" />
                    {o}
                  </label>
                ))}
              </div>
              {errors[f.name] && (
                <p role="alert" className="mt-1.5 text-[14px] text-danger">
                  {errors[f.name]}
                </p>
              )}
            </fieldset>
          );
        if (f.long)
          return (
            <div key={f.name}>
              <label htmlFor={f.name} className="text-[15px]">
                {label}
              </label>
              {f.hint && (
                <p id={`${f.name}-hint`} className="text-[14px] leading-5 text-muted">
                  {f.hint}
                </p>
              )}
              <textarea id={f.name} name={f.name} rows={3} maxLength={1500} value={answers[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!errors[f.name]} aria-describedby={[f.hint && `${f.name}-hint`, errors[f.name] && `${f.name}-error`].filter(Boolean).join(" ") || undefined} className={`${INPUT} !h-auto py-3 ${errors[f.name] ? "!ring-danger" : ""}`} />
              {errors[f.name] && (
                <p id={`${f.name}-error`} role="alert" className="mt-1.5 text-[14px] text-danger">
                  {errors[f.name]}
                </p>
              )}
            </div>
          );
        return <Field key={f.name} label={label} name={f.name} hint={f.hint} maxLength={300} value={answers[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} error={errors[f.name]} />;
      })}
      {status === "failed" && !Object.values(errors).some(Boolean) && (
        <p role="alert" className="rounded-xl bg-stone p-4 text-[15px] leading-6">
          That didn&apos;t send. Your answers are still here. Try again, or email {site.email}.
        </p>
      )}
      <button type="submit" data-main disabled={status === "sending"} className="inline-flex h-11 w-full items-center justify-center rounded-full bg-ink px-5 text-[15px] font-medium text-canvas transition hover:bg-ink/80 disabled:opacity-50 sm:max-w-[300px]">
        {status === "sending" ? "Sending…" : "Send my brief"}
      </button>
    </form>
  );
}

const briefPromise = (rush: boolean, due: number | null) =>
  rush && due
    ? `Your 24 hours have started. You'll have a first version of every page by ${new Date(due).toLocaleString("en-US", { weekday: "long", hour: "numeric", minute: "2-digit", timeZoneName: "short" })}.`
    : "Your homepage draft comes by email within 24 hours of paying.";
