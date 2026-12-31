import Image from "next/image";
import { Floor } from "@/components/floor";
import { ExpertWith } from "@/components/logos";
import { HEAD, TextLink, WRAP } from "@/components/ui";
import { clients, site, social } from "@/content/site";

// One person makes it: Chris's photo from top to bottom, and the brands from earlier work.
export function Maker() {
  const linkedin = social.find((s) => s.name === "LinkedIn")!.url;
  return (
    <Floor id="about" flush>
      <div className="grid lg:min-h-[min(100svh,900px)] lg:grid-cols-2">
        <div className="relative aspect-square max-h-[80svh] w-full overflow-clip sm:aspect-[3/2] lg:order-2 lg:aspect-auto lg:max-h-none">
          <Image src="/chris-knight-working.jpg" alt="Chris Knight working on a laptop in a café" fill sizes="(min-width: 1024px) 90vw, 150vw" className="settle object-cover object-[66%_40%] grayscale" />
        </div>
        <div className={`${WRAP} flex flex-col justify-center pb-28 pt-12 lg:mx-0 lg:w-auto lg:max-w-none lg:py-28 lg:pl-[max(3rem,calc((100vw-1280px)/2))] lg:pr-16`}>
          <h2 className={HEAD}>
            {site.name} <span className="block text-muted">{site.role}</span>
          </h2>
          <p className="mt-6 max-w-[42ch] text-[17px] leading-7">MRCJK is me. I design it, write it and build it, and I&apos;m the one who replies. Nothing gets lost between a salesperson, a designer and a developer. When the job needs someone else, I tell you who and why.</p>
          <ExpertWith className="mt-6 !justify-start" />
          <p className="mt-3">
            <TextLink href={linkedin}>LinkedIn</TextLink>
          </p>
          <Brands className="mt-10 lg:mt-16" />
        </div>
      </div>
    </Floor>
  );
}

// The brands from earlier work, as one quiet line.
export function Brands({ className = "" }: { className?: string }) {
  return (
    <div className={`border-t border-ink/10 pt-8 ${className}`}>
      <p className="text-[20px] leading-7">
        I&apos;ve made work for the world&apos;s biggest brands. <span className="text-muted">Now it&apos;s your turn.</span>
      </p>
      <p className="mt-2 text-[14px] leading-5 text-muted">Past work, often through agencies. Each logo opens a page about it or the brand.</p>
      <ul className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-4 max-[359px]:grid max-[359px]:grid-cols-2 max-[359px]:justify-items-start">
        {clients.map((c) => (
          <li key={c.name}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={c.name} className="flex h-12 min-w-11 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.logo} alt="" className={`${c.h} w-auto max-w-[6rem] object-contain opacity-60 grayscale transition-opacity hover:opacity-100 ${c.mono ? "dark:invert" : "dark:brightness-[1.8]"}`} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
