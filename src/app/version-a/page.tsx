import type { Metadata } from "next";
import Image from "next/image";
import { Band, LEAD, MUTED } from "@/components/band";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { GradientArt, type GradientVariant } from "@/components/gradient-art";
import { StepBuild, StepChoose, StepLive } from "@/components/illustrations";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { DISPLAY, Faqs, Icon, Tick, WhitePill, reasons } from "@/components/version-parts";
import { LogoStrip } from "@/components/work";
import { caseStudies, contact, mailto, plans, quoted, site } from "@/content/site";
import { usd } from "@/lib/basket";
import { pageMeta } from "@/lib/meta";

// A homepage version under review: a one-page story with one main price. Not linked or indexed.
export const metadata: Metadata = {
  ...pageMeta({
    title: "Homepage, version A",
    description: `A homepage version for review. Websites from ${usd(quoted.website)}, in US dollars.`,
    path: "/version-a",
  }),
  robots: { index: false, follow: false },
};

const launch = plans.find((p) => p.id === "launch")!;
const grow = plans.find((p) => p.id === "grow")!;
const build = plans.find((p) => p.id === "build")!;

const steps: { title: string; body: string; art: GradientVariant; scene: React.ReactNode }[] = [
  { title: "Choose", body: "Pick a package and answer a few questions. About two minutes, no call.", art: "sand", scene: <StepChoose /> },
  { title: "Approve", body: "See your homepage draft within 24 hours. Pay half once you approve it.", art: "ocean", scene: <StepBuild /> },
  { title: "Go live", body: "I finish the rest. You pay the other half, and your website goes live.", art: "ember", scene: <StepLive /> },
];
const arts: GradientVariant[] = ["sand", "ocean", "ember", "rose", "forest", "dusk"];
const included = ["Up to 5 pages", "Custom design", "Every word written", "Contact form and click-to-call", "One booking or payment link", "AEO and SEO setup", "Google Business Profile setup", "Calls and forms tracked"];
const offers = ["Websites", "AEO and SEO setup", "Google Business Profile", "AI transformation", "Automation", "AI receptionist", "Hosting and care", "Branding", "Shopify stores", "Ads"];
const H = `text-balance ${DISPLAY} text-[38px] leading-[1.06] sm:text-[56px] lg:text-[68px]`;

function CallRow() {
  return (
    <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className="group flex min-h-11 items-center gap-3">
      <Image src="/chris-knight.jpg" alt="" width={1518} height={1012} sizes="150px" className="h-12 w-12 rounded-full object-cover object-[50%_10%]" />
      <span className="flex-1 text-[15px] leading-5">
        Prefer to talk first?
        <span className="block underline underline-offset-4">Book a call</span>
      </span>
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#000] transition group-hover:translate-x-0.5">
        →
      </span>
    </a>
  );
}

