import { site, type ServiceId } from "@/content/site";
import { find, startLink, tidy } from "@/lib/basket";
import { clean, uuid } from "@/lib/clean";
import { sendEmail, rowsText } from "@/lib/email";
import { isEmail } from "@/lib/is-email";
import { code } from "@/lib/limit";
import { sourceLine } from "@/lib/source";
import { redis, together } from "@/lib/store";

// Someone who gave their email to start an order. It's saved so Chris can see who left before ordering, and
// so one reminder can go out. Reminders to customers are off unless REMINDERS_ENABLED=true.

export type Lead = { id: string; email: string; picks: ServiceId[]; source: string; at: number; talk?: boolean };

const HOUR = 60 * 60 * 1000;
const KEEP = 90 * 24 * 60 * 60;
const OPEN = "leads:open"; // Not ordered yet.
const NEW = "leads:new"; // Chris hasn't been told they left.
const leadKey = (id: string) => `lead:${id}`;

export const remindersOn = () => process.env.REMINDERS_ENABLED === "true";

export function readLead(body: Record<string, unknown>): Lead | null {
  const id = uuid(body.id);
  const email = clean(body.email, 200);
  return id && isEmail(email) ? { id, email, picks: tidy(body.picks), source: sourceLine(body.source), at: Date.now(), ...(body.talk === true && { talk: true }) } : null;
}

export async function saveLead(l: Lead) {
  if (await redis<number>("EXISTS", `ordered:${l.id}`)) return;
  await together(["SET", leadKey(l.id), JSON.stringify(l), "EX", KEEP], ["SADD", OPEN, l.id], ["SADD", NEW, l.id]);
}

// They ordered or sent a request, so nobody should chase them.
export const closeLead = (id: string) => together(["SET", `ordered:${id}`, 1, "EX", KEEP], ["SREM", OPEN, id], ["SREM", NEW, id]);

// The same inbox however it's written: sam+anything@ is sam@, and Gmail ignores dots.
export function mailbox(email: string) {
  const [name, domain] = email.toLowerCase().split("@");
  const base = name.split("+")[0];
  return `${/^(gmail|googlemail)\.com$/.test(domain) ? base.replaceAll(".", "") : base}@${domain}`;
}

const stopKey = (email: string) => `stop:${code(mailbox(email))}`;
const names = (picks: ServiceId[]) => picks.map((p) => find(p).title).join(", ") || "Website";

// One reminder of each kind to an address, ever, unless they asked for none.
async function remind(kind: "order" | "brief", id: string, email: string, subject: string, body: string) {
  if (await redis("EXISTS", stopKey(email))) return true;
  const once = `reminded:${kind}:${code(kind === "order" ? mailbox(email) : id)}`;
  if (await redis("EXISTS", once)) return true;
  const text = `${body}\n\nThis is the only reminder. To get no more emails like this: ${site.url}/stop/${id}\n\nChris Knight\n${site.url}`;
  if (!(await sendEmail({ id: `remind-${kind}-${id}`, to: email, replyTo: site.email, subject, text }))) return false;
  await redis("SET", once, 1, "EX", KEEP);
  return true;
}

export async function stopReminders(id: unknown) {
  const known = uuid(id);
  const saved = known && (await redis<string | null>("GET", leadKey(known)));
  if (!saved) return false;
  await redis("SET", stopKey((JSON.parse(saved) as Lead).email), 1, "EX", 5 * 365 * 24 * 60 * 60);
  return true;
}

// A paid website still waiting for its brief. `lead` is the order it came from, which holds the address.
type Waiting = { lead: string; email: string; link: string; rush: boolean; at: number };
const WAITING = "briefs:waiting";
export const awaitBrief = async (order: string, w: Waiting) => !(await redis("EXISTS", `brief:${order}`)) && together(["SET", `waiting:${order}`, JSON.stringify(w), "EX", KEEP], ["SADD", WAITING, order]);
export const briefArrived = (order: string) => redis("SREM", WAITING, order);

const each = async <T,>(set: string, key: (id: string) => string, then: (v: T, id: string) => Promise<unknown>) => {
  for (const id of (await redis<string[]>("SMEMBERS", set)).slice(0, 100)) {
    const saved = await redis<string | null>("GET", key(id));
    if (saved) await then(JSON.parse(saved) as T, id);
    else await redis("SREM", set, id);
  }
};

// Run by /api/cron/enquiries. Tells Chris who left before ordering, at most every three hours, then sends the
// reminders that are due, if they're switched on.
export async function followUp(now = Date.now()) {
  const gone: Lead[] = [];
  await each<Lead>(NEW, leadKey, async (l) => void (now - l.at > HOUR && gone.push(l)));
  if (gone.length && (await redis("SET", "leads:digest", 1, "EX", 3 * 60 * 60, "NX"))) {
    const list = gone.map((l) => rowsText([["Email", l.email], ["Was ordering", names(l.picks) + (l.talk ? ", AI automation" : "")], ["Came from", l.source || "-"], ["When", new Date(l.at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })]]));
    const sent = await sendEmail({ id: `left-${code(gone.map((l) => l.id).join())}`, to: site.email, subject: gone.length === 1 ? "1 person left before ordering" : `${gone.length} people left before ordering`, text: list.join("\n\n") });
    if (sent) for (const l of gone) await redis("SREM", NEW, l.id);
    else await redis("DEL", "leads:digest");
  }

  await each<Lead>(OPEN, leadKey, async (l) => {
    const age = now - l.at;
    if (remindersOn() && age > 20 * HOUR && age < 72 * HOUR) {
      const sent = await remind("order", l.id, l.email, "Your order is still here", `You started an order on mrcjk.com and didn't finish: ${names(l.picks)}.\n\nPick it up here: ${site.url}${startLink(...l.picks)}\n\nQuestions? Reply to this email.`);
      if (sent) await redis("SREM", OPEN, l.id);
    } else if (age >= 72 * HOUR) await redis("SREM", OPEN, l.id);
  });
  if (!remindersOn()) return;
  await each<Waiting>(WAITING, (id) => `waiting:${id}`, async (w, id) => {
    if (now - w.at < (w.rush ? 2 : 20) * HOUR) return;
    const why = w.rush ? "Your 24 hours start when your brief is finished." : "It takes about five minutes, and tells me what to build.";
    if (await remind("brief", w.lead, w.email, "Your brief is next", `Thanks for your order. ${why}\n\nFill it in here: ${w.link}\n\nQuestions? Reply to this email.`)) await briefArrived(id);
  });
}
