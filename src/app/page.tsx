import type { Metadata } from "next";
import Image from "next/image";
import { caseStudies, clients, contact, plans, quoted, services, site, social } from "@/content/site";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { HomeForm } from "@/components/home-form";
import { Reveal } from "@/components/reveal";
import { AnswerScene, DesignScene, Drawing, HeroScene, SearchScene } from "@/components/scenes";
import { SectorTabs } from "@/components/sector-tabs";
import { SiteHeader } from "@/components/site-header";
import { offersJsonLd, pageMeta } from "@/lib/meta";
import { checkoutOn } from "@/lib/stripe";
import { usd } from "@/lib/basket";

const [build, care] = plans;

export const metadata: Metadata = pageMeta({
  title: "AEO and SEO websites for US businesses",
  share: "Websites that make you money",
  description: `Your homepage draft within 24 hours. From ${usd(build.price!)} (US dollars), then ${usd(care.price!)} a month. Pay half on approving the draft, half before launch.`,
  path: "/",
});


const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#business`,
      name: site.name,
      url: `${site.url}/`,
      email: site.email,
      sameAs: social.filter((s) => s.url).map((s) => s.url),
      areaServed: site.serves,
      knowsAbout: ["Web design", "Search engine optimization", "Answer engine optimization"],
      hasOfferCatalog: offersJsonLd("Websites", services.filter((s) => s.category === "Website and hosting")),
    },
  ],
};

const wrap = "mx-auto w-[calc(100%-2.5rem)] max-w-[1280px]";
const HEAD = "text-balance text-[30px] leading-[38px] tracking-[-0.02em] sm:text-[36px] sm:leading-[45px]";