export default function VersionA() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* The headline beside one card that says what to do next. */}
        <Band className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:py-16">
          <div>
            <h1 className="rise">
              <span className="block text-[15px] text-muted">Websites for businesses worldwide</span>{" "}
              <span className={`mt-4 block text-balance ${DISPLAY} text-[46px] leading-[1.02] sm:text-[68px] lg:text-[84px]`}>Websites that make you money</span>
            </h1>
            <p className={`rise mt-6 max-w-sm text-muted [animation-delay:120ms] ${LEAD}`}>Homepage draft in 24 hours. Pay half when you approve it.</p>
          </div>
          <div className="rise [animation-delay:240ms]">
            <GradientArt variant="dusk" animate className="rounded-[28px] text-white">
              <div className="flex min-h-[440px] flex-col justify-between p-6 sm:p-9 lg:min-h-[520px]">
                <p className="self-start rounded-full bg-[#000] px-4 py-2 text-[14px]">Start today</p>
                <div>
                  <p className={`${DISPLAY} text-[40px] leading-[1.05] sm:text-[52px]`}>
                    Launch your
                    <br />
                    website
                  </p>
                  <p className="mt-3 text-[16px]">{usd(launch.price!)} (USD), one fixed price.</p>
                  <WhitePill href="#pricing" className="mt-6 w-full">
                    See pricing
                  </WhitePill>
                  <div className="mt-6">
                    <CallRow />
                  </div>
                </div>
              </div>
            </GradientArt>
          </div>
        </Band>

        {/* Three steps, as three pictures. */}
        <Band id="how-it-works" className="px-5 py-20 sm:px-8 lg:py-32">
          <Reveal>
            <h2 className={`mx-auto max-w-3xl text-center ${H}`}>A website without the back and forth</h2>
          </Reveal>
          <ol className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-6">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 80}>
                <GradientArt variant={s.art} className="h-full rounded-[24px] text-white">
                  <div className="flex h-full min-h-[440px] flex-col justify-between p-6 sm:p-7">
                    <div className="flex h-[240px] items-center justify-center">{s.scene}</div>
                    <div>
                      <h3 className="text-[22px]">{s.title}</h3>
                      <p className="mt-2 max-w-xs text-[16px] leading-6">{s.body}</p>
                    </div>
                  </div>
                </GradientArt>
              </Reveal>
            ))}
          </ol>
        </Band>

        <LogoStrip link={false} />

        <Band className="px-5 py-20 text-center sm:px-8 lg:py-28">
          <p className={`mx-auto max-w-3xl text-balance ${DISPLAY} text-[26px] leading-[1.3] sm:text-[36px]`}>
            MRCJK is one person. I&apos;m Chris, and I design, write and build every website myself. No account managers, no handovers.
          </p>
        </Band>

        {/* Why it's better, in a row of small pictures. */}
        <Band className="px-5 py-20 sm:px-8 lg:py-32">
          <Reveal className="text-center">
            <h2 className={`mx-auto max-w-3xl ${H}`}>You see it before you pay</h2>
            <p className={`mx-auto mt-5 max-w-md text-muted ${LEAD}`}>One fixed price, one person, and a homepage draft to judge it by.</p>
          </Reveal>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:mt-16 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14">
            {reasons.map((r, i) => (
              <Reveal as="li" key={r.title} delay={(i % 3) * 80}>
                <GradientArt variant={arts[i]} className="rounded-[20px] text-white">
                  <div className="flex aspect-[4/3] items-center justify-center">
                    <Icon name={r.icon} className="h-16 w-16 sm:h-24 sm:w-24" />
                  </div>
                </GradientArt>
                <h3 className="mt-4 text-[17px]">{r.title}</h3>
                <p className={`mt-1 ${MUTED}`}>{r.body}</p>
              </Reveal>
            ))}
          </ul>
        </Band>

        {/* Work beside everything on offer. */}
        <Band id="work" className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 sm:px-8 sm:py-8 lg:grid-cols-[1.5fr_1fr] lg:gap-6">
          <div className="overflow-hidden rounded-[24px] bg-stone">
            <div className="flex -rotate-6 gap-4 pl-6 pt-16 sm:gap-6">
              {caseStudies.slice(0, 3).map((c, i) => (
                <Image
                  key={c.url}
                  src={c.image}
                  alt={`${c.name} homepage`}
                  width={1440}
                  height={900}
                  sizes="(min-width: 640px) 420px, 280px"
                  className={`w-[280px] shrink-0 self-start rounded-xl ring-[0.5px] ring-ink/10 sm:w-[420px] ${i % 2 ? "mt-8" : ""}`}
                />
              ))}
            </div>
            <div className="p-6 pt-12 sm:p-9 sm:pt-16">
              <h2 className="text-[24px]">Recent work</h2>
              <p className={`mt-2 max-w-md text-muted ${LEAD}`}>The London Grooming Company, Richard Knight, Private Clubs and CreatorBrands.</p>
              <Button href="/work" className="mt-6">
                See recent work
              </Button>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-10 rounded-[24px] bg-stone p-6 text-center sm:p-9">
            <ul className="flex flex-wrap justify-center gap-2.5">
              {offers.map((o) => (
                <li key={o} className="rounded-full bg-card px-4 py-2 text-[15px] shadow-card">
                  {o}
                </li>
              ))}
            </ul>
            <div>
              <h2 className="text-balance text-[24px] leading-8">Websites, search, AI and more</h2>
              <p className={`mx-auto mt-2 max-w-[16rem] text-muted ${LEAD}`}>
                <a href="/services#services" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                  Every service and price
                </a>
              </p>
            </div>
          </div>
        </Band>

        {/* One main price, said plainly. */}
        <Band id="pricing" className="px-5 py-20 sm:px-8 lg:py-32">
          <Reveal className="text-center">
            <h2 className={`mx-auto max-w-3xl ${H}`}>One price, everything to launch</h2>
            <p className={`mx-auto mt-5 max-w-md text-muted ${LEAD}`}>All prices in US dollars (USD). No VAT to add.</p>
          </Reveal>
          <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 lg:mt-16 lg:grid-cols-[1fr_1.5fr] lg:gap-6">
            <GradientArt variant="dusk" className="rounded-[24px] text-white">
              <div className="flex h-full min-h-[260px] flex-col justify-end p-6 sm:p-9 lg:min-h-[520px]">
                <p className={`${DISPLAY} text-[40px] leading-[1.05] sm:text-[52px]`}>See it in 24 hours</p>
                <p className="mt-3 text-[16px]">Your homepage draft, before you pay anything.</p>
              </div>
            </GradientArt>
            <div className="flex flex-col rounded-[24px] bg-ink p-6 text-canvas sm:p-9">
              <h3 className="text-[24px]">{launch.name}</h3>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-3 border-t border-canvas/20 pt-6">
                <span className={`${DISPLAY} text-[64px] leading-none sm:text-[84px]`}>{usd(launch.price!)}</span>
                <span className="text-[16px]">USD, one-off</span>
              </p>
              <p className="mt-3 text-[15px] text-canvas/70">{usd(quoted.website + quoted.seoSetup + quoted.profile)} bought separately</p>
              <ul className="my-8 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-3 rounded-2xl bg-canvas/10 p-5 text-[15px] sm:grid-cols-2 sm:p-6">
                {included.map((x) => (
                  <li key={x} className="flex gap-3">
                    <Tick />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
                <a href={launch.href} className="inline-flex h-11 items-center justify-center rounded-full bg-canvas px-6 text-[16px] text-ink transition hover:bg-canvas/90 max-sm:w-full">
                  Choose Launch
                </a>
                <p className="text-[14px] text-canvas/70">Half on approving the draft, half before launch</p>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:mt-6 lg:grid-cols-2 lg:gap-6">
            {[
              { title: "Only need the website?", body: `Up to 5 pages for ${usd(quoted.website)}, without the search setup.`, cta: "Choose Website", href: build.href! },
              { title: "Want it looked after too?", body: `Launch, then ${usd(quoted.growMonthly)} a month for hosting, care and monthly search work.`, cta: "Choose Launch and grow", href: grow.href! },
            ].map((o) => (
              <div key={o.title} className="rounded-[24px] border border-dashed border-ink/20 p-6 sm:p-8">
                <h3 className="text-[20px]">{o.title}</h3>
                <p className={`mt-2 ${MUTED}`}>{o.body}</p>
                <a href={o.href} className="mt-2 inline-flex min-h-11 items-center text-[16px] underline underline-offset-4 hover:text-muted">
                  {o.cta}
                </a>
              </div>
            ))}
          </div>
        </Band>

        <Band id="faq" className="grid grid-cols-[minmax(0,1fr)] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-20 lg:py-32">
          <div>
            <h2 className={`${H} mb-8`}>Frequently asked questions</h2>
            <Faqs />
          </div>
          <div>
            <GradientArt variant="sand" className="rounded-[24px] text-white lg:sticky lg:top-24">
              <div className="flex min-h-[420px] flex-col justify-between p-6 sm:p-9">
                <Image src="/chris-knight.jpg" alt="Chris Knight" width={1518} height={1012} sizes="200px" className="h-24 w-24 rounded-full object-cover object-[50%_10%]" />
                <div>
                  <p className={`${DISPLAY} text-[36px] leading-[1.1]`}>Rather talk it through?</p>
                  <WhitePill href={contact.calUrl} className="mt-6 w-full">
                    Book a call
                  </WhitePill>
                  <p className="mt-5 text-[15px]">
                    Prefer to email?{" "}
                    <a href={mailto("Website")} className="inline-flex min-h-11 items-center underline underline-offset-4">
                      {site.email}
                    </a>
                  </p>
                </div>
              </div>
            </GradientArt>
          </div>
        </Band>

        <section className="bg-ink text-canvas">
          <div className="mx-auto max-w-[1178px] px-5 py-24 sm:px-8 lg:py-36">
            <h2 className={`max-w-3xl ${H}`}>See your homepage before you decide</h2>
            <p className="mt-5 max-w-sm text-[16px] leading-6 text-canvas/70">A few short questions, about two minutes. No payment now.</p>
            <a href="/start" className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-canvas px-6 text-[16px] text-ink transition hover:bg-canvas/90">
              Build my website
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
