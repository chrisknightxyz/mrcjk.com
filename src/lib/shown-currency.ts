import { cookies, headers } from "next/headers";
import { cache } from "react";
import { COOKIE, currencyFor } from "@/lib/currency";

// The currency this visitor sees, for server components: their own choice, or else by country, which
// Vercel adds to each request. Client components read the same one with useCurrency().
export const shownCurrency = cache(async () => currencyFor((await cookies()).get(COOKIE)?.value, (await headers()).get("x-vercel-ip-country")));
