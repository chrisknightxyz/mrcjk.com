import { briefFields, site } from "@/content/site";
import { clean } from "@/lib/clean";
import { rowsHtml, rowsText, sendEmail, type Row } from "@/lib/email";
import { briefArrived } from "@/lib/leads";
import type { Brief } from "@/lib/pay-link";
import { keep } from "@/lib/places";
import { redis, together } from "@/lib/store";

// The brief comes after paying for a website. It's saved, then emailed to Chris; if that email fails it's
// sent again by /api/cron/enquiries. For a rush, finishing it starts the 24 hours.

const KEEP = 3 * 365 * 24 * 60 * 60;
const UNTOLD = "briefs:untold";
const key = (order: string) => `brief:${order}`;
export type SavedBrief = { order: string; answers: Row[]; at: number; due: number | null; note?: string };

export function readBrief(body: unknown): { answers: Row[] } | { field: string } {
  const got = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const answers: Row[] = [];
  for (const f of briefFields) {
    const v = clean(got[f.name], f.long ? 1500 : 300);
    if (!v && !f.optional) return { field: f.name };
    if (f.options && !f.options.includes(v)) return { field: f.name };
    if (v) answers.push([f.label, v]);
  }
  return { answers };
}

export const savedBrief = async (order: string) => JSON.parse((await redis<string | null>("GET", key(order))) ?? "null") as SavedBrief | null;

// Saved once. Sending it again changes nothing and gets the first answer.
export async function saveBrief(b: Brief, answers: Row[]): Promise<SavedBrief> {
  const before = await savedBrief(b.id);
  if (before) return before;
  const at = Date.now();
  // The rush also takes the day's place while the work is on, in case the brief came days after paying.
  const alone = !b.rush || (await keep("rush", b.id, b.id, 24 * 60 * 60));
  const made: SavedBrief = { order: b.id, answers, at, due: b.rush ? at + 24 * 60 * 60 * 1000 : null, ...(!alone && { note: "Another rush is due in the same 24 hours" }) };
  const [first] = await together(["SET", key(b.id), JSON.stringify(made), "EX", KEEP, "NX"], ["SADD", UNTOLD, b.id]);
  await briefArrived(b.id);
  return first ? made : ((await savedBrief(b.id)) ?? made);
}

const when = (t: number) => `${new Date(t).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })} UK time`;

export async function tellBrief(b: SavedBrief) {
  if (!(await redis<number>("SISMEMBER", UNTOLD, b.order))) return true;
  const name = b.answers.find(([k]) => k === "Business")?.[1] ?? "";
  const rows: Row[] = [
    ["Promised", b.due ? `24-hour rush: a first version of every page by ${when(b.due)}` : "Homepage draft within 24 hours of paying"],
    ...(b.note ? ([["Careful", b.note]] as Row[]) : []),
    ...b.answers,
    ["Order", b.order],
  ];
  const sent = await sendEmail({ id: `brief-${b.order}`, to: site.email, subject: `${b.due ? "Rush brief" : "Brief"}: ${name}`, text: rowsText(rows), html: rowsHtml(rows) });
  if (sent) await redis("SREM", UNTOLD, b.order).catch(() => {});
  return sent;
}

// Sends every brief Chris hasn't been told about. Returns how many still wait.
export async function retryBriefs() {
  for (const order of (await redis<string[]>("SMEMBERS", UNTOLD)).slice(0, 50)) {
    const b = await savedBrief(order);
    if (b) await tellBrief(b);
    else await redis("SREM", UNTOLD, order);
  }
  return redis<number>("SCARD", UNTOLD);
}
