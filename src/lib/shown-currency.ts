import { CURRENCY } from "@/lib/currency";

// The currency for server components. Client components read the same one with useCurrency().
export const shownCurrency = async () => CURRENCY;
