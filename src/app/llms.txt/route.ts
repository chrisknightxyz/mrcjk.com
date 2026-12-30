import { automationIncludes, contact, faqsIn, quoted, retainerIncludes, services, site, websiteIncludes } from "@/content/site";
import { priceLabel, usd } from "@/lib/basket";

export const dynamic = "force-static";

// A plain-text summary for AI assistants, built from content/site.ts so its prices always match the pages.
export function GET() {
  const text = `# ${site.name} (MRCJK)

> ${site.name} designs, builds and looks after AEO and SEO optimized websites for businesses in the US, UK and Canada, including home services, dentists, law firms, med spas, salons, restaurants, gyms and stores. All prices are in US dollars (USD). One person, start to finish. A website of up to 5 pages, with SEO and AEO included, is from ${usd(quoted.website)}. Hosting and maintenance is optional, at ${usd(quoted.care)} a month from launch. The customer pays half to start and half when it's completed. The homepage draft arrives within 24 hours of paying the first half. The finished website takes longer than 24 hours.

## How to buy
- Order a website: ${site.url}/start (about two minutes)
- AI automation: ${site.url}/ai (starts with a 15-minute call)
- Monthly retainer: ${site.url}/retainer
- Book a 15-minute call: ${contact.calUrl}
- Email: ${site.email}
- WhatsApp: +${contact.whatsapp}

## Pages
- [Home](${site.url}/): recent websites and prices
- [Website pricing](${site.url}/pricing): the website offer, how it works and common questions
- [Services](${site.url}/services): every service with its price
- [AI automation](${site.url}/ai): what can be automated, the price and a calendar
- [Monthly retainer](${site.url}/retainer): any service, one request at a time
- [Work](${site.url}/work): recent websites, past work and press
- [Privacy](${site.url}/privacy)

## Services and prices
${services.map((s) => `- ${s.title}: ${priceLabel(s)}. ${s.line}`).join("\n")}

## What's included
- Website: ${websiteIncludes.join("; ")}
- AI automation: ${automationIncludes.join("; ")}
- Monthly retainer: ${retainerIncludes.join("; ")}

## Questions
${faqsIn("usd").map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
