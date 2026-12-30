import type { Service } from "@/content/site";
import { startLink } from "@/lib/basket";

// Where each service is ordered: most on /start, an automation by a call, the retainer from the pricing page.
export const next = (s: Service) => (s.call ? { href: "/ai#book", label: "Book a call" } : s.id === "retainer" ? { href: "/pricing#retainer", label: "See how it works" } : { href: startLink(s.id), label: s.id === "website" ? "Build my website" : "Order this" });
