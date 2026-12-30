// Two price lists, both in content/site.ts: pounds for visitors in the UK, dollars for everyone else.
// (components/currency.tsx also gives pounds to a clock on UK time, for when the country is wrong.)
// A visitor's own choice (the "currency" cookie) wins over where they are. Whatever a page showed is
// sent with the order, and the server charges that list's price. An order keeps one currency throughout.
export type Currency = "usd" | "gbp";
export const COOKIE = "currency";

export const isCurrency = (v: unknown): v is Currency => v === "usd" || v === "gbp";
export const asCurrency = (v: unknown): Currency => (isCurrency(v) ? v : "usd");
export const currencyFor = (chosen: string | null | undefined, country: string | null | undefined): Currency => (isCurrency(chosen) ? chosen : country === "GB" ? "gbp" : "usd");

export const currencyName: Record<Currency, string> = { usd: "US dollars", gbp: "pounds" };

export const price = (n: number, currency: Currency = "usd") => `${currency === "gbp" ? "£" : "$"}${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`;
