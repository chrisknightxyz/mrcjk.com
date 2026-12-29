// The number to call back on, from the country picked and what was typed. A number that already has its
// country code ("+48…" or "0048…") is left alone. Italy keeps its leading 0; elsewhere it's dropped.
export function fullPhone(country: string, typed: string) {
  const n = typed.trim();
  if (!n) return "";
  if (n.startsWith("+")) return n;
  if (n.startsWith("00")) return `+${n.slice(2)}`;
  const dial = country.split(" ")[1];
  if (dial === "+44" && /^44[1-9]\d{9}$/.test(n.replace(/\D/g, ""))) return `+${n}`;
  return dial ? `${dial} ${dial === "+39" ? n : n.replace(/^0/, "")}` : n;
}