// Every section opens the same way: a white line, then a grey one.
function Head({ title, sub, link, center }: { title: string; sub: string; link?: React.ReactNode; center?: boolean }) {
  return (
    <Reveal className={center ? "text-center" : "flex flex-wrap items-end justify-between gap-x-8 gap-y-2"}>
      <h2 className={HEAD}>
        {title} <span className="block text-muted">{sub}</span>
      </h2>
      {link}
    </Reveal>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="group inline-flex min-h-11 items-center gap-2 text-[16px]">
      {children}
      <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
        →
      </span>
    </a>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1 h-4 w-4 shrink-0">
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const included = [
  { art: <DesignScene />, title: "Design", line: "Up to 5 pages, designed and written for you." },
  { art: <SearchScene />, title: "SEO", line: "Set up for Google search." },
  { art: <AnswerScene />, title: "AEO", line: "Set up for ChatGPT and AI search." },
];

const ai = [
  { art: "calls", title: "AI receptionist", line: "Answers every call, day and night.", price: `${usd(quoted.receptionist)}, then ${usd(quoted.receptionistMonthly)} a month`, href: "/services?add=ai-receptionist#services" },
  { art: "loop", title: "Automation", line: "Estimates, invoices and follow-ups, done.", price: `From ${usd(quoted.automation)}, then ${usd(quoted.automationMonthly)} a month`, href: "/services?add=one-automation#services" },
  { art: "network", title: "AI transformation", line: "AI across your whole business.", price: `From ${usd(quoted.ai)}, then ${usd(quoted.aiMonthly)} a month`, href: "/ai" },
];

const steps = [
  { art: "form", title: "Tell me about your business", line: "Two minutes" },
  { art: "draft", title: "See your homepage", line: "In 24 hours" },
  { art: "launch", title: "Launch", line: "Pay half on approval, half at launch" },
];

const prices = [
  { name: "Website", who: "Your new site", from: true, price: quoted.website, month: quoted.care, items: ["Up to 5 pages", "Design and copywriting", "SEO and AEO", "Hosting and maintenance"], cta: "Choose Website", href: build.href! },
  { name: "Launch and grow", who: "Site and search", from: true, price: quoted.website + quoted.profile, month: quoted.growMonthly, items: ["Everything in Website", "Google Business Profile", "SEO and AEO every month", "Monthly report"], cta: "Choose Launch and grow", href: plans.find((p) => p.id === "grow")!.href! },
  { name: "AEO and SEO setup", who: "Your current site", price: quoted.seoSetup, items: ["Google and ChatGPT setup", "Titles and page data", "One-time price"], cta: "Add AEO and SEO", href: "/services?add=aeo-and-seo-setup#services" },
  { name: "One automation", who: "One job, handled", from: true, price: quoted.automation, month: quoted.automationMonthly, items: ["Works with your tools", "Checked every month", "Yours to keep"], cta: "Add automation", href: "/services?add=one-automation#services" },
];

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />

      <main className="overflow-x-clip">
        <section className={`${wrap} pt-12 lg:pt-20`}>
          <h1 className="rise">
            <span className="block text-[15px] text-muted">AEO and SEO websites for US businesses</span>{" "}
            <span className="mt-4 block text-balance text-[36px] leading-[42px] tracking-[-0.025em] sm:text-[48px] sm:leading-[56px]">
              Websites that make you money <span className="block text-muted">Built to be found on Google and ChatGPT</span>
            </span>
          </h1>
          <div className="rise mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 [animation-delay:120ms]">
            <Button href="/start" arrow>
              Build my website
            </Button>
            <p className="text-[16px] text-muted">
              From {usd(quoted.website)}, then {usd(quoted.care)} a month
            </p>
          </div>
          <div className="rise mt-14 [animation-delay:240ms] lg:mt-20">
            <HeroScene rows={[["Pages", "Up to 5"], ["Homepage draft", "24 hours"], ["SEO", "Included"], ["AEO", "Included"], ["Copywriting", "Included"], ["Website", `From ${usd(quoted.website)}`], ["Hosting", `${usd(quoted.care)} a month`]]} />
          </div>
        </section>

        <section className={`${wrap} pt-20 lg:pt-44`}>
          <Head title="Get found, get called" sub={`All included, from ${usd(quoted.website)}`} />
          <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:mt-16">
            {included.map((x, i) => (
              <Reveal as="li" key={x.title} delay={i * 80}>
                {x.art}
                <h3 className="mt-6 text-[20px] leading-7">{x.title}</h3>
                <p className="mt-1 text-[16px] leading-6 text-muted">{x.line}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        <section id="work" className={`${wrap} pt-20 lg:pt-44`}>
          <Head title="Recent work" sub="Designed by Chris Knight" link={<TextLink href="/work">See all work</TextLink>} />
          <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:mt-16">
            {caseStudies.slice(0, 3).map((c, i) => (
              <Reveal as="li" key={c.url} delay={i * 80}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="group block">
                  <span className="dark relative block aspect-[5/4] overflow-hidden md:aspect-[4/5] rounded-xl bg-stone [perspective:1100px]">
                    <span className="absolute left-[16%] top-[16%] block w-[190%] origin-top-left overflow-hidden rounded-2xl border-l border-t border-white/50 shadow-[-20px_30px_80px_#000] transition duration-700 ease-out [transform:rotateY(-24deg)_rotateX(10deg)] group-hover:[transform:rotateY(-18deg)_rotateX(7deg)]">
                      <Image src={c.image} alt={`${c.name} homepage`} width={1440} height={900} sizes="(min-width: 768px) 760px, 180vw" className="w-full" />
                    </span>
                    <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(200deg,transparent_45%,rgb(10_10_10/0.75))]" />
                  </span>
                  <span className="mt-6 block text-[20px] leading-7">{c.name}</span>
                  <span className="mt-1 block text-[16px] leading-6 text-muted">
                    {c.sector}
                    {"own" in c && c.own && ", my product"}
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </section>

        <section className={`${wrap} mt-24 grid items-center gap-10 border-y border-ink/10 py-14 lg:mt-36 lg:grid-cols-2 lg:py-20`}>
          <p className="text-[24px] leading-[32px] tracking-[-0.01em] sm:text-[30px] sm:leading-[38px]">
            Before this, <span className="block text-muted">I made digital work for</span>
          </p>
          <ul className="flex flex-wrap items-center justify-between gap-6">
            {clients.map((c) => (
              <li key={c.name}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={c.name} className="flex h-12 min-w-11 items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.logo} alt={c.name} className={`${c.h} w-auto max-w-[6rem] object-contain opacity-60 grayscale transition-opacity hover:opacity-100 ${c.mono ? "dark:invert" : "dark:brightness-[1.8]"}`} />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="examples" className={`${wrap} pt-20 lg:pt-44`}>
          <Head title="Be the answer your customers get" sub="45% of US consumers asked AI for a local business in the past year" link={<TextLink href="https://www.brightlocal.com/research/local-consumer-review-survey/">BrightLocal, 2026</TextLink>} />
          <div className="mt-12 lg:mt-16">
            <SectorTabs />
          </div>
        </section>

        <section id="ai" className="pt-20 lg:pt-44">
          <div className={wrap}>
            <Head title="Let AI do the busywork" sub="Automation for the rest of your business" link={<TextLink href="/ai">See AI services</TextLink>} />
          </div>
          <div className="mt-12 border-t border-ink/10 lg:mt-16">
            <ul className={`${wrap} grid md:grid-cols-3`}>
              {ai.map((x) => (
                <li key={x.title} className="border-ink/10 max-md:border-b md:border-r md:first:border-l">
                  <a href={x.href} className="group block">
                    <span className="flex h-44 items-center justify-center md:h-[340px] md:border-b md:border-ink/10">
                      <Drawing name={x.art} className="h-28 md:h-36 text-ink transition duration-500 group-hover:scale-105" />
                    </span>
                    <span className="block pb-10 md:p-6 lg:p-8">
                      <span className="block text-[24px] leading-8 tracking-[-0.01em]">{x.title}</span>
                      <span className="mt-1 block text-[16px] leading-6 text-muted">{x.line}</span>
                      <span className="mt-5 block text-[16px]">{x.price}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how" className={`${wrap} pt-20 lg:pt-36`}>
          <Head title="See your homepage in 24 hours" sub="Pay once you like it" center />
          <ol className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16">
            {steps.map((x, i) => (
              <li key={x.title} className="relative flex min-h-[230px] flex-col md:min-h-[300px] justify-between border border-ink/10 p-6">
                {["left-[-1px] top-[-1px] border-l border-t", "right-[-1px] top-[-1px] border-r border-t", "bottom-[-1px] left-[-1px] border-b border-l", "bottom-[-1px] right-[-1px] border-b border-r"].map((c) => (
                  <span key={c} aria-hidden="true" className={`absolute h-3 w-3 border-ink/50 ${c}`} />
                ))}
                <span className="font-mono text-[13px] text-muted">0{i + 1}</span>
                <Drawing name={x.art} className="mx-auto h-20 text-ink md:h-28" />
                <span className="text-[18px] leading-6">
                  {x.title}
                  <span className="block text-[16px] text-muted">{x.line}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section id="prices" className={`${wrap} pt-20 lg:pt-44`}>
          <Head title="Pricing" sub="In US dollars. No contract." center />
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button href="/start" arrow>
              Build my website
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a call
            </Button>
          </div>
          <ul className="mt-12 grid gap-1 sm:grid-cols-2 lg:mt-16 xl:grid-cols-4">
            {prices.map((p) => (
              <li key={p.name} className="flex flex-col rounded-xl bg-stone p-6">
                <h3 className="text-[20px] leading-7">{p.name}</h3>
                <p className="text-[15px] text-muted">{p.who}</p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
                  {p.from && <span className="text-[16px] text-muted">From</span>}
                  <span className="text-[30px] leading-9 tracking-[-0.02em]">{usd(p.price)}</span>
                </p>
                <p className="mt-1 text-[16px] text-muted">{p.month ? `Then ${usd(p.month)} a month` : "One time"}</p>
                <ul className="mb-8 mt-8 space-y-2.5 border-t border-ink/10 pt-6 text-[16px]">
                  {p.items.map((f) => (
                    <li key={f} className="flex gap-3">
                      <Tick />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button href={p.href} variant="secondary" className="mt-auto w-full">
                  {p.cta}
                </Button>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center">
            <TextLink href="/services#services">Every service and price</TextLink>
          </p>
        </section>

        {/* The request form, one question at a time, ending with prices. */}
        <section id="start" className={`${wrap} mt-24 grid grid-cols-[minmax(0,1fr)] gap-12 border-t border-ink/10 pb-16 pt-16 lg:mt-36 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:pb-28 lg:pt-24`}>
          <h2 className={HEAD}>
            Start your website <span className="block text-muted">A few questions, then your price</span>
          </h2>
          <HomeForm checkout={checkoutOn()} />
        </section>
      </main>

      <Footer />
    </>
  );
}
