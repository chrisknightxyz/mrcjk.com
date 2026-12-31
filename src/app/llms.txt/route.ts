import { guides } from "@/content/guides";
import { automationIncludes, caseStudies, contact, faqsIn, pillars, profileIncludes, quoted, retainerIncludes, seoIncludes, services, site, websiteIncludes } from "@/content/site";
import { priceLabel, usd } from "@/lib/basket";

export const dynamic = "force-static";

// A plain-text summary for AI assistants, built from content/site.ts so its prices always match the pages.
export function GET() {
  const text = `# ${site.brand}

> ${site.brand} is the independent AI product engineering studio of ${site.name}, for businesses in the US, UK and Canada. It does three things: ${pillars.map((p) => `${p.title} (${p.what})`).join(", ")}. One person does the work from the first message to launch. All prices are in US dollars (USD).

A website of up to 5 pages, with SEO, AEO and a Google Business Profile included, is from ${usd(quoted.website)}: half to start and half when it's completed. A draft of the homepage arrives within 24 hours of paying the first half. With the ${usd(quoted.rush)} rush, a first version of every page arrives within 24 hours of payment and a finished brief. Neither is a finished website, which takes longer.

## The three services
${pillars.map((p) => `- [${p.title}: ${p.what}](${site.url}${p.href}): ${p.problem} ${p.answer}`).join("\n")}

## How to buy
- Start a project: ${site.url}/start (about two minutes)
- Book a 15-minute call: ${contact.calUrl}
- Email: ${site.email}
- WhatsApp: +${contact.whatsapp}

## Pages
- [Home](${site.url}/): the three services on one example business
- [Websites](${site.url}/websites): what's included, the homepage draft and the rush compared
- [Search](${site.url}/search): SEO and AEO explained, and what each search service covers
- [AI automation](${site.url}/ai): eight jobs step by step, what needs a person's yes, and the price
- [Services](${site.url}/services): all three, side by side
- [Pricing](${site.url}/pricing): every price, how payment works and the monthly retainer
- [Work](${site.url}/work): live websites and products, and earlier work
- [Guides](${site.url}/guides)
- [Privacy](${site.url}/privacy)

## Work
${caseStudies.map((c) => `- [${c.name}](${site.url}/work/${c.slug}): ${c.line}${c.own ? " MRCJK's own product." : ""} Live at ${c.url}`).join("\n")}

## Guides
${guides.map((g) => `- [${g.title}](${site.url}/guides/${g.slug}): ${g.short}`).join("\n")}

## Services and prices
${services.map((s) => `- ${s.title}: ${priceLabel(s)}. ${s.line}`).join("\n")}

## What's included
- Website: ${websiteIncludes.join("; ")}
- SEO and AEO: ${seoIncludes.join("; ")}
- Google Business Profile: ${profileIncludes.join("; ")}
- AI automation: ${automationIncludes.join("; ")}
- Monthly retainer: ${retainerIncludes.join("; ")}

## Questions
${faqsIn("usd").map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
