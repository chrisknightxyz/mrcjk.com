// Counts visits and the steps to an enquiry in Vercel Web Analytics, which sets no cookies. Off until
// NEXT_PUBLIC_ANALYTICS=on, and for anyone who says no on /privacy. Never pass anything a visitor typed.
export type Step = "start_opened" | "email_given" | "enquiry_sent" | "enquiry_failed" | "call_opened" | "checkout_opened" | "order_paid" | "brief_sent"
  | "demo_started" | "demo_finished" | "service_picked" | "price_changed" | "cta";

type Page = { url: string };
type Va = (kind: "event" | "beforeSend", what: { name: string; data?: object } | ((e: Page) => Page)) => void;
type W = Window & { va?: Va; vaq?: unknown[] };

const NO = "no-stats";
export const statsOn = process.env.NEXT_PUBLIC_ANALYTICS === "on";
export function saidNo() {
  try {
    return localStorage.getItem(NO) === "1";
  } catch {
    return false;
  }
}
export function setNo(no: boolean) {
  try {
    if (no) localStorage.setItem(NO, "1");
    else localStorage.removeItem(NO);
  } catch {}
}

// Vercel's own queue: steps counted before its script has loaded wait here for it.
function va(): Va {
  const w = window as W;
  w.va ??= (...a) => void (w.vaq ??= []).push(a);
  return w.va;
}

export function startStats() {
  if (!statsOn || saidNo() || document.querySelector("script[data-stats]")) return;
  // Only the page is sent, never what follows the "?", such as an order's reference.
  va()("beforeSend", (e) => ({ ...e, url: e.url.split(/[?#]/)[0] }));
  document.head.append(Object.assign(document.createElement("script"), { defer: true, src: "/_vercel/insights/script.js" }));
  document.head.lastElementChild!.setAttribute("data-stats", "");
}

export function track(name: Step, data?: Record<string, string | number | boolean>) {
  if (statsOn && !saidNo()) va()("event", { name, ...(data && { data }) });
}
