import { HEAD, TextLink, WRAP } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { quoted, refunds, services } from "@/content/site";
import { priceLabel } from "@/lib/basket";
import { price } from "@/lib/currency";

const half = price(quoted.website / 2);
// What happens and what it costs, on the same line, so neither is a surprise.
const stops = [
  { when: "First message", what: "You tell me what you need", pay: "Nothing to pay" },
  { when: "You say yes", what: "We start, with a short brief", pay: `Half, from ${half}` },
  { when: "Within 24 hours", what: "You see a homepage draft", pay: "Nothing to pay" },
  { when: "When you're happy", what: "Your website goes live", pay: `Half, from ${half}` },
  { when: "After launch", what: "I look after it, or you do", pay: `${price(quoted.care)} a month, if you want it` },
];

export function HowItGoes() {
  return (
    <div className={WRAP}>
      <h2 className={HEAD}>
        You know the price first <span className="block text-muted">Here&apos;s how a website goes</span>
      </h2>
      <ol className="mt-12 lg:mt-20 lg:grid lg:grid-cols-5">
        {stops.map((s, i) => (
          <Reveal as="li" key={s.when} delay={i * 90} className="relative border-l border-ink/25 pb-9 pl-6 last:pb-0 lg:border-l-0 lg:border-t lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-7">
            <span aria-hidden="true" className={`absolute -left-[6px] top-1 h-[11px] w-[11px] rounded-full border border-ink lg:-top-[6px] lg:left-0 ${s.pay.startsWith("Nothing") ? "bg-canvas" : "bg-ink"}`} />
            <p className="text-[14px] leading-5 text-muted">{s.when}</p>
            <p className="mt-1 text-[20px] leading-7 tracking-[-0.01em] lg:min-h-[56px] lg:text-balance">{s.what}</p>
            <p className="mt-1 text-[16px] leading-6 tabular-nums text-body lg:mt-3">{s.pay}</p>
          </Reveal>
        ))}
      </ol>
      <div className="mt-16 grid gap-x-20 gap-y-8 lg:mt-28 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h3 className="text-[24px] leading-8 tracking-[-0.015em] lg:text-[30px] lg:leading-9">Every price</h3>
          <p className="mt-3 max-w-[36ch] text-[16px] leading-6 text-muted">In US dollars, card fees included. {refunds.website}</p>
          <p className="mt-3">
            <TextLink href="/pricing">Build your price</TextLink>
          </p>
        </div>
        <dl className="border-t border-ink/20">
          {services.map((s) => (
            <div key={s.id} className="flex items-baseline justify-between gap-6 border-b border-ink/20 py-4 text-[17px] leading-6 lg:text-[20px] lg:leading-7">
              <dt>{s.title}</dt>
              <dd className="shrink-0 tabular-nums text-body">
                {s.add && s.once ? "+ " : ""}
                {priceLabel(s)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
