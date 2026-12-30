import type { Metadata } from "next";
import { Button } from "@/components/button";
import { CurrencySwitch } from "@/components/currency";
import { Flow } from "@/components/flow";
import { Footer } from "@/components/footer";
import { OrderButton } from "@/components/order-button";
import { Reveal } from "@/components/reveal";
import { CallScreen, Drawing } from "@/components/scenes";
import { SiteHeader } from "@/components/site-header";
import { PlayOnHover, SiteScreen } from "@/components/site-screen";
import { Close, GAP, Head, PageTop, Steps, TextLink, WRAP } from "@/components/ui";
import { caseStudies, contact, quoted, quotedIn, services, site } from "@/content/site";
import { price, priceIn, usd } from "@/lib/basket";
import { pageMeta } from "@/lib/meta";
import { currencyName } from "@/lib/currency";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

const list = services.filter((s) => s.category === "AI and automation");

export const metadata: Metadata = pageMeta({
  title: "AI for your business: receptionist, chat and automation",
  description: `AI that answers calls, books jobs and does the admin for businesses in the US, UK and Canada. An AI plan is ${usd(quoted.aiPlan)}; full builds from ${usd(quoted.ai)}, then ${usd(quoted.aiMonthly)} a month, in US dollars.`,
  path: "/ai",
});

const flow = [
  {
    name: "Receptionist",
    asks: [["Missed call", "7:42 PM"], ["Open Saturday?", "Text"], ["Can I get a price?", "Website chat"], ["Move my appointment", "Phone"]] as [string, string][],
    outs: [["Appointment booked", "Your calendar"], ["Estimate sent", "By email"], ["You're told", "By text"]] as [string, string][],
    screen: <CallScreen />,
  },
];

const steps = [
  { art: "form", title: "Find the busywork", line: "I review how you work" },
  { art: "loop", title: "Automate it", line: "Calls, booking, follow-ups and admin" },
  { art: "network", title: "Train your team", line: "Ready to use on day one" },
];

// AI for your business: a different buyer from the website, so its own page and its own pitch.
export default async function AiPage() {
  const currency = await shownCurrency();
  const checkout = checkoutOn();
  return (
    <>
      <SiteHeader quiet />
      <main className="overflow-x-clip">
        <PageTop eyebrow={`Built by an ${site.role}`} title="Let AI do the busywork" sub="It answers, books and follows up">
          <Button href={contact.calUrl} arrow>
            Book a 15-minute call
          </Button>
          <p className="text-[16px] text-muted">Start with a plan, {price(quotedIn(currency).aiPlan, currency)}</p>
        </PageTop>
        <div className={`${WRAP} rise mt-10 [animation-delay:240ms]`}>
          <Flow sets={flow} label="calls, texts and questions go to an AI assistant, which books appointments, sends estimates and tells you" />
        </div>

        <section id="pricing" className={`${WRAP} ${GAP}`}>
          <Head title="Start small, or go all in" sub={`Prices in ${currencyName[currency]}`} />
          <ul className="mt-12 border-t border-ink/10 lg:mt-16">
            {list.map((s) => (
              <li key={s.title} className="grid items-center gap-x-8 gap-y-4 border-b border-ink/10 py-7 grid-cols-[1fr_auto] lg:grid-cols-[1.5fr_1fr_170px] lg:py-8">
                <div className="max-lg:col-span-2">
                  <h3 className="text-[24px] leading-8 tracking-[-0.01em]">{s.title}</h3>
                  <p className="mt-1 text-[16px] leading-6 text-muted">{s.body}</p>
                </div>
                <p className="text-[24px] leading-8 tracking-[-0.01em] tabular-nums">
                  {s.from && <span className="text-muted">From </span>}
                  {price((priceIn(s, currency).once ?? priceIn(s, currency).monthly)!, currency)}
                  <span className="block text-[16px] tracking-normal text-muted">{priceIn(s, currency).once === undefined ? "A month" : priceIn(s, currency).monthly ? `Then ${price(priceIn(s, currency).monthly!, currency)} a month` : "One time"}</span>
                </p>
                <OrderButton name={s.title} items={[s.title]} checkout={checkout} className="min-w-[104px] lg:w-full" />
              </li>
            ))}
          </ul>
          <CurrencySwitch className="-ml-3 mt-3" />
        </section>

        <section className={`${WRAP} ${GAP}`}>
          <Head title="Three steps" sub="Start with the plan" center />
          <Steps items={steps.map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
        </section>

        {/* Proof: an AI assistant already live on one of my own products. */}
        <section className={`${WRAP} ${GAP}`}>
          <Head title="See it working" sub="An assistant I built for Private Clubs" link={<TextLink href="https://www.theprivateclubs.com">Try it</TextLink>} />
          <Reveal className="dark mt-12 overflow-hidden rounded-xl bg-[radial-gradient(110%_100%_at_80%_0%,rgb(var(--line)),rgb(var(--stone))_60%)] px-4 pb-16 pt-8 sm:px-16 sm:py-20 lg:mt-16">
            <div data-hover>
              <PlayOnHover inView={false} className="relative block aspect-[16/10] w-[88%]">
                <SiteScreen site={caseStudies.find((c) => c.name === "Private Clubs")!} alt="Private Clubs homepage" sizes="(min-width: 1000px) 920px, 92vw" phoneSizes="(min-width: 640px) 150px, 14vw" />
              </PlayOnHover>
            </div>
          </Reveal>
        </section>

        <Close title="Get your time back" sub="Tell me what slows you down" call />
      </main>
      <Footer />
    </>
  );
}
