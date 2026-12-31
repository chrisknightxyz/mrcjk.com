import { Computer, Phone } from "@/components/exhibit";
import { HEAD, TextLink, WRAP } from "@/components/ui";
import type { Site } from "@/components/site-screen";
import { caseStudies } from "@/content/site";

// Three live websites, hung like pictures: one large, two that step down beside each other. Each opens its story.
export function SelectedWork() {
  const [first, second, third] = caseStudies;
  return (
    <div className={WRAP}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 className={HEAD}>
          Selected work <span className="block text-muted">Live today, so go and look</span>
        </h2>
        <TextLink href="/work">All the work</TextLink>
      </div>
      <Piece site={first} sizes="(min-width: 1280px) 1280px, 95vw" className="mt-10 lg:mt-16" phone />
      <div className="mt-14 grid gap-x-16 gap-y-14 md:grid-cols-[1.35fr_1fr] lg:mt-28 lg:gap-x-24">
        <Piece site={second} sizes="(min-width: 768px) 55vw, 95vw" />
        <Piece site={third} sizes="(min-width: 768px) 40vw, 95vw" className="md:mt-32 lg:mt-52" />
      </div>
    </div>
  );
}

function Piece({ site: c, sizes, phone, className = "" }: { site: Site; sizes: string; phone?: boolean; className?: string }) {
  return (
    <a href={`/work/${c.slug}`} className={`group block ${className}`}>
      <span className={`relative block ${phone ? "pr-[7%] pb-[5%] max-sm:pb-[9%]" : ""}`}>
        <Computer site={c} sizes={sizes} />
        {phone && (
          <span className="absolute bottom-0 right-0 block w-[22%] sm:w-[17%]">
            <Phone site={c} sizes="(min-width: 1024px) 240px, 24vw" />
          </span>
        )}
      </span>
      <span className="mt-5 flex items-baseline justify-between gap-4 lg:mt-6">
        <h3 className="text-[24px] leading-8 tracking-[-0.02em] lg:text-[30px] lg:leading-9">{c.short}</h3>
        <span className="shrink-0 text-[14px] text-muted">{c.sector}</span>
      </span>
      <span className="mt-1 block max-w-[46ch] text-[17px] leading-7 text-body">
        {c.line}
        {c.own && " My own product."}
      </span>
      <span className="mt-2 inline-flex min-h-11 items-center gap-2 text-[16px]">
        Read the story
        <span aria-hidden="true" className="transition group-hover:translate-x-1">
          →
        </span>
      </span>
    </a>
  );
}
