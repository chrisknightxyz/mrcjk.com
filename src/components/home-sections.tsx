import { Reveal } from "@/components/reveal";
import { Moving } from "@/components/moving";
import { Flow } from "@/components/flow";
import { PageShot } from "@/components/example-shot";
import { Pull } from "@/components/pull";
import { Receptionist } from "@/components/receptionist";
import { AnswerScene, DesignScene, SearchScene } from "@/components/scenes";
import { OneDay } from "@/components/one-day";
import { usd } from "@/lib/basket";
import { ConnectScene, LaunchScene } from "@/components/step-scenes";
import { GAP, Head, TextLink, Tick, WRAP } from "@/components/ui";
import { everyWebsite, picturedSteps, quoted } from "@/content/site";

const included = [
  { art: <DesignScene />, title: "Design", line: "Up to 5 pages, designed and written for you." },
  { art: <SearchScene />, title: "SEO", line: "Set up for Google search." },
  { art: <AnswerScene />, title: "AEO", line: "Set up for ChatGPT and AI search." },
];

const ai = [
  { title: "Answer every call", line: "An AI receptionist, day and night." },
  { title: "Clear the admin", line: "Estimates, invoices and follow-ups, done." },
  { title: "Connect it all", line: "One assistant across your business." },
];

// The three kinds of business in the moving picture.
const flows = [
  {
    name: "Main street",
    asks: [["Who fixes burst pipes?", "ChatGPT"], ["Plumber near me", "Google"], ["Plumber open now", "Google Maps"], ["Best plumber in Austin", "Gemini"]] as [string, string][],
    outs: [["New call", "8:04 PM"], ["Estimate request", "8:31 PM"], ["Visit booked", "Tomorrow, 9 AM"]] as [string, string][],
    screen: <PageShot page="plumbing-home" sizes="560px" />,
  },
  {
    name: "Ecommerce",
    asks: [["Who delivers flowers?", "ChatGPT"], ["Flower delivery Chicago", "Google"], ["Best thank you gift", "Gemini"], ["Florist open now", "Google Maps"]] as [string, string][],
    outs: [["New order", "20 tulips, $88"], ["New subscriber", "Every 2 weeks"], ["Wedding request", "June, 80 guests"]] as [string, string][],
    screen: <PageShot page="flowers-home" sizes="560px" />,
  },
  {
    name: "Startups",
    asks: [["Easiest payroll app?", "ChatGPT"], ["Small team payroll", "Google"], ["Compare payroll tools", "Perplexity"], ["Payroll with Slack", "Google"]] as [string, string][],
    outs: [["Demo booked", "Thursday, 2 PM"], ["New signup", "Team of 12"], ["Investor email", "Reply today"]] as [string, string][],
    screen: <PageShot page="payroll-home" sizes="560px" />,
  },
];

// From the first half to launch: the day the homepage is made, then the two steps after it.
export function HowItWorks() {
  return (
    <section id="how-it-works" className={`${WRAP} pt-24 lg:pt-36`}>
      <Head title="Half now, half when it's done" sub="Your homepage draft in 24 hours" />
      <div className="mt-8 lg:mt-14">
        <OneDay half={usd(quoted.website / 2)} />
      </div>
      <ol className="mt-10 grid gap-x-5 gap-y-10 md:grid-cols-2 lg:mt-14">
        {[ConnectScene, LaunchScene].map((Picture, i) => {
          const { title, line } = picturedSteps[i];
          return (
            <Reveal as="li" key={title} delay={i * 80} className="lg:flex lg:items-end lg:gap-7">
              <div className="lg:w-[300px] lg:shrink-0">
                <Picture />
              </div>
              <div className="max-lg:mt-5">
                <h3 className="text-[20px] leading-7">{title}</h3>
                <p className="mt-1 text-[16px] leading-6 text-muted">{line}</p>
              </div>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}

// What a website does, as a moving picture, and what comes with it.
export function Included() {
  return (
    <section className={`${WRAP} ${GAP}`}>
      <Head title="Searches in, customers out" sub="AEO and SEO websites for the US, UK and Canada" />
      <div className="mt-12 lg:mt-16">
        <Flow sets={flows} label="what customers ask Google and AI assistants leads to your website, and your website to calls, bookings and orders" />
      </div>
      <Moving className="mt-10 lg:mt-16">
        <ul className="grid gap-x-5 gap-y-14 md:grid-cols-3">
        {included.map((x, i) => (
          <Reveal as="li" key={x.title} delay={i * 80}>
            {x.art}
            <h3 className="mt-6 text-[20px] leading-7">{x.title}</h3>
            <p className="mt-1 text-[16px] leading-6 text-muted">{x.line}</p>
          </Reveal>
        ))}
      </ul>
      </Moving>
      <Reveal className="mt-16 grid overflow-hidden rounded-xl bg-gradient-to-br from-surface to-stone ring-1 ring-inset ring-ink/10 lg:mt-24 lg:grid-cols-[2fr_5fr]">
        <div className="p-7 lg:p-12">
          <h3 className="text-[24px] leading-8 tracking-[-0.01em]">Every website includes</h3>
          <ul className="mt-6 grid gap-3.5 text-[16px] leading-6 text-body">
            {everyWebsite.map((x) => (
              <li key={x} className="flex gap-2.5">
                <Tick />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="max-lg:px-5 max-lg:pb-7 lg:py-12 lg:pr-8">
          <p className="mb-3 flex justify-between text-[14px] leading-5 text-muted">
            Pull the edge
            <span className="text-[13px]">Example</span>
          </p>
          <Pull />
        </div>
      </Reveal>
    </section>
  );
}

// The AI services: a receptionist to try, then the three things AI can do.
export function AiBand() {
  return (
    <section id="ai" className={GAP}>
      <div className={WRAP}>
        <Head title="Let AI do the busywork" sub="You do the work that pays" link={<TextLink href="/ai">See AI services</TextLink>} />
      </div>
      <div className={`${WRAP} mt-8 lg:mt-14`}>
        <Receptionist />
        <ul className="mt-8 grid gap-x-5 gap-y-5 md:grid-cols-3 lg:mt-10">
          {ai.map((x) => (
            <li key={x.title}>
              <h3 className="text-[20px] leading-7">{x.title}</h3>
              <p className="mt-1 text-[16px] leading-6 text-muted">{x.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
