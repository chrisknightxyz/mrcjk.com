import { Button } from "@/components/button";
import { serviceArt } from "@/components/diner-scenes";
import { Floor, Grow } from "@/components/floor";
import { Marks } from "@/components/logos";
import { HUGE, TextLink, Tick, WRAP } from "@/components/ui";
import { pillars, quoted, type LogoId, type Pillar } from "@/content/site";
import { find, priceLabel } from "@/lib/basket";
import { price } from "@/lib/currency";

const marks: Record<Pillar, LogoId[]> = {
  build: ["figma", "framer", "nextjs", "vercel"],
  discover: ["google", "googlemaps", "chatgpt", "claude", "gemini", "perplexity"],
  grow: ["chatgpt", "claude", "whatsapp", "googlecalendar", "zapier", "quickbooks"],
};

// The three on the homepage: one line of type each, the same size and with the same facts, so none reads as an extra.
export function PillarRows() {
  return (
    <ul className="group/list border-t border-ink/20">
      {pillars.map((p) => {
        const lowest = Math.min(...p.sells.map(find).filter((s) => !s.add).map((s) => s.once!));
        return (
          <li key={p.id} className="border-b border-ink/20">
            <a href={p.href} className="group grid gap-x-10 gap-y-5 py-9 transition-opacity duration-150 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] md:items-end lg:py-14 [@media(hover:hover)]:group-hover/list:opacity-50 [@media(hover:hover)]:hover:!opacity-100">
              <h3 className={`${HUGE} transition-transform duration-300 ease-out lg:group-hover:translate-x-4`}>{p.title}</h3>
              <span className="block">
                <span className="block text-[17px] leading-6 lg:text-[20px] lg:leading-7">{p.problem}</span>
                <span className="mt-4 flex flex-wrap gap-2.5">
                  <Marks ids={marks[p.id]} />
                </span>
                <span className="mt-4 flex min-h-11 items-center justify-between gap-4 text-[17px] leading-6">
                  <span className="tabular-nums text-muted">
                    {p.what}, from {price(lowest)}
                  </span>
                  <span aria-hidden="true" className="text-[20px] transition-transform duration-150 group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

// The same three on /services, a floor each: the problem, what I do about it, what you get and what it costs.
export function PillarFloors() {
  const art = { build: serviceArt.website, discover: serviceArt.seo, grow: serviceArt.automation };
  return pillars.map((p, i) => (
    <Floor key={p.id} id={p.id} tone={i % 2 ? "night" : "paper"}>
      <div className={WRAP}>
        <h2 className={HUGE}>{p.title}</h2>
        <div className="mt-10 grid gap-x-20 gap-y-12 lg:mt-16 lg:grid-cols-2">
          <Grow className={i % 2 ? "lg:order-2" : ""}>{art[p.id]}</Grow>
          <div className="flex flex-col">
            <p className="text-balance text-[24px] leading-8 tracking-[-0.015em] lg:text-[30px] lg:leading-9">{p.problem}</p>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-7 text-body">{p.answer}</p>
            <ul className="mt-8 border-t border-ink/15">
              {p.gets.map((x) => (
                <li key={x} className="flex gap-3 border-b border-ink/15 py-3.5 text-[17px] leading-6">
                  <Tick /> {x}
                </li>
              ))}
            </ul>
            <dl className="mt-8 grid gap-2 text-[17px] leading-6">
              {p.sells.map(find).map((s) => (
                <div key={s.id} className="flex items-baseline justify-between gap-6">
                  <dt>{s.title}</dt>
                  <dd className="whitespace-nowrap tabular-nums text-muted">
                    {s.add && s.once ? "+ " : ""}
                    {priceLabel(s)}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-auto lg:pt-10">
              <Button href={p.start.href} arrow className="max-sm:w-full">
                {p.start.label}
              </Button>
              <TextLink href={p.href}>{p.more}</TextLink>
            </div>
          </div>
        </div>
      </div>
    </Floor>
  ));
}

export function AllThree() {
  return (
    <p className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-1 text-[17px] leading-6">
      <span>
        Want all three? <span className="text-muted">The retainer is {price(quoted.retainer)} a month, one request at a time.</span>
      </span>
      <TextLink href="/pricing#retainer">See the retainer</TextLink>
    </p>
  );
}
