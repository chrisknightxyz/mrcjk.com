// An amount in cents or pence, always clear which: "$975 USD", "$975.50 USD" or "£975".
export function money(minor: number, currency = "usd") {
  const code = currency.toUpperCase();
  const digits = minor % 100 ? 2 : 0;
  const text = new Intl.NumberFormat("en-US", { style: "currency", currency: code, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(minor / 100);
  return code === "USD" ? `${text} USD` : text;
}
