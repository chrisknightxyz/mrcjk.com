import { site, type ServiceId } from "@/content/site";
import { find, lines, priceLabel, tidy, totals } from "@/lib/basket";
import { clean, uuid } from "@/lib/clean";
import { CURRENCY, currencyName, price } from "@/lib/currency";
import { rowsHtml, rowsText, sendEmail, type Row } from "@/lib/email";
import { isEmail } from "@/lib/is-email";
import { mailbox } from "@/lib/leads";
import { code, overLimit, overToday } from "@/lib/limit";
import { linksOn, seal, type Quote } from "@/lib/pay-link";
import { sourceLine } from "@/lib/source";
import { redis, together, tryAgain } from "@/lib/store";

// An order sent while online payment is off is a request. It's saved first, then emailed to Chris. If the email
// fails it stays on the "untold" list and /api/cron/enquiries sends it again. The visitor is only told "thanks"
// once it's saved or emailed.

export type Enquiry = {
  id: string;
  at: string;
  name: string;
  email: string;
  business: string;
  picks: ServiceId[];
  selfHost: boolean; // Said they'd host it themselves.
  talk?: boolean; // Wants AI automation too, agreed on a call.
  source: string;
};

const YEAR = 365 * 24 * 60 * 60;
const UNTOLD = "enquiries:untold";
const key = (id: string) => `enquiry:${id}`;

export type Field = "business" | "name" | "email" | "picks";

export function readEnquiry(body: Record<string, unknown>): { enquiry: Enquiry } | { field: Field } {
  const picks = tidy(body.picks);
  const enquiry: Enquiry = {
    id: uuid(body.id) ?? crypto.randomUUID(),
    at: new Date().toISOString(),
    name: clean(body.name, 100),
    email: clean(body.email, 200),
    business: clean(body.business, 120),
    picks,
    selfHost: body.selfHost === true && !picks.includes("hosting"),
    ...(body.talk === true && !picks.includes("retainer") && { talk: true }),
    source: sourceLine(body.source),
  };
  if (!picks.length) return { field: "picks" };
  if (!enquiry.name) return { field: "name" };
  if (!enquiry.business) return { field: "business" };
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

const isWebsite = (e: Enquiry) => e.picks.includes("website");

// What they asked for and its listed price, to start their payment links from.
function quoteFor(e: Enquiry): Quote {
  const all = lines(e.picks);
  const cents = (some: typeof all) => some.reduce((n, l) => n + l.amount, 0) * 100;
  const once = all.filter((l) => !l.monthly);
  return {
    kind: "quote",
    id: e.id,
    business: e.business,
    currency: CURRENCY,
    what: all.filter((l) => l.id !== "rush" && l.id !== "hosting").map((l) => l.name).join(", ").slice(0, 120),
    once: cents(once.filter((l) => l.id !== "rush")),
    monthly: cents(all.filter((l) => l.monthly)),
    halves: isWebsite(e),
    ...(e.picks.includes("rush") && { upfront: cents(all.filter((l) => l.id === "rush")) }),
  };
}

export function ownerRows(e: Enquiry): Row[] {
  const t = totals(e.picks);
  const parts = [`From ${price(t.today)} to start${t.monthly ? ", then every month" : ""}`, t.later && `from ${price(t.later)} when completed`, t.atLaunch && `from ${price(t.atLaunch)} a month from launch`];
  return [
    ["Business", e.business],
    ["Name", e.name],
    ["Email", e.email],
    ["Wants", e.picks.map((p) => find(p).title).join(", ")],
    ...(e.talk ? ([["Also wants", `AI automation, ${priceLabel(find("automation")).toLowerCase()}. Agree it on a call; it isn't in the price below`]] as Row[]) : []),
    ["Price", `${parts.filter(Boolean).join(", ")} (${currencyName[CURRENCY]})`],
    ...(isWebsite(e) ? ([["Hosting", e.picks.includes("hosting") ? "Yes, by you" : e.selfHost ? "They'll host it themselves" : "Not said"]] as Row[]) : []),
    ...(e.source ? ([["Came from", e.source]] as Row[]) : []),
    ["Sent", new Date(e.at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })],
    ...(linksOn() ? ([["Get paid", `Make their payment links: ${site.url}/quote/${seal(quoteFor(e))}`]] as Row[]) : []),
    ["Promised", `A link to pay${isWebsite(e) ? " the first half, then a homepage draft within 24 hours of paying" : ""}${e.picks.includes("rush") ? ", and a first version of every page within 24 hours of paying and finishing the brief" : ""}`],
  ];
}

export const tellOwner = (e: Enquiry) => {
  const rows = ownerRows(e);
  return sendEmail({
    id: `enquiry-${e.id}`,
    to: site.email,
    replyTo: e.email,
    subject: `${isWebsite(e) ? "Website request" : "New request"}: ${e.business}`,
    text: rowsText(rows),
    html: rowsHtml(rows),
  });
};

// The visitor's own copy. It repeats nothing they typed, so the form can't be used to send someone
// else a message, and each address and the site as a whole have a daily cap.
export async function tellVisitor(e: Enquiry) {
  const day = 24 * 60 * 60;
  if (await overLimit(`confirm:${code(mailbox(e.email))}`, 2, day)) return false;
  // Kept low so these can't use up the email plan's daily allowance, which Chris's own emails need.
  if (await overToday("confirm:all", 30)) return false;
  const next = isWebsite(e)
    ? "I'll review your scope of work, then email you the final price and a link to pay the first half. Your homepage draft follows within 24 hours of paying, and the second half is due when the site is completed."
    : "I'll review your scope of work, then email you the final price and a link to pay. We start from there. There's nothing to pay until then.";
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
