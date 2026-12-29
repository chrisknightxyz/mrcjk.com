import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Title } from "@/components/shell";
import { caseStudies, contact, portfolio } from "@/content/site";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Work",
  description: "Websites designed by Chris Knight, including The London Grooming Company and Private Clubs, with earlier work and press.",
  path: "/work",
});

// The first is full width; the rest step across the grid.
const place = ["lg:col-span-12", "lg:col-span-7", "lg:col-span-5 lg:mt-40", "lg:col-span-7 lg:col-start-3"];
const sizes = ["100vw", "(min-width: 1024px) 58vw, 100vw", "(min-width: 1024px) 42vw, 100vw", "(min-width: 1024px) 58vw, 100vw"];

export default function WorkPage() {
  return (
    <>
      <Title small="Work" intro="Four live sites. Open any of them and look around.">
        Go and see for yourself
      </Title>

      <ul className="wrap grid gap-x-8 gap-y-16 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-28">
        {caseStudies.map((c, i) => (
          <li key={c.url} className={place[i]}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="group block">
              <span className="block overflow-hidden bg-ink/5">
                <Image
                  src={c.image}
                  alt={`${c.name} homepage`}
                  width={c.size[0]}
                  height={c.size[1]}
                  sizes={sizes[i]}
                  priority={i === 0}
                  className="w-full transition-transform duration-[1200ms] ease-door group-hover:scale-[1.02]"
                />
              </span>
              <span className={`mt-5 grid gap-x-12 gap-y-2 ${i === 0 ? "lg:grid-cols-12" : ""}`}>
                <span className={i === 0 ? "lg:col-span-7" : ""}>
                  <span className="t-lg block decoration-1 underline-offset-[6px] group-hover:underline">{c.name}</span>
                  <span className="mt-1 block text-muted">
                    {c.sector}
                    {"own" in c && c.own ? ", my own product" : ""}
                  </span>
                </span>
                <span className={`block max-w-[52ch] text-body ${i === 0 ? "lg:col-span-5 lg:pt-2" : ""}`}>
                  {c.summary}
                  <span className="mt-2 block text-muted">{c.built.join(", ")}</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <section className="wrap grid gap-x-12 gap-y-8 pb-20 pt-28 lg:grid-cols-12 lg:pb-32 lg:pt-44">
        <h2 className="t-lg lg:col-span-5">Earlier work and press</h2>
        <ul className="lg:col-span-7">
          {portfolio.map((w) => (
            <li key={w.url} className="rule last:border-b">
              <a href={w.url} target="_blank" rel="noopener noreferrer" className="group grid gap-x-8 gap-y-0.5 py-4 sm:grid-cols-[1fr_auto]">
                <span className="underline-offset-4 group-hover:underline">{w.title}</span>
                <span className="text-muted">{w.source}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="about" className="dusk">
        <div className="grid lg:grid-cols-2">
          <Image
            src="/chris-knight-working.jpg"
            alt="Chris Knight working on a laptop in a café"
            width={1600}
            height={1066}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-full max-h-[720px] w-full object-cover object-[60%_50%]"
          />
          <div className="flex flex-col justify-end gap-8 px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
            <h2 className="t-lg max-w-[16ch]">One person, start to finish</h2>
            <p className="t-md max-w-[46ch] text-body">
              I&apos;m Chris. I design, build and look after every site myself. I&apos;ve made digital work for Nike, Google, Snapchat and Manchester
              City. Now I do it for local businesses.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/start" className="btn btn-lamp">
                Build my website
              </Link>
              <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                Book a call
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
