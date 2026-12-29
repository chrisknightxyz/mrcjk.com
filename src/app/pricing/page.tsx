import type { Metadata } from "next";
import { contact, faqs, plans, services, servicesFaq, slug, type Plan } from "@/content/site";
import { Band, BandHead, Cells, CtaBand, H2, MUTED, PageHero } from "@/components/band";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { type GradientVariant } from "@/components/gradient-art";
import { PlanCard } from "@/components/plan-card";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { SectorTabs } from "@/components/sector-tabs";
import { priceLabel, usd } from "@/lib/basket";
import { faqJsonLd, pageMeta } from "@/lib/meta";

const [build, care] = plans;

export const metadata: Metadata = pageMeta({
  title: "Website pricing for businesses worldwide",
  description: `Fixed prices in US dollars. A website is ${usd(build.price!)}, then ${usd(care.price!)} a month for hosting and care. What you get, how it works and common questions.`,
  path: "/pricing",
});

const planHref = (p: Plan) => p.href || `/start?need=${encodeURIComponent(p.need)}`;
const homeFaqs = faqs.filter((f) => !servicesFaq(f.q));

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    faqJsonLd(homeFaqs),
  ],
};

// Three steps, the whole offer in one line each.
const howItWorks = [
  { title: "Pick a package, send a short brief", body: "A few quick questions about your business, about two minutes. No call needed." },
  { title: "See your draft within 24 hours", body: "Your homepage, designed and written for your business, ready to look over." },
  { title: "Approve it, then go live", body: "Pay half once you've approved the draft. I finish the rest, and you pay the other half before launch." },
];
const packages = ["build", "launch", "grow"].map((id) => plans.find((p) => p.id === id)!);
const planArt: GradientVariant[] = ["paper", "dusk", "paper"];
// What can be bought without a website.
const single = services.filter((s) => ["Search", "AI and automation"].includes(s.category));

// The website offer in full: what it costs, how it works, what a draft looks like and common questions.
export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />

      <main>
        <Band>
          <PageHero
            eyebrow="Website pricing"
            title="Pick a package, see your homepage draft in 24 hours"
            intro="Fixed prices in US dollars (USD), and a short brief instead of a call. Pay half when you approve your homepage draft, and half before launch."
            actions={
              <>
                <Button href="/start">Build my website</Button>
                <Button href={contact.calUrl} variant="secondary">
                  Book a call
                </Button>
              </>
            }
          />
        </Band>

        {/* Pricing: the three packages, then anything that can be bought alone. */}
        <Band id="pricing">
          <Cells from="lg">
            {packages.map((plan, i) => (
              <PlanCard key={plan.id} plan={plan} href={planHref(plan)} variant={planArt[i]} delay={i * 80} />
            ))}
          </Cells>
          <p className="border-t border-ink/5 px-5 py-6 text-center text-[14px] leading-6 text-muted sm:px-8">
            All prices in US dollars (USD). No VAT to add. With Website or Launch, hosting and care is {usd(care.price!)} a month from the day you go live.
          </p>
        </Band>

        <Band id="single">
          <BandHead title="Or order one thing" intro="All prices in US dollars (USD). No new website needed." action={<Button href="/services#services" variant="secondary">Every service</Button>} />
          <ul className="px-5 pb-10 sm:px-8 lg:pb-16">
            {single.map((s) => (
              <li key={s.title} className="border-t border-ink/10">
                <a href={`/services?add=${slug(s.title)}#services`} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                  <span className="text-[17px]">
                    <span className="group-hover:underline group-hover:underline-offset-4">{s.title}</span>
                    <span className="block text-[15px] text-muted">{s.body}</span>
                  </span>
                  <span className="text-[16px] tabular-nums">{priceLabel(s)}</span>
                </a>
              </li>
            ))}
          </ul>
        </Band>

        {/* How it works, in three steps, each with its screen. */}
        <Band id="how-it-works">
          <BandHead
            title="How it works"
            intro="One fixed price, agreed before you pay anything."
            action={<Button href="/start">Build my website</Button>}
          />
          <Cells from="lg">
            {howItWorks.map((s, i) => (
              <Reveal key={s.title} delay={i * 80} className="px-5 py-8 sm:px-8 lg:py-12">
                <p className="text-[14px] tabular-nums text-muted">0{i + 1}</p>
                <h3 className="mt-1 text-[16px] leading-6">{s.title}</h3>
                <p className={`mt-1 ${MUTED}`}>{s.body}</p>
              </Reveal>
            ))}
          </Cells>
        </Band>

        {/* What your draft looks like: an example homepage for each kind of business. */}
        <Band>
          <BandHead
            title="What your draft looks like"
            intro="A homepage written for your business, your city and your customers. These are examples; yours is written for your business."
          />
          <SectorTabs />
        </Band>

        {/* FAQ */}
        <Band id="faq" className="grid gap-8 px-5 pb-20 pt-24 sm:px-8 lg:grid-cols-[1fr_2fr] lg:gap-12 lg:pb-[120px] lg:pt-[160px]">
          <div>
            <h2 className={H2}>
              Frequently
              <br />
              asked questions
            </h2>
          </div>
          <div>
            {homeFaqs.map((f) => (
              <details key={f.q} className="group border-b border-dashed border-ink/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[18px]">
                  {f.q}
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-180">
                    <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </summary>
                <p className={`pb-5 pr-10 ${MUTED}`}>{f.a}</p>
              </details>
            ))}
          </div>
        </Band>

        <CtaBand title="Start your website in two minutes">
          <Button href={contact.calUrl} variant="secondary">
            Book a call
          </Button>
          <Button href="/start">Build my website</Button>
        </CtaBand>
      </main>

      <Footer />

    </>
  );
}
