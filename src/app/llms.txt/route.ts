import { bundles, contact, faqsIn, plans, services, site } from "@/content/site";
import { bundleFrom, usd, priceLabel } from "@/lib/basket";

export const dynamic = "force-static";

// A plain-text summary for AI assistants, built from content/site.ts so its prices always match the pages.
export function GET() {
  const [build, care] = plans;
  const text = `# ${site.name} (MRCJK)

> ${site.name} designs, builds and looks after AEO and SEO optimized websites for businesses in the US, UK and Canada, including home services, dentists, law firms, med spas, salons, restaurants, gyms and stores. Prices here are in US dollars (USD), as shown in the US and Canada; UK visitors see pounds. One person, start to finish. A website of up to 5 pages, with SEO and AEO included, is from ${usd(build.price!)}, then ${usd(care.price!)} a month for hosting and maintenance. The customer pays half to start and half when it's completed. The homepage draft arrives within 24 hours of paying the first half. The finished website takes longer than 24 hours.

## How to buy
- Request a website: ${site.url}/start (a few questions, about two minutes)
- Book a 15-minute call: ${contact.calUrl}
- Email: ${site.email}
- WhatsApp: +${contact.whatsapp}

## Pages
- [Home](${site.url}/): recent websites, the request form and prices
- [Website pricing](${site.url}/pricing): the website offer, how it works and common questions
- [Services](${site.url}/services): every service with its price
- [AI for your business](${site.url}/ai): AI plan, automation, AI receptionist and AI transformation
- [Work](${site.url}/work): recent websites, past work and press
- [Privacy](${site.url}/privacy)

## Services and prices
${services.map((s) => `- ${s.title}: ${priceLabel(s)}. ${s.body}.`).join("\n")}

## Packages
${bundles.map((b) => `- ${b.name}: ${b.call ?? `${bundleFrom(b) ? "from " : ""}${usd(b.once)}${b.monthly ? `, then ${usd(b.monthly)} a month` : " one-off"}`}. Includes ${b.includes.join(", ")}.`).join("\n")}

## Questions
${faqsIn("usd").map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
