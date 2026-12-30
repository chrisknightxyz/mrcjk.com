import Image from "next/image";
import { Button } from "@/components/button";
import { Marks } from "@/components/logos";
import { Reveal } from "@/components/reveal";
import { contact } from "@/content/site";

// The page system: open sections in one 1280px column. Each opens with a white line, then a grey one at the same size.
export const WRAP = "mx-auto w-[calc(100%-2.5rem)] max-w-[1280px] lg:w-[calc(100%-6rem)]";
export const HEAD = "text-balance text-[30px] leading-[38px] tracking-[-0.014em] sm:text-[36px] sm:leading-[45px]";
export const GAP = "pt-24 lg:pt-44";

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
export function PageTop({ eyebrow, title, sub, children }: { eyebrow: React.ReactNode; title: React.ReactNode; sub: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={`${WRAP} pt-12 lg:pt-20`}>
      <h1 className="rise">
        <span className="block text-[16px] text-muted">{eyebrow}</span>{" "}
        <span className="mt-4 block text-balance text-[36px] leading-[42px] tracking-[-0.02em] sm:text-[48px] sm:leading-[56px]">
          {title} <span className="block text-muted">{sub}</span>
        </span>
      </h1>
      {children && <div className="rise mt-9 grid max-w-[300px] gap-3 [animation-delay:120ms]">{children}</div>}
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
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section id="faq" className={`${WRAP} ${GAP} grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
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
    </section>
  );
}

// The last word on every page.
export function Close({ title = "Start your website", sub = "It takes two minutes", call = false, photo = false }: { title?: string; sub?: string; call?: boolean; photo?: boolean }) {
  const build = (
    <Button key="build" href="/start" variant={call ? "secondary" : "primary"} arrow={!call}>
      Build my website
    </Button>
  );
  const book = (
    <Button key="book" href={contact.calUrl} variant={call ? "primary" : "secondary"}>
      Book a 15-minute call
    </Button>
  );
  if (photo)
    return (
      <section className={`${WRAP} grid items-center gap-10 pb-24 pt-12 lg:pt-20 lg:grid-cols-2 lg:gap-20 lg:pb-36`}>
        <div className="max-lg:text-center">
          <h2 className={HEAD}>
            {title} <span className="block text-muted">{sub}</span>
          </h2>
          <div className="mt-8 grid max-w-[300px] gap-3 max-lg:mx-auto">{[build, book]}</div>
        </div>
        <Image src="/chris-knight.jpg" alt="Chris Knight" width={1518} height={1012} sizes="(min-width: 1024px) 600px, 100vw" className="w-full rounded-xl max-lg:order-first" />
      </section>
    );
  return (
    <section className={`${WRAP} pb-24 pt-28 text-center lg:pb-36 lg:pt-52`}>
      <h2 className={HEAD}>
        {title} <span className="block text-muted">{sub}</span>
      </h2>
      <div className="mx-auto mt-8 grid max-w-[300px] gap-3">{call ? [book, build] : [build, book]}</div>
    </section>
  );
}
