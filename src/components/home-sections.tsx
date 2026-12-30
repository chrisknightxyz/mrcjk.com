import { Reveal } from "@/components/reveal";
import { Flow } from "@/components/flow";
import { AnswerScene, DesignScene, Drawing, SearchScene, SiteScreen } from "@/components/scenes";
import { GAP, Head, Steps, TextLink, WRAP } from "@/components/ui";
import { stepsIn } from "@/content/site";
import type { Currency } from "@/lib/currency";

const included = [
  { art: <DesignScene />, title: "Design", line: "Up to 5 pages, designed and written for you." },
  { art: <SearchScene />, title: "SEO", line: "Set up for Google search." },
  { art: <AnswerScene />, title: "AEO", line: "Set up for ChatGPT and AI search." },
];

const ai = [
  { art: "calls", title: "Answer every call", line: "An AI receptionist, day and night." },
  { art: "loop", title: "Clear the admin", line: "Estimates, invoices and follow-ups, done." },
  { art: "network", title: "Connect it all", line: "One assistant across your business." },
];

// The three kinds of business in the moving picture.
const flows = [
  {
    name: "Main street",
    asks: [["Who fixes burst pipes?", "ChatGPT"], ["Plumber near me", "Google"], ["Plumber open now", "Google Maps"], ["Best plumber in Austin", "Gemini"]] as [string, string][],
    outs: [["New call", "8:04 PM"], ["Estimate request", "8:31 PM"], ["Visit booked", "Tomorrow, 9 AM"]] as [string, string][],
    screen: <SiteScreen biz="Your Plumbing Co." nav={["Repairs", "Drains", "Heaters"]} tag="Plumbing · Austin, TX" title="Burst pipe? We're on our way" ctas={["Call now", "Get an estimate"]} tone="bg-[radial-gradient(90%_130%_at_85%_10%,#3f63d6,#16234f_45%,#0c0f1a_80%)]" />,
  },
  {
    name: "Ecommerce",
    asks: [["Best coffee beans?", "ChatGPT"], ["Coffee subscription", "Google"], ["Gift for a coffee lover", "Gemini"], ["Fresh roasted coffee", "Google"]] as [string, string][],
    outs: [["New order", "2 bags"], ["New subscriber", "Every 2 weeks"], ["Gift card sold", "To a friend"]] as [string, string][],
    screen: <SiteScreen biz="Your Coffee Co." nav={["Beans", "Gear", "Gifts"]} tag="Roasted to order" title="Fresh coffee, to your door" ctas={["Shop now", "Subscribe"]} tone="bg-[radial-gradient(90%_130%_at_85%_10%,#b0552f,#46200f_45%,#140d0a_80%)]" />,
  },
  {
    name: "Startups",
    asks: [["Easiest payroll app?", "ChatGPT"], ["Small team payroll", "Google"], ["Compare payroll tools", "Perplexity"], ["Payroll with Slack", "Google"]] as [string, string][],
    outs: [["Demo booked", "Thursday, 2 PM"], ["New signup", "Team of 12"], ["Investor email", "Reply today"]] as [string, string][],
    screen: <SiteScreen biz="Your Startup" nav={["Product", "Customers", "Docs"]} tag="Payroll software" title="Payroll in two clicks" ctas={["Get a demo", "Pricing"]} tone="bg-[radial-gradient(90%_130%_at_85%_10%,#2b8a86,#0f3a3d_45%,#0b1213_80%)]" />,
  },
];

// Three steps, from the first half to launch.
export function HowItWorks({ currency }: { currency: Currency }) {
  return (
    <section id="how-it-works" className={`${WRAP} pt-24 lg:pt-36`}>
      <Head title="Half now, half when it's done" sub="Your homepage in 24 hours" center />
      <Steps items={stepsIn(currency).map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
    </section>
  );
}

// What a website does, as a moving picture, and what comes with it.
export function Included() {
  return (
    <section className={`${WRAP} ${GAP}`}>
      <Head title="Searches in, customers out" sub="All included in your website" />
      <div className="mt-12 lg:mt-16">
        <Flow sets={flows} label="what customers ask Google and AI assistants leads to your website, and your website to calls, bookings and orders" />
      </div>
      <ul className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:mt-16">
        {included.map((x, i) => (
          <Reveal as="li" key={x.title} delay={i * 80}>
            {x.art}
            <h3 className="mt-6 text-[20px] leading-7">{x.title}</h3>
            <p className="mt-1 text-[16px] leading-6 text-muted">{x.line}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

// The AI services, as three drawings between two hairlines.
export function AiBand() {
  return (
    <section id="ai" className={GAP}>
      <div className={WRAP}>
        <Head title="Let AI do the busywork" sub="You do the work that pays" link={<TextLink href="/ai">See AI services</TextLink>} />
      </div>
      <div className="mt-12 border-y border-ink/10 lg:mt-16">
        <ul className={`${WRAP} grid md:grid-cols-3`}>
          {ai.map((x, i) => (
            <Reveal as="li" key={x.title} delay={i * 120} className="border-ink/10 max-md:border-b max-md:last:border-b-0 md:border-r md:first:border-l">
              <span className="flex h-44 items-center justify-center md:h-[340px] md:border-b md:border-ink/10">
                <Drawing name={x.art} className="h-28 text-ink md:h-36" />
              </span>
              <span className="block pb-10 md:p-6 lg:p-8">
                <span className="block text-[24px] leading-8 tracking-[-0.01em]">{x.title}</span>
                <span className="mt-1 block text-[16px] leading-6 text-muted">{x.line}</span>
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
