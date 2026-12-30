import { WRAP } from "@/components/ui";
import { clients } from "@/content/site";

// The brands Chris worked with before, between two hairlines.
export function Clients({ className = "" }: { className?: string }) {
  return (
    <section className={`${WRAP} ${className} grid items-center gap-10 border-y border-ink/10 py-14 lg:grid-cols-2 lg:py-20`}>
      <p className="text-[24px] leading-[32px] tracking-[-0.01em] sm:text-[30px] sm:leading-[38px]">
        I&apos;ve made work for the world&apos;s biggest brands. <span className="block text-muted">Now it&apos;s your turn.</span>
      </p>
      <ul className="flex flex-wrap items-center justify-between gap-6">
        {clients.map((c) => (
          <li key={c.name}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={c.name} className="flex h-12 min-w-11 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.logo} alt="" className={`${c.h} w-auto max-w-[6rem] object-contain opacity-60 grayscale transition-opacity hover:opacity-100 ${c.mono ? "dark:invert" : "dark:brightness-[1.8]"}`} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
