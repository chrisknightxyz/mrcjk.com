import { questions, services as catalogue, site } from "@/content/site";
import { basketLines, findBundle, onceFrom, price } from "@/lib/basket";
import { asCurrency, currencyName, type Currency } from "@/lib/currency";
import { isEmail } from "@/lib/is-email";
import { rowsHtml, rowsText, sendEmail, type Row } from "@/lib/email";
import { code, overLimit, overToday } from "@/lib/limit";
import { linksOn, seal, type Quote } from "@/lib/pay-link";
import { redis, together, tryAgain } from "@/lib/store";

// An enquiry is saved first, then emailed to Chris. If the email fails it stays on the "untold" list and
// /api/cron/enquiries sends it again. The visitor is only told "thanks" once it's saved or emailed.

export type Enquiry = {
  id: string;
  at: string;
  draft: boolean;
  name: string;
  email: string;
  phone: string;
  website: string;
  business: string;
  town: string; // city and country
  services: string[];
  bundle: string | null;
  currency?: Currency; // the prices they were shown; dollars if an older one doesn't say
  notes: Row[];
};

const YEAR = 365 * 24 * 60 * 60;
const UNTOLD = "enquiries:untold";
const key = (id: string) => `enquiry:${id}`;

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "").trim().slice(0, max) : "");
// Only what the form offers, so nobody can add rows of their own to Chris's email.
const LABELS = [...questions.map((q) => q.label), "Asked about"];
const OFFERED = new Set([...catalogue.map((s) => s.title), ...questions.flatMap((q) => q.options)]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Field = "business" | "town" | "name" | "email";

export function readEnquiry(body: Record<string, unknown>): { enquiry: Enquiry } | { field: Field } {
  const enquiry: Enquiry = {
    id: typeof body.id === "string" && UUID.test(body.id) ? body.id.toLowerCase() : crypto.randomUUID(),
    at: new Date().toISOString(),
    draft: body.draft === true,
    name: clean(body.name, 100),
    email: clean(body.email, 200),
    phone: clean(body.phone, 40),
    website: clean(body.website, 200),
    business: clean(body.business, 120),
    town: clean(body.town, 80),
    services: Array.isArray(body.services) ? body.services.map((s) => clean(s, 80)).filter((s) => OFFERED.has(s)).slice(0, 30) : [],
    bundle: typeof body.bundle === "string" ? (findBundle(body.bundle)?.id ?? null) : null,
    currency: asCurrency(body.currency),
    notes: Array.isArray(body.notes)
      ? body.notes
          .filter((n): n is [unknown, unknown] => Array.isArray(n) && n.length === 2)
          .slice(0, 10)
          .map(([k, v]) => [clean(k, 40), clean(v, 200)] as Row)
          .filter(([k, v]) => LABELS.includes(k) && v)
      : [],
  };
  if (!enquiry.business) return { field: "business" };
  if (enquiry.draft && !enquiry.town) return { field: "town" };
  if (!enquiry.name) return { field: "name" };
  if (!isEmail(enquiry.email)) return { field: "email" };
  return { enquiry };
}

// Saves an enquiry, once. Returns "told" when this one was already saved and emailed.
export async function saveEnquiry(e: Enquiry): Promise<"new" | "untold" | "told"> {
  tryAgain();
  const fresh = !(await redis<number>("EXISTS", key(e.id)));
  if (!fresh) return (await redis<number>("SISMEMBER", UNTOLD, e.id)) ? "untold" : "told";
  // Written and listed together, so it can't be saved without Chris being told.
  await together(["SET", key(e.id), JSON.stringify(e), "EX", YEAR], ["SADD", UNTOLD, e.id]);
  return "new";
}

export const isSaved = async (id: string) => !!(await redis<number>("EXISTS", key(id)).catch(() => 0));
export const markTold = (id: string) => redis("SREM", UNTOLD, id);
export const untoldCount = () => redis<number>("SCARD", UNTOLD);

// What they asked for and its listed price, to start their payment links from.
function quoteFor(e: Enquiry): Quote {
  const lines = basketLines(e.services, e.bundle, asCurrency(e.currency));
  const sum = (monthly: boolean) => lines.filter((l) => l.monthly === monthly).reduce((n, l) => n + l.amount, 0) * 100;
  const bundle = findBundle(e.bundle);
  const what = [bundle?.name, ...e.services.filter((t) => !bundle?.includes.includes(t))].filter(Boolean).join(", ") || "Website";
  return { kind: "quote", id: e.id, business: e.business, currency: asCurrency(e.currency), what: what.slice(0, 120), once: sum(false), monthly: sum(true), halves: e.draft };
}

export function ownerRows(e: Enquiry): Row[] {
  const known = e.services.filter((t) => catalogue.some((s) => s.title === t));
  const currency = asCurrency(e.currency);
  const lines = basketLines(known, e.bundle, currency);
  const once = lines.filter((l) => !l.monthly).reduce((n, l) => n + l.amount, 0);
  const monthly = lines.filter((l) => l.monthly).reduce((n, l) => n + l.amount, 0);
  return [
    ["Business", e.business],
    ["Location", e.town || "-"],
    ["Name", e.name],
    ["Email", e.email],
    ["Phone", e.phone || "-"],
    ["Website", e.website || "-"],
    ...(e.bundle ? ([["Package", findBundle(e.bundle)!.name]] as Row[]) : []),
    ["Wants", e.services.join(", ") || "-"],
    ...(lines.length ? ([["Basket", [once ? `${onceFrom(lines) ? "from " : ""}${price(once, currency)} one-off` : "", monthly ? `${price(monthly, currency)} a month` : ""].filter(Boolean).join(", ") + ` (${currencyName[currency]})`]] as Row[]) : []),
    ...e.notes,
    ["Sent", new Date(e.at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })],
    ...(linksOn() ? ([["Get paid", `Agree the price, then make their payment links: ${site.url}/quote/${seal(quoteFor(e))}`]] as Row[]) : []),
    ["Promised", e.draft ? "A link to pay the first half, then a homepage draft within 24 hours of paying" : "A reply with the price and next step"],
  ];
}

