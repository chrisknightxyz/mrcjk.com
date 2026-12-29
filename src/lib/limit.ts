import { createHash } from "node:crypto";
import { storeReady, together } from "@/lib/store";

// Counts uses of a key in a fixed window. Shared across servers when the store is set up; otherwise,
// or if the store is down, each server counts for itself.
const memory = new Map<string, { n: number; until: number }>();

function local(key: string, max: number, seconds: number) {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.until < now) memory.delete(k);
  const seen = memory.get(key);
  if (!seen || seen.until < now) {
    memory.set(key, { n: 1, until: now + seconds * 1000 });
    return max < 1;
  }
  seen.n += 1;
  return seen.n > max;
}

export async function overLimit(key: string, max: number, seconds: number) {
  if (!storeReady()) return local(key, max, seconds);
  try {
    // Together, so the count can't outlive its expiry and block someone for good.
    const [, n] = await together(["SET", `limit:${key}`, 0, "EX", seconds, "NX"], ["INCR", `limit:${key}`]);
    return Number(n) > max;
  } catch {
    return local(key, max, seconds);
  }
}

// Counts by the calendar day in UTC, which is when the email plan's daily allowance starts again. A day
// counted from the first use would let a flood across midnight have two days' worth in one.
export const overToday = (key: string, max: number) => overLimit(`${key}:${new Date().toISOString().slice(0, 10)}`, max, 24 * 60 * 60);

// Addresses are only ever kept as a short one-way code.
export const code = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 24);

// One home or phone has a whole block of IPv6 addresses, so those count by their first four groups.
export function network(ip: string) {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const h = head.split(":").filter(Boolean);
  const t = (tail ?? "").split(":").filter(Boolean);
  return [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t].slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}

export const visitor = (headers: Headers) => code(network(headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"));
