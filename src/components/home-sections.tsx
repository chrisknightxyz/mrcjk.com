import { Reveal } from "@/components/reveal";
import { Moving } from "@/components/moving";
import { Flow } from "@/components/flow";
import { ExampleShot } from "@/components/example-shot";
import { AnswerScene, DesignScene, Drawing, SearchScene } from "@/components/scenes";
import { ConnectScene, DraftScene, LaunchScene, RequestScene } from "@/components/step-scenes";
import { GAP, Head, TextLink, Tick, WRAP } from "@/components/ui";
import { everyWebsite, picturedSteps } from "@/content/site";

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
    screen: <ExampleShot name="home-services" sizes="560px" className="object-top" />,
  },
  {
    name: "Ecommerce",
    asks: [["Who delivers flowers?", "ChatGPT"], ["Flower delivery Chicago", "Google"], ["Best thank you gift", "Gemini"], ["Florist open now", "Google Maps"]] as [string, string][],
    outs: [["New order", "Peach vase, $74"], ["New subscriber", "Every 2 weeks"], ["Wedding request", "June, 80 guests"]] as [string, string][],
    screen: <ExampleShot name="ecommerce" sizes="560px" className="object-top" />,
  },
  {
    name: "Startups",
    asks: [["Easiest payroll app?", "ChatGPT"], ["Small team payroll", "Google"], ["Compare payroll tools", "Perplexity"], ["Payroll with Slack", "Google"]] as [string, string][],
    outs: [["Demo booked", "Thursday, 2 PM"], ["New signup", "Team of 12"], ["Investor email", "Reply today"]] as [string, string][],
    screen: <ExampleShot name="saas" sizes="560px" className="object-top" />,
  },
];

// Four steps, from the first half to launch.
const stepScenes = [RequestScene, DraftScene, ConnectScene, LaunchScene];

export function HowItWorks() {
  return (
    <section id="how-it-works" className={`${WRAP} pt-24 lg:pt-36`}>
      <Head title="Half now, half when it's done" sub="Your homepage in 24 hours" center />
      <ol className="mt-12 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
        {picturedSteps.map((x, i) => {
          const Picture = stepScenes[i];
          return (
            <Reveal as="li" key={x.title} delay={i * 80}>
              <Picture />
              <span className="mt-5 block font-mono text-[13px] text-muted">0{i + 1}</span>
              <h3 className="mt-1 text-[17px] leading-6">{x.title}</h3>
              <p className="text-[16px] leading-6 text-muted">{x.line}</p>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}

const phones = [
  ["beauty", "left-[5%] top-[26%]"],
  ["hospitality", "left-[36%] top-[13%]"],
  ["gyms-and-studios", "left-[67%] top-[26%]"],
];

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
      <Reveal className="mt-16 grid overflow-hidden rounded-xl bg-gradient-to-br from-surface to-stone ring-1 ring-inset ring-ink/10 lg:mt-24 lg:grid-cols-[2fr_3fr]">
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
        {/* The same five things, seen on three phones. */}
        <div data-main role="img" aria-label="Example: a salon, a hotel and a gym website on a phone" className="relative h-[300px] overflow-hidden lg:h-[440px]">
          {phones.map(([name, place]) => (
            <div key={name} className={`dark absolute w-[28%] rounded-[24px] bg-black p-1 shadow-[-1px_-1px_0_rgb(255_255_255/0.4),0_30px_60px_-10px_#000] lg:rounded-[34px] lg:p-1.5 ${place}`}>
              <div className="aspect-[9/19] overflow-hidden rounded-[20px] lg:rounded-[28px]">
                <ExampleShot name={name} phone sizes="(min-width: 1024px) 260px, 34vw" />
              </div>
            </div>
          ))}
          <span className="absolute right-4 top-4 text-[13px] text-muted">Example</span>
        </div>
      </Reveal>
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
        <ul className={`respond ${WRAP} grid md:grid-cols-3`}>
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
