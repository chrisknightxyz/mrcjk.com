import { Floor, type Tone } from "@/components/floor";
import { Marks } from "@/components/logos";
import { Reveal } from "@/components/reveal";
import { contact } from "@/content/site";

// The page system: open sections in one 1280px column. Each opens with a white line, then a grey one at the same size.
export const WRAP = "mx-auto w-[calc(100%-2.5rem)] max-w-[1280px] lg:w-[calc(100%-6rem)]";
export const HEAD = "text-balance text-[36px] leading-[41px] tracking-[-0.022em] sm:text-[44px] sm:leading-[49px] lg:text-[56px] lg:leading-[61px]";
// The opening's own size, for the few words that carry a section.
export const HUGE = "text-[clamp(50px,14.6vw,72px)] leading-[0.98] tracking-[-0.04em] md:text-[clamp(64px,7.6vw,112px)] md:leading-[0.96] md:tracking-[-0.05em]";

export function Head({ title, sub, link, center }: { title: React.ReactNode; sub: React.ReactNode; link?: React.ReactNode; center?: boolean }) {
  return (
    <Reveal className={center ? "text-center" : "flex flex-wrap items-end justify-between gap-x-8 gap-y-2"}>
      <h2 className={HEAD}>
        {title} <span className="block text-muted">{sub}</span>
      </h2>
      {link}
    </Reveal>
  );
}

// The top of a page: its one h1 (small line, white line, grey line), then what to do next.
export function PageTop({ eyebrow, title, sub, center, children }: { center?: boolean; eyebrow: React.ReactNode; title: React.ReactNode; sub: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={`${WRAP} pt-12 lg:pt-20 ${center ? "text-center" : ""}`}>
      <h1 className="rise">
        <span className="block text-[16px] text-muted">{eyebrow}</span>{" "}
        <span className="mt-4 block text-balance text-[40px] leading-[45px] tracking-[-0.025em] sm:text-[56px] sm:leading-[61px] lg:text-[72px] lg:leading-[76px]">
          {title} <span className="block text-muted">{sub}</span>
        </span>
      </h1>
      {children && <div className={`rise mt-9 grid max-w-[300px] gap-3 [animation-delay:120ms] ${center ? "mx-auto" : ""}`}>{children}</div>}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="group inline-flex min-h-11 items-center gap-2 text-[16px] text-ink">
      {children}
      <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
        →
      </span>
    </a>
  );
}

export function Tick() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1 h-4 w-4 shrink-0">
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Small brighter corners on a hairline box.
export function Corners() {
  return ["left-[-1px] top-[-1px] border-l border-t", "right-[-1px] top-[-1px] border-r border-t", "bottom-[-1px] left-[-1px] border-b border-l", "bottom-[-1px] right-[-1px] border-b border-r"].map((c) => (
    <span key={c} aria-hidden="true" className={`absolute h-3 w-3 border-ink/50 ${c}`} />
  ));
}

// Numbered steps, each with a line drawing that draws itself as it comes into view.
export function Steps({ items }: { items: { art: React.ReactNode; title: string; line: string }[] }) {
  return (
    <ol className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16">
      {items.map((x, i) => (
        <Reveal as="li" key={x.title} delay={i * 120} className="relative flex min-h-[230px] flex-col justify-between border border-ink/10 p-6 md:min-h-[300px]">
          <Corners />
          <span className="font-mono text-[13px] text-muted">0{i + 1}</span>
          {x.art}
          <span className="text-[17px] leading-6">
            {x.title}
            <span className="block text-[16px] text-muted">{x.line}</span>
          </span>
        </Reveal>
      ))}
    </ol>
  );
}

// Five questions at most (`faqsOn` in site.ts), then a person to ask.
// `bare`: only the questions, to stand on a floor that another point already has.
export function Faq({ items, tone = "paper", bare }: { items: { q: string; a: string }[]; tone?: Tone; bare?: boolean }) {
  const body = (
    <div id={bare ? "faq" : undefined} className={`${WRAP} grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
      <h2 className={HEAD}>
        Questions <span className="block text-muted">Straight answers</span>
      </h2>
      <div className="border-t border-ink/10">
        {items.map((f) => (
          <details key={f.q} className="group border-b border-ink/10">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px]">
              {f.q}
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-45">
                <path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </summary>
            <p className="max-w-[60ch] pb-6 pr-10 text-[16px] leading-6 text-muted">{f.a}</p>
          </details>
        ))}
        <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="group mt-5 inline-flex min-h-11 items-center gap-3 text-[17px]">
          <Marks ids={["whatsapp"]} className="h-6 w-6" />
          Ask Chris on WhatsApp
          <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
            →
          </span>
        </a>
      </div>
    </div>
  );
  if (bare) return body;
  return (
    <Floor id="faq" tone={tone}>
      {body}
    </Floor>
  );
}
