import { Reveal } from "@/components/reveal";
import { AnswerScene, DesignScene, Drawing, SearchScene } from "@/components/scenes";
import { GAP, Head, TextLink, WRAP } from "@/components/ui";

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

// What a website does, as a moving picture, and what comes with it.
export function Included({ children }: { children: React.ReactNode }) {
  return (
    <section className={`${WRAP} ${GAP}`}>
      <Head title="Searches in, customers out" sub="All included in your website" />
      <div className="mt-12 lg:mt-16">{children}</div>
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
