import type { Metadata } from "next";
import Image from "next/image";
import { Band, H2, LEAD, MUTED } from "@/components/band";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { GradientArt, type GradientVariant } from "@/components/gradient-art";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { DISPLAY, Faqs, Icon, Tick, WhitePill, reasons } from "@/components/version-parts";
import { About, LogoStrip } from "@/components/work";
import { audiences, caseStudies, contact, plans, quoted } from "@/content/site";
import { usd } from "@/lib/basket";
import { pageMeta } from "@/lib/meta";

// A homepage version under review: work first, then three packages side by side. Not linked or indexed.
export const metadata: Metadata = {
  ...pageMeta({
    title: "Homepage, version B",
    description: `A homepage version for review. Three website packages from ${usd(quoted.website)}, in US dollars.`,
    path: "/version-b",
  }),
  robots: { index: false, follow: false },
};

const packages = ["build", "launch", "grow"].map((id) => plans.find((p) => p.id === id)!);
const facts = [
  ["24 hours", "to your homepage draft"],
  ["1 person", "from first draft to launch"],
  [usd(quoted.website), "for a website, in US dollars"],
  ["100%", "yours to keep"],
];
// Typical small-business prices, from the guide linked under the cards.
const others = {
  freelancer: { name: "Freelancer", price: "$500 to $5,000", line: "Priced job by job", points: ["Often one person, like me", "What's included varies", "Ask if the writing is included"] },
  agency: { name: "Agency", price: "$5,000 to $15,000", line: "Priced by proposal", points: ["A team and a project manager", "Suits bigger, more complex sites", "Calls and approvals along the way"] },
};
const parts = [
  ["Homepage draft", "within 24 hours"],
  ["Up to 5 pages", "custom design"],
  ["Every word", "written for you"],
  ["Contact form", "and click-to-call"],
  ["Booking or payment link", "one, connected"],
  ["AEO and SEO setup", "with Launch"],
  ["Google Business Profile", "with Launch"],
];
const steps: { title: string; body: string; art: GradientVariant; icon: "pen" | "search" | "key" }[] = [
  { title: "Tell me about your business", body: "Pick a package and fill in a short brief: what you do, who it's for and when you want to start. No call needed.", art: "ocean", icon: "pen" },
  { title: "Get your homepage draft", body: "I design and write your homepage, and send it to you within 24 hours. You've paid nothing yet.", art: "dusk", icon: "search" },
  { title: "Approve, pay half, launch", body: "Approve the draft and pay half. I finish the rest, you pay the other half, and it goes live.", art: "rose", icon: "key" },
];
const arts: GradientVariant[] = ["sand", "ocean", "forest", "rose", "dusk", "ember"];

function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <Reveal className="mx-auto max-w-2xl px-5 pb-10 pt-20 text-center sm:px-8 lg:pb-14 lg:pt-32">
      <h2 className={`text-balance ${DISPLAY} text-[34px] leading-[1.1] sm:text-[48px]`}>{title}</h2>
      {children && <p className={`mx-auto mt-4 max-w-lg text-muted ${LEAD}`}>{children}</p>}
    </Reveal>
  );
}

