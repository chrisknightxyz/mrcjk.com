// These countries keep the first 0 when dialled from abroad; elsewhere it's dropped.
const KEEPS_ZERO = ["+39", "+378", "+225", "+241", "+242"];

// The number to call back on, from the country picked and what was typed. A number that already has its
// country code ("+48…" or "0048…") is left alone.
export function fullPhone(country: string, typed: string) {
  const n = typed.trim();
  if (!n) return "";
  if (n.startsWith("+")) return n;
  if (n.startsWith("00")) return `+${n.slice(2)}`;
  const dial = country.split(" ")[1];
  if (!dial) return n;
  const digits = n.replace(/\D/g, "");
  if (dial === "+44" && /^44[1-9]\d{9}$/.test(digits)) return `+${n}`;
  // North America dials a 1 first, and Russia and Kazakhstan an 8, on top of ten digits.
  if (dial === "+1" && /^1\d{10}$/.test(digits)) return `+1 ${n.replace(/^\D*1[\s.-]*/, "")}`;
  if (dial === "+7" && /^8\d{10}$/.test(digits)) return `+7 ${n.replace(/^\D*8[\s.-]*/, "")}`;
  if (dial === "+36" && n.startsWith("06")) return `+36 ${n.slice(2).trim()}`;
  return `${dial} ${KEEPS_ZERO.includes(dial) ? n : n.replace(/^0/, "")}`;
}
