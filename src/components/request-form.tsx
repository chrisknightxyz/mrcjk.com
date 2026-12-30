"use client";

import { useId, useRef, useState } from "react";
import { useCurrency } from "@/components/currency";
import { isEmail } from "@/lib/is-email";
import { countries, flag } from "@/lib/countries";
import { fullPhone } from "@/lib/phone";
import { contact, mailto } from "@/content/site";
import { track } from "@/lib/track";

// What was last sent, kept in this tab, so sending the same details again after a refresh is the same request.
const LAST = "start-sent";
function lastSent(): { id: string; what: string } {
  try {
    return JSON.parse(sessionStorage.getItem(LAST) ?? "null") ?? { id: "", what: "" };
  } catch {
    return { id: "", what: "" };
  }
}
function keepLast(v: { id: string; what: string } | null) {
  try {
    if (v) sessionStorage.setItem(LAST, JSON.stringify(v));
    else sessionStorage.removeItem(LAST);
  } catch {}
}

export type Details = { business: string; town: string; name: string; email: string; code: string; phone: string; website: string };
export const EMPTY: Details = { business: "", town: "", name: "", email: "", code: "US +1", phone: "", website: "" };

const FIELD = "ring-1 ring-inset ring-ink/20 outline-none transition placeholder:text-muted focus:ring-2 focus:ring-ink";
const ERRORS: Record<string, string> = {
  business: "Add your business name.",
  town: "Add your town or city.",
  name: "Add your name.",
  email: "Add an email address I can reply to, like name@example.com.",
};

