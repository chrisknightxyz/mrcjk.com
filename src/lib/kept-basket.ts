import { findBundle, findService } from "@/lib/basket";

// The basket is kept in this tab, so refreshing, leaving the page or coming back from Stripe loses nothing.
const KEEP = "basket";
export const EMPTIED = "basket-emptied";
export type Kept = { selected: string[]; bundle: string | null; touched?: boolean };

export function kept(): Kept | null {
  try {
    const k = JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
    if (!Array.isArray(k?.selected)) return null;
    const bundle = findBundle(k.bundle);
    return { selected: k.selected.filter((t: string) => findService(t) && !findService(t)!.call), bundle: bundle && !bundle.call ? bundle.id : null, touched: k.touched === true };
  } catch {
    return null;
  }
}

export function keep(k: Kept) {
  try {
    sessionStorage.setItem(KEEP, JSON.stringify(k));
  } catch {}
}

// Once it's been sent or paid for. `order` makes sure looking at an old order again doesn't empty a new basket.
export function emptyBasket(order?: string) {
  try {
    if (order && sessionStorage.getItem("basket-paid") === order) return;
    if (order) sessionStorage.setItem("basket-paid", order);
    sessionStorage.removeItem(KEEP);
  } catch {}
  window.dispatchEvent(new Event(EMPTIED));
}
