import { clean } from "@/lib/clean";

// Which ad or link someone came from. The first page of a visit is kept in the tab, and goes with their order.
export const SOURCE_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid", "from", "page"] as const;
const KEEP = "source";

export function rememberSource() {
  try {
    if (sessionStorage.getItem(KEEP)) return;
    const q = new URLSearchParams(location.search);
    const from = document.referrer ? new URL(document.referrer).host : "";
    const found = Object.fromEntries(SOURCE_KEYS.map((k) => [k, q.get(k) ?? ""]).filter(([k, v]) => v && k !== "from" && k !== "page"));
    sessionStorage.setItem(KEEP, JSON.stringify({ ...found, ...(from && from !== location.host && { from }), page: location.pathname }));
  } catch {}
}
export function source(): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
  } catch {
    return null;
  }
}

// The same as one line for Chris, e.g. "utm_source: google, gclid: abc, page: /pricing".
export function sourceLine(v: unknown) {
  if (!v || typeof v !== "object") return "";
  const got = v as Record<string, unknown>;
  return SOURCE_KEYS.map((k) => [k, clean(got[k], 100)]).filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`).join(", ").slice(0, 400);
}