export const tellOwner = (e: Enquiry) => {
  const rows = ownerRows(e);
  return sendEmail({
    id: `enquiry-${e.id}`,
    to: site.email,
    replyTo: e.email,
    subject: e.draft ? `Website request: ${e.business}` : `New request: ${e.business}`,
    text: rowsText(rows),
    html: rowsHtml(rows),
  });
};

// The same inbox however it's written: sam+anything@ is sam@, and Gmail ignores dots.
function mailbox(email: string) {
  const [name, domain] = email.toLowerCase().split("@");
  const base = name.split("+")[0];
  return `${/^(gmail|googlemail)\.com$/.test(domain) ? base.replaceAll(".", "") : base}@${domain}`;
}

// The visitor's own copy. It repeats nothing they typed, so the form can't be used to send someone
// else a message, and each address and the site as a whole have a daily cap.
export async function tellVisitor(e: Enquiry) {
  const day = 24 * 60 * 60;
  if (await overLimit(`confirm:${code(mailbox(e.email))}`, 2, day)) return false;
  // Kept low so these can't use up the email plan's daily allowance, which Chris's own emails need.
  if (await overToday("confirm:all", 30)) return false;
  const next = e.draft
    ? "I'll email you a link to pay the first half. Your homepage draft follows within 24 hours of paying, and the second half is due when the site is completed."
    : "I'll email you with the price and the next step. There's nothing to pay until we've agreed it.";
  return sendEmail({
    id: `confirm-${e.id}`,
    to: e.email,
    replyTo: site.email,
    subject: "I've got your request",
    text: `Thanks for your request. It's with me.\n\n${next}\n\nAnything to add or change? Reply to this email. If you didn't send this, reply and I'll delete it.\n\nChris Knight\n${site.url}`,
  });
}

// More than this waiting at once is a flood or a long outage, so they go in one email, not one each.
const MANY = 10;

// Past the day's cap, everything still waiting goes in shared emails, two hours apart. However long a
// flood lasts, that leaves room in the email plan's daily allowance for what matters.
const FLOOD = "enquiries:flood";
const SENT = "enquiries:digest";
export const markFlood = () => redis("SET", FLOOD, 1, "EX", 24 * 60 * 60);

async function sendTogether(some: Enquiry[]) {
  const all = [...some].sort((a, b) => a.at.localeCompare(b.at));
  const text = all.map((e) => rowsText(ownerRows(e))).join("\n\n----\n\n");
  const subject = all.length === 1 ? "1 request waiting" : `${all.length} requests waiting`;
  if (!(await sendEmail({ id: `digest-${code(all.map((e) => e.id).join())}`, to: site.email, subject, text }))) return false;
  for (const e of all) await markTold(e.id);
  return true;
}

// Sends every enquiry Chris hasn't been told about. Returns how many are still waiting.
export async function retryUntold() {
  const flood = !!(await redis("GET", FLOOD));
  if (flood && (await redis("GET", SENT))) return untoldCount();
  const ids = (await redis<string[]>("SMEMBERS", UNTOLD)).sort(() => Math.random() - 0.5).slice(0, 200);
  const waiting: Enquiry[] = [];
  for (const id of ids) {
    const saved = await redis<string | null>("GET", key(id));
    if (saved) waiting.push(JSON.parse(saved) as Enquiry);
    else await markTold(id); // Deleted, or over a year old.
  }
  if (waiting.length && (flood || waiting.length > MANY)) {
    // If one bad request gets the email refused, a random half without it still goes, and so on each run.
    const half = Math.ceil(waiting.length / 2);
    let sent = await sendTogether(waiting);
    if (!sent && waiting.length > 1) for (const part of [waiting.slice(0, half), waiting.slice(half)]) sent = (await sendTogether(part)) || sent;
    if (sent && flood) await redis("SET", SENT, 1, "EX", 2 * 60 * 60 - 60);
  } else {
    for (const e of waiting) {
      if (!(await tellOwner(e))) continue;
      await markTold(e.id);
      // Their own copy failed too. Hours later it would only confuse.
      if (Date.now() - Date.parse(e.at) < 6 * 60 * 60 * 1000) await tellVisitor(e);
    }
  }
  return untoldCount();
}
