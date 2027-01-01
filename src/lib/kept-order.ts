import type { ServiceId } from "@/content/site";
import { tidy } from "@/lib/basket";

// The order being made on /start, kept in this tab until it's sent or paid. `id` stays with it all the way:
// the lead, the place held, the payment and its emails are all the same order.
export type Order = {
  id: string;
  asked: string; // The link it came from, to tell a refresh from a new choice.
  step: "need" | "email" | "options"; // "need" only when the link didn't say what they want.
  email: string;
  name: string;
  business: string;
  picks: ServiceId[];
  talk?: boolean; // They want AI automation too. It's agreed on a call, so it's told to Chris and never charged here.
  hosting: boolean | null; // Host it for me, I'll host it, or not chosen yet.
};

const KEEP = "order";

export function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const h = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b, i) => (i === 6 ? (b & 15) | 64 : i === 8 ? (b & 63) | 128 : b).toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function read(): Order | null {
  try {
    const o = JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
    const picks = tidy(o?.picks);
    return o?.id && picks.length ? { ...o, picks } : null;
  } catch {
    return null;
  }
}

// The kept order, changed to what this link asks for. Back from Stripe, on a refresh, or from a link that names nothing, it's as it was left.
export function keptOrder(rushFree: boolean): Order {
  const q = new URLSearchParams(location.search);
  const asked = q.get("pick") ?? "";
  const before = read();
  if (before && (q.has("back") || !asked || before.asked === asked)) return before;
  const wanted = tidy(asked);
  const picks = (wanted.length ? wanted : (["website"] as ServiceId[])).filter((p) => rushFree || p !== "rush");
  return {
    id: before?.id ?? newId(),
    asked,
    step: !wanted.length ? "need" : before?.email && before.step === "options" ? "options" : "email",
    email: before?.email ?? "",
    name: before?.name ?? "",
    business: before?.business ?? "",
    picks,
    hosting: picks.includes("hosting") ? true : null,
  };
}

export function keepOrder(o: Order) {
  try {
    sessionStorage.setItem(KEEP, JSON.stringify(o));
  } catch {}
}
export function forgetOrder() {
  try {
    sessionStorage.removeItem(KEEP);
  } catch {}
}
