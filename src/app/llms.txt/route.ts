import { build, bundles, care, contact, faqs, services, site } from "@/content/site";
import { bundleFrom, gbp, priceLabel } from "@/lib/basket";

export const dynamic = "force-static";

// A plain-text summary for AI assistants, built from content/site.ts so its prices always match the pages.
export function GET() {
  const text = `# ${site.name} (MRCJK)

> ${site.name} designs, builds and looks after websites for UK local businesses: trades, cafés, restaurants, salons, barbers, clinics, gyms and shops. One person, start to finish. A website is from ${gbp(build.once!)} one-off, then ${gbp(care.monthly!)} a month for hosting and care. The homepage draft arrives within 24 hours of a request, and the customer pays once they've approved it. The finished website takes longer than 24 hours.

## How to buy
- Request a website: ${site.url}/start (a few questions, about two minutes, no payment)
- Book a call: ${contact.calUrl}
- Email: ${site.email}
- WhatsApp: +${contact.whatsapp}

## Pages
- [Home](${site.url}/)
- [Work](${site.url}/work): live websites, earlier work and press
- [Services](${site.url}/services): websites, AI, being found, ads, marketing, bookings and shops
- [Start](${site.url}/start): tell me about your business
- [Pricing](${site.url}/pricing): every service with its price
- [Privacy](${site.url}/privacy)

## Services and prices
${services.map((s) => `- ${s.title}: ${priceLabel(s)}. ${s.body}.`).join("\n")}

## Bundles
${bundles.map((b) => `- ${b.name}: ${b.call ?? `${bundleFrom(b) ? "from " : ""}${gbp(b.once)} setup, then ${gbp(b.monthly)} a month`}. Includes ${b.includes.join(", ")}.`).join("\n")}

## Questions
${faqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
