import { limits } from "@/content/site";
import { redis } from "@/lib/store";

// The rush and the retainer have a set number of places (`limits` in content/site.ts). Opening Stripe's page
// holds one for as long as that page can be paid; paying keeps it. Each place is one key, taken with NX, so
// two people at once can't both have the last one. Everything here throws when the store is down.

export type Kind = keyof typeof limits;

const keys = (kind: Kind) => Array.from({ length: limits[kind] }, (_, i) => `place:${kind}:${i + 1}`);
const holders = (kind: Kind) => Promise.all(keys(kind).map(async (key) => ({ key, by: await redis<string | null>("GET", key) })));
const set = (key: string, by: string, seconds?: number, ...how: string[]) => redis("SET", key, by, ...(seconds ? ["EX", seconds] : []), ...how);

async function claim(kind: Kind, by: string, seconds?: number) {
  for (const key of keys(kind)) if (await set(key, by, seconds, "NX")) return true;
  return false;
}

// For someone about to pay. Holding again, after going back, keeps the same place.
export async function hold(kind: Kind, by: string, seconds: number) {
  const mine = (await holders(kind)).find((h) => h.by === by);
  if (mine) return !!(await set(mine.key, by, seconds));
  return claim(kind, by, seconds);
}

// Once paid: the held place passes to its order, for `seconds` or until it's given up. False if every place is taken.
export async function keep(kind: Kind, held: string, owner: string, seconds?: number) {
  const all = await holders(kind);
  const mine = all.find((h) => h.by === owner) ?? all.find((h) => h.by === held);
  if (mine) return !!(await set(mine.key, owner, seconds));
  return claim(kind, owner, seconds);
}

export async function giveUp(kind: Kind, by: string) {
  for (const h of await holders(kind)) if (h.by === by) await redis("DEL", h.key);
}

export const left = async (kind: Kind) => (await holders(kind)).filter((h) => !h.by).length;
