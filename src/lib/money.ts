// An amount in cents, always with its currency, e.g. "$975 USD" or "$975.50 USD".
export function money(minor: number, currency = "usd") {
  const code = currency.toUpperCase();
  const digits = minor % 100 ? 2 : 0;
  return `${new Intl.NumberFormat("en-US", { style: "currency", currency: code, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(minor / 100)} ${code}`;
}
