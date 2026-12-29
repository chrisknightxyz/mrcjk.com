"use client";

import { useId, useRef, useState } from "react";
import { isEmail } from "@/lib/is-email";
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
export const EMPTY: Details = { business: "", town: "", name: "", email: "", code: "GB +44", phone: "", website: "" };

const FIELD = "rounded bg-card ring-1 ring-inset ring-ink/50 outline-none transition-shadow focus:ring-2 focus:ring-ink";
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
  children,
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
  children?: React.ReactNode;
}) {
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
    `Town: ${form.town || "-"}`,
    `Looking for: ${services.join(", ")}`,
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
    // To the middle, clear of the tabs that stay at the top.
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
    setStatus("sending");
    setErrors({});
    const what = JSON.stringify({ ...form, phone, services, bundle, draft, notes, leaveBlank });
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
    }
  }

  if (sent) {
    return (
      <div role="status">
        <h2 tabIndex={-1} className="t-lg break-words outline-none">
          Thanks, {form.name.trim().split(" ")[0]}.
        </h2>
        <p className="t-md mt-4 max-w-[46ch] break-words text-body">
          {draft
            ? `Your request is with me. I'll send the homepage draft for ${form.business} to ${form.email} within 24 hours. You pay once you've approved it.`
            : `Your request is with me. I'll email ${form.email} with the price and the next step.`}
        </p>
        {confirmed && <p className="mt-3 text-body">I&apos;ve emailed you a confirmation. If it isn&apos;t there, check your spam folder.</p>}
        <a href={contact.calUrl} className="btn btn-main mt-8">
          Book a call
        </a>
      </div>
    );
  }

  const failed = status === "failed" || status === "busy";
  return (
    <form ref={el} onSubmit={submit} noValidate>
      <p className="text-muted">Last step</p>
      <h2 tabIndex={-1} className="t-lg mt-2 outline-none">
        Your details
      </h2>
      <p className="mt-3 text-body">
        {draft
          ? "I'll design your homepage and send it within 24 hours. You pay once you've approved it."
          : "I'll email you with the price and the next step."}
      </p>

      {children}

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <Field label="Business name" name="business" maxLength={120} value={form.business} onChange={set("business")} error={errors.business} autoComplete="organization" required />
        <Field label="Town or city" name="town" maxLength={80} value={form.town} onChange={set("town")} error={errors.town} autoComplete="address-level2" required={draft} />
        <Field label="Your name" name="name" maxLength={100} value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" required />
        <Field label="Email" name="email" maxLength={200} type="email" inputMode="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" autoCapitalize="none" spellCheck={false} required />
        <PhoneField code={form.code} onCode={(code) => onDetails({ ...form, code })} value={form.phone} onChange={set("phone")} />
        <Field label="Website or Facebook page" name="website" maxLength={200} inputMode="url" value={form.website} onChange={set("website")} autoComplete="url" autoCapitalize="none" spellCheck={false} className="sm:col-span-2" />
      </div>
      {/* Hidden from people; bots fill it in and are dropped. Its name means nothing to browser autofill. */}
      <input type="text" name="leave_blank" value={leaveBlank} onChange={(e) => setLeaveBlank(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {failed && (
        <div role="alert" className="dusk mt-6 p-5">
          <p className="font-medium">{status === "busy" ? "That's a few requests in a row, so this one wasn't sent." : "That didn't send, so I haven't got your request yet."}</p>
          <p className="mt-1 text-body">Send it to me directly. Everything you typed is filled in.</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(summary)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-lamp"
            >
              Send on WhatsApp
            </a>
            <a href={mailto("New request", summary)} className="btn btn-line">
              Send by email
            </a>
          </div>
        </div>
      )}

      <p className="mt-6 text-[14px] leading-5 text-muted">
        No payment now. I use these details to answer your request.{" "}
        <a href="/privacy" target="_blank" className="link">
          Privacy
        </a>
      </p>
      <div className="mt-6 flex items-center justify-between gap-4">
        <button type="button" onClick={onBack} disabled={status === "sending"} className="link min-h-11 disabled:opacity-50">
          Back
        </button>
        <button
          type="submit"
          aria-disabled={status === "sending"}
          className="btn btn-main shrink-0"
        >
          {status === "sending" ? "Sending…" : failed ? "Try again" : "Send my request"}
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
      <label htmlFor={id} className="mb-1.5 block text-body">
        {label}
        {!required && <span className="text-muted"> (optional)</span>}
      </label>
      <input
        {...props}
        id={id}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 w-full px-4 text-[16px] ${FIELD} ${error ? "!ring-danger" : ""}`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[14px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

// Calling codes, the UK first. The visitor picks one; it's sent with the number.
const codes = [
  ["GB", "+44"],
  ["IE", "+353"],
  ["US", "+1"],
  ["CA", "+1"],
  ["AU", "+61"],
  ["FR", "+33"],
  ["DE", "+49"],
  ["ES", "+34"],
  ["IT", "+39"],
  ["NL", "+31"],
  ["AE", "+971"],
  ["ZA", "+27"],
  ["IN", "+91"],
  ["TH", "+66"],
] as const;
const flag = (cc: string) => String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0)));

function PhoneField({ code, onCode, ...props }: { code: string; onCode: (v: string) => void } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="sm:col-span-2">
      <label htmlFor={id} className="mb-1.5 block text-body">
        Phone<span className="text-muted"> (optional)</span>
      </label>
      <div className={`flex h-12 items-center ${FIELD} focus-within:ring-2 focus-within:ring-ink`}>
        <select
          aria-label="Country code"
          value={code}
          onChange={(e) => onCode(e.target.value)}
          className="h-full shrink-0 cursor-pointer appearance-none bg-transparent pl-4 pr-2 text-[16px] outline-none focus-visible:underline"
        >
          {codes.map(([cc, dial]) => (
            <option key={cc} value={`${cc} ${dial}`}>
              {flag(cc)} {dial}
            </option>
          ))}
          <option value="Other">Other</option>
        </select>
        <span aria-hidden="true" className="h-6 w-px bg-ink/20" />
        <input {...props} id={id} name="phone" type="tel" maxLength={30} autoComplete="tel-national" className="h-full min-w-0 flex-1 bg-transparent px-3 text-[16px] outline-none" />
      </div>
    </div>
  );
}
