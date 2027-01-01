// Every price, order and payment is in US dollars, wherever the visitor is.
export type Currency = "usd";
export const CURRENCY: Currency = "usd";

export const currencyName: Record<Currency, string> = { usd: "US dollars" };

export const price = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`;