function Other({ o }: { o: (typeof others)["agency"] }) {
  return (
    <div className="rounded-[24px] bg-card p-6 shadow-card sm:p-7">
      <h3 className="text-[15px] text-muted">{o.name}</h3>
      <p className={`mt-3 ${DISPLAY} text-[28px] leading-tight`}>{o.price}</p>
      <p className={`mt-1 ${MUTED}`}>{o.line}</p>
      <ul className="mt-6 grid gap-3 border-t border-ink/10 pt-6 text-[15px] text-body">
        {o.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}

export default function VersionB() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* The headline over a soft wash of colour, then a row of work. */}
        <Band className="overflow-hidden pb-10 pt-16 lg:pt-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-20"
            style={{ background: "radial-gradient(38% 50% at 78% 18%, #8e93c9 0%, transparent 75%), radial-gradient(34% 44% at 52% 42%, #e996ab 0%, transparent 75%), radial-gradient(34% 44% at 96% 60%, #f2b66c 0%, transparent 75%)" }}
          />
          <div className="relative px-5 sm:px-8">
            <h1 className="rise">
              <span className="block text-[15px] text-body">Websites for businesses worldwide</span>{" "}
              <span className={`mt-4 block max-w-[14ch] text-balance ${DISPLAY} text-[44px] leading-[1.05] sm:text-[64px] lg:text-[76px]`}>Websites that make you money</span>
            </h1>
            <p className={`rise mt-6 max-w-md [animation-delay:120ms] ${LEAD}`}>Three fixed-price packages, a short brief and your homepage draft within 24 hours.</p>
            <div className="rise mt-8 flex flex-wrap gap-3 [animation-delay:240ms]">
              <Button href="#packages">See packages and prices</Button>
              <Button href="#work" variant="secondary">
                See my work
              </Button>
            </div>
          </div>
          <ul tabIndex={0} aria-label="Recent work" className="rise relative mt-12 flex snap-x gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 [animation-delay:320ms] sm:scroll-px-8 sm:px-8 lg:mt-16">
            {caseStudies.map((c) => (
              <li key={c.url} className="w-[82%] shrink-0 snap-start sm:w-[540px]">
                <Image src={c.image} alt={`${c.name} homepage`} width={1440} height={900} priority sizes="(min-width: 640px) 540px, 82vw" className="w-full rounded-[20px] ring-[0.5px] ring-ink/10" />
              </li>
            ))}
          </ul>
          <ul aria-label="Who it's for" className="relative mt-6 flex flex-wrap gap-2 px-5 sm:px-8">
            {audiences.map((a) => (
              <li key={a} className="rounded-full bg-card px-4 py-2 text-[14px] shadow-card">
                {a}
              </li>
            ))}
          </ul>
        </Band>

        <Band>
          <dl className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-ink/5">
            {facts.map(([n, label]) => (
              <div key={n} className="flex flex-col-reverse justify-end px-5 py-8 sm:px-8">
                <dt className={`mt-2 ${MUTED}`}>{label}</dt>
                <dd className={`${DISPLAY} text-[32px] leading-none sm:text-[40px]`}>{n}</dd>
              </div>
            ))}
          </dl>
        </Band>
        <LogoStrip link={false} />

        {/* Where this sits between a freelancer and an agency. */}
        <Band className="px-5 pb-20 sm:px-8 lg:pb-28">
          <Head title="Three ways to get a website" />
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 lg:grid-cols-[1fr_1.15fr_1fr] lg:gap-5">
            <Other o={others.freelancer} />
            <GradientArt variant="ocean" className="rounded-[28px] text-white max-lg:order-first">
              <div className="p-7 sm:p-9">
                <h3 className="text-[15px]">MRCJK</h3>
                <p className={`mt-3 ${DISPLAY} text-[48px] leading-tight sm:text-[56px]`}>{usd(quoted.website)}</p>
                <p className="mt-1 text-[16px]">One fixed price, in US dollars (USD)</p>
                <ul className="mt-6 grid gap-3 border-t border-white/30 pt-6 text-[16px]">
                  {["Homepage draft within 24 hours", "Design, copy and build included", "One person, start to finish", "Pay half when you approve the draft"].map((p) => (
                    <li key={p} className="flex gap-3">
                      <Tick />
                      {p}
                    </li>
                  ))}
                </ul>
                <WhitePill href="#packages" className="mt-8 w-full">
                  See packages
                </WhitePill>
              </div>
            </GradientArt>
            <Other o={others.agency} />
          </div>
          <p className="mt-6 text-center text-[14px] text-muted">
            Freelancer and agency prices are typical US figures from{" "}
            <a href="https://www.levitate.ai/blog-posts/average-website-design-cost-for-small-businesses-in-2026" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
              Levitate&apos;s 2026 guide
            </a>
          </p>
        </Band>

        <Band id="work" className="px-5 pb-20 sm:px-8 lg:pb-28">
          <Head title="Recent work" />
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-10 md:grid-cols-2">
            {caseStudies.map((c, i) => (
              <Reveal as="li" key={c.url} delay={(i % 2) * 80}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="group block">
                  <Image src={c.image} alt="" width={1440} height={900} sizes="(min-width: 1220px) 550px, (min-width: 768px) 46vw, 90vw" className="w-full rounded-[20px] ring-[0.5px] ring-ink/10" />
                  <span className="mt-4 flex flex-wrap gap-x-3 border-t border-ink/10 pt-4 text-[16px]">
                    <span className="group-hover:underline group-hover:underline-offset-4">{c.name}</span>
                    <span className="text-muted">
                      {c.sector}
                      {"own" in c && c.own && ", my product"}
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </Band>

        {/* Everything that arrives, as a list. */}
        <Band className="px-5 pb-20 sm:px-8 lg:pb-28">
          <Head title="More than a homepage. The whole website">Design, words and setup, finished and live. Then it&apos;s yours.</Head>
          <GradientArt variant="ocean" className="rounded-[28px] text-white">
            <div className="px-4 py-10 sm:px-10 sm:py-14">
              <div className="theme-light mx-auto max-w-2xl rounded-[20px] bg-white/95 text-ink">
                <p className="border-b border-ink/10 px-5 py-4 text-[14px] text-muted sm:px-7">What you get</p>
                <ol className="px-5 py-2 sm:px-7">
                  {parts.map(([a, b], i) => (
                    <li key={a} className="flex items-baseline gap-x-4 border-b border-ink/5 py-3 text-[16px] last:border-0">
                      <span className="w-6 text-[14px] tabular-nums text-muted">0{i + 1}</span>
                      <span className="flex flex-1 flex-wrap justify-between gap-x-4">
                        <span>{a}</span>
                        <span className="text-[14px] leading-6 text-muted max-sm:w-full">{b}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </GradientArt>
        </Band>

        <Band id="packages" className="px-5 pb-16 sm:px-8 lg:pb-24">
          <Head title="Pick a package and send your brief">All prices in US dollars (USD). No VAT to add.</Head>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3 lg:gap-5">
            {packages.map((p, i) => {
              const inner = (
                <div className="flex h-full flex-col p-6 sm:p-7">
                  <h3 className="text-[20px]">{p.name}</h3>
                  <p className="mt-8">
                    <span className={`${DISPLAY} text-[56px] leading-none sm:text-[64px]`}>{usd(p.price!)}</span>
                    <span className="mt-2 block text-[15px]">USD, {p.period}</span>
                  </p>
                  <p className="mt-5 min-h-[4.5rem] text-[15px] leading-6">{p.blurb}</p>
                  <a
                    href={p.href}
                    className={`mt-6 inline-flex h-11 items-center justify-center rounded-full px-5 text-[16px] transition ${i === 0 ? "bg-ink text-canvas hover:bg-ink/80" : i === 1 ? "bg-white text-[#000] hover:bg-white/90" : "bg-canvas text-ink hover:bg-canvas/90"}`}
                  >
                    {p.cta}
                  </a>
                  <p className="mt-3 text-center text-[14px]">{p.note}</p>
                  <ul className="mt-8 grid gap-3 text-[15px]">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3">
                        <Tick />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              );
              if (i === 1)
                return (
                  <GradientArt key={p.id} variant="ocean" className="rounded-[24px] text-white lg:-my-3 lg:py-3">
                    {inner}
                  </GradientArt>
                );
              return (
                <div key={p.id} className={`rounded-[24px] ${i === 0 ? "bg-card shadow-card" : "bg-ink text-canvas"}`}>
                  {inner}
                </div>
              );
            })}
          </div>
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-center gap-4 rounded-[24px] bg-stone p-6 sm:p-8 lg:mt-10 lg:grid-cols-[1.5fr_auto]">
            <div>
              <h3 className="text-[20px]">You see it before you pay</h3>
              <p className={`mt-1 max-w-xl ${MUTED}`}>
                Nothing to pay until you approve your homepage draft. Need something else? AI, automation and single services have fixed prices too.
              </p>
            </div>
            <Button href="/services#services" variant="secondary" className="justify-self-start">
              Every service and price
            </Button>
          </div>
        </Band>

        <Band className="pb-20 lg:pb-28">
          <Head title="Six promises behind every website" />
          <ul tabIndex={0} aria-label="Promises" className="flex snap-x gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 sm:scroll-px-8 sm:px-8">
            {reasons.map((r, i) => (
              <li key={r.title} className="w-[78%] shrink-0 snap-start sm:w-[380px]">
                <GradientArt variant={arts[i]} className="rounded-[20px] text-white">
                  <div className="flex aspect-square items-center justify-center">
                    <Icon name={r.icon} className="h-28 w-28" />
                  </div>
                </GradientArt>
                <h3 className="mt-5 text-[20px]">{r.title}</h3>
                <p className={`mt-1 ${MUTED}`}>{r.body}</p>
              </li>
            ))}
          </ul>
        </Band>

        <Band id="how-it-works" className="px-5 pb-20 sm:px-8 lg:pb-28">
          <Head title="A simple process" />
          <ol className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3 lg:gap-5">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 80} className="rounded-[24px] bg-card p-2 shadow-card">
                <GradientArt variant={s.art} className="rounded-[18px] text-white">
                  <div className="flex h-[200px] items-center justify-center">
                    <Icon name={s.icon} className="h-24 w-24" />
                  </div>
                </GradientArt>
                <div className="p-5">
                  <h3 className="text-[20px] leading-7">{s.title}</h3>
                  <p className={`mt-2 ${MUTED}`}>{s.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <div className="mt-10 flex flex-col items-center gap-2">
            <Button href="/start">Build my website</Button>
            <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[15px] text-muted underline underline-offset-4 hover:text-ink">
              Rather talk it through first? Book a call
            </a>
          </div>
        </Band>

        <About />

        <Band id="faq" className="px-5 pb-20 sm:px-8 lg:pb-28">
          <Head title="Questions, answered" />
          <div className="mx-auto max-w-3xl">
            <Faqs />
          </div>
        </Band>

        <Band className="px-5 py-24 text-center sm:px-8 lg:py-40">
          <h2 className={`mx-auto max-w-2xl text-balance ${H2} !text-[40px] !leading-[1.08] sm:!text-[64px]`}>Ready when you are</h2>
          <p className={`mx-auto mt-5 max-w-sm text-muted ${LEAD}`}>A short brief today, your homepage draft within 24 hours.</p>
          <Button href="/start" className="mt-8">
            Build my website
          </Button>
        </Band>
      </main>
      <Footer />
    </>
  );
}