// The last step of the start flow. `draft` requests are for a website and get a homepage draft within
// 24 hours; anything else gets a reply with the price. It posts to /api/enquiry, and says "thanks" only
// once that answers ok. If it can't send, it offers WhatsApp or email with everything filled in.
export function RequestForm({
  draft,
  services,
  bundle,
  notes,
  details: form,
  onDetails,
  onBack,
  sent,
  onSent,
  onSending,
}: {
  draft: boolean;
  services: string[];
  bundle: string | null;
  notes: [string, string][];
  details: Details;
  onDetails: (d: Details) => void;
  onBack: () => void;
  sent: boolean;
  onSent: () => void;
  onSending: (on: boolean) => void;
}) {
  const currency = useCurrency();
  const [status, setStatus] = useState<"idle" | "sending" | "failed" | "busy">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState(false);
  const [leaveBlank, setLeaveBlank] = useState("");
  const el = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  // The same details keep the same id, so sending twice makes one request. Changed details get a new one.
  const last = useRef<{ id: string; what: string } | null>(null);

  const phone = fullPhone(form.code, form.phone);
  const set = (k: keyof Details) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onDetails({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: "" });
  };

  const summary = [
    `Hi Chris, I'm ${form.name}.`,
    "",
    `Business: ${form.business}`,
    `Location: ${form.town || "-"}`,
    `Looking for: ${services.join(", ") || "Not sure yet"}`,
    ...notes.map(([k, v]) => `${k}: ${v}`),
    `Email: ${form.email}`,
    `Phone: ${phone || "-"}`,
    `Website: ${form.website || "-"}`,
  ].join("\n");

  const show = (found: Record<string, string>) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    const field = first && el.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    if (!field) return;
    field.focus({ preventScroll: true });
    // To the middle, clear of the progress bar that stays at the top.
    field.scrollIntoView({ block: "center" });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current) return;
    const missing = ["business", ...(draft ? ["town"] : []), "name", "email"].filter((k) => {
      const v = form[k as keyof Details].trim();
      return k === "email" ? !isEmail(v) : !v;
    });
    if (missing.length) return show(Object.fromEntries(missing.map((k) => [k, ERRORS[k]])));

    sending.current = true;
    onSending(true);
    setStatus("sending");
    setErrors({});
    const what = JSON.stringify({ ...form, phone, services, bundle, draft, notes, currency, leaveBlank });
    const before = last.current ?? lastSent();
    last.current = before.what === what ? before : { id: newId(), what };
    keepLast(last.current);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...JSON.parse(what), id: last.current.id }),
        signal: AbortSignal.timeout(45_000),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        keepLast(null);
        setConfirmed(!!data.confirmed);
        track("enquiry_sent", { draft });
        return onSent();
      }
      if (res.status === 400 && data.field) {
        setStatus("idle");
        return show({ [data.field]: ERRORS[data.field] });
      }
      setStatus(res.status === 429 ? "busy" : "failed");
      track("enquiry_failed");
    } catch {
      setStatus("failed");
      track("enquiry_failed");
    } finally {
      sending.current = false;
      onSending(false);
    }
  }

  if (sent) {
    return (
      <div role="status">
        <h2 tabIndex={-1} className="break-words text-[30px] leading-[38px] tracking-[-0.014em] outline-none">
          Thanks, {form.name.trim().split(" ")[0]}.
        </h2>
        <p className="mt-3 break-words text-body">
          {draft
            ? `Your request is with me. I'll email ${form.email} with a link to pay the first half. The homepage draft for ${form.business} follows within 24 hours of paying.`
            : `Your request is with me. I'll email ${form.email} with the price and the next step.`}
        </p>
        {confirmed && <p className="mt-3 text-body">I&apos;ve emailed you a confirmation. If it isn&apos;t there, check your spam folder.</p>}
        <a href={contact.calUrl} className="mt-8 flex h-11 items-center justify-center whitespace-nowrap rounded-full bg-ink px-5 text-[16px] text-canvas hover:bg-ink/80 sm:inline-flex">
          Book a call
        </a>
      </div>
    );
  }

  const failed = status === "failed" || status === "busy";
  return (
    <form ref={el} onSubmit={submit} noValidate>
      <p className="text-[14px] text-muted">Last step</p>
      <h2 tabIndex={-1} className="mt-3 text-balance text-[30px] leading-[38px] tracking-[-0.014em] outline-none sm:text-[36px] sm:leading-[45px]">
        Your details
      </h2>
      <p className="mt-3 text-body">
        {draft
          ? "I'll email you a link to pay the first half. Your homepage draft follows within 24 hours of paying."
          : "I'll email you with the price and the next step."}
      </p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <Field label="Business name" name="business" maxLength={120} value={form.business} onChange={set("business")} error={errors.business} autoComplete="organization" required />
        <Field label={currency === "gbp" ? "Town or city" : "City and state"} name="town" maxLength={80} value={form.town} onChange={set("town")} error={errors.town} autoComplete="off" required={draft} />
        <Field label="Your name" name="name" maxLength={100} value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" required />
        <Field label="Email" name="email" maxLength={200} type="email" inputMode="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" autoCapitalize="none" spellCheck={false} required />
        <PhoneField code={form.code} onCode={(code) => onDetails({ ...form, code })} value={form.phone} onChange={set("phone")} />
        <Field label="Website or Facebook page" name="website" maxLength={200} inputMode="url" value={form.website} onChange={set("website")} autoComplete="url" autoCapitalize="none" spellCheck={false} className="sm:col-span-2" />
      </div>
      {/* Hidden from people; bots fill it in and are dropped. Its name means nothing to browser autofill. */}
      <input type="text" name="leave_blank" value={leaveBlank} onChange={(e) => setLeaveBlank(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {failed && (
        <div role="alert" className="mt-6 rounded-2xl bg-stone p-4 sm:p-5">
          <p className="text-[15px] text-ink">{status === "busy" ? "That's a few requests in a row, so this one wasn't sent." : "That didn't send, so I haven't got your request yet."}</p>
          <p className="mt-1 text-[15px] text-body">Send it to me directly. Everything you typed is filled in.</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(summary)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full bg-ink px-5 text-[16px] text-canvas hover:bg-ink/80"
            >
              Send on WhatsApp
            </a>
            <a href={mailto("New request", summary)} className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full bg-card px-5 text-[16px] shadow-pill hover:bg-surface">
              Send by email
            </a>
          </div>
        </div>
      )}

      <p className="mt-6 text-sm text-muted">
        I use these details to answer your request.{" "}
        <a href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-ink">
          Privacy
        </a>
      </p>
      <div className="mt-6 grid gap-3 sm:flex sm:flex-row-reverse sm:items-center sm:justify-between">
        <button
          type="submit"
          aria-disabled={status === "sending"}
          className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-ink px-5 text-[16px] text-canvas transition hover:bg-ink/80 aria-disabled:opacity-50"
        >
          {status === "sending" ? "Sending…" : failed ? "Try again" : "Send my request"}
        </button>
        <button type="button" onClick={onBack} disabled={status === "sending"} className="inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-[16px] text-body hover:text-ink disabled:opacity-50">
          ← Back
        </button>
      </div>
    </form>
  );
}

function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function Field({ label, error, required, className = "", ...props }: { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] text-body">
        {label}
        {!required && <span className="text-muted"> (optional)</span>}
      </label>
      <input
        {...props}
        id={id}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-11 w-full rounded-xl bg-card px-4 text-[16px] ${FIELD} ${error ? "!ring-danger" : ""}`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[14px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const countryName = new Intl.DisplayNames(["en"], { type: "region" });
const codes = countries.map((c) => ({ ...c, name: countryName.of(c.cc) ?? c.cc })).sort((a, b) => a.name.localeCompare(b.name, "en"));

function PhoneField({ code, onCode, ...props }: { code: string; onCode: (v: string) => void } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="sm:col-span-2">
      <label htmlFor={id} className="mb-1.5 block text-[14px] text-body">
        Phone<span className="text-muted"> (optional)</span>
      </label>
      <div className={`flex h-11 items-center rounded-xl bg-card ${FIELD} focus-within:ring-2 focus-within:ring-ink`}>
        {/* The list names every country; closed, it shows just the flag and code. */}
        <span className="relative flex h-full shrink-0 items-center rounded-l-xl pl-4 pr-2 text-[16px] focus-within:underline">
          <span aria-hidden="true">{code === "Other" ? code : `${flag(code.slice(0, 2))} ${code.slice(3)}`}</span>
          <select aria-label="Country code" value={code} onChange={(e) => onCode(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer text-[16px] text-ink opacity-0 [&>option]:bg-card">
            {codes.map(({ cc, dial, name }) => (
              <option key={cc} value={`${cc} ${dial}`}>
                {name} ({dial})
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </span>
        <span aria-hidden="true" className="h-6 w-px bg-ink/10" />
        <input {...props} id={id} name="phone" type="tel" maxLength={30} autoComplete="tel-national" className="h-full min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-[16px] outline-none" />
      </div>
    </div>
  );
}
