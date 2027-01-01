import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@/components/button";
import { Computer, Phone } from "@/components/exhibit";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { HEAD, HUGE, PageTop, TextLink, Tick, WRAP } from "@/components/ui";
import { caseStudies } from "@/content/site";
import { graph, pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const i = caseStudies.findIndex((c) => c.slug === slug);
  if (i < 0) notFound();
  return { c: caseStudies[i], next: caseStudies[(i + 1) % caseStudies.length] };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { c } = await find(params);
  return pageMeta({ title: `${c.short}: ${c.sector.toLowerCase()} website`, description: `${c.line} What it had to do, what I made and what's ${c.soon ? "in it" : "there today"}.`, path: `/work/${c.slug}` });
}

// One website's story: what it had to do, what I did about it, and what anyone can check on the site today. No results are
// claimed, because none are published.
export default async function StoryPage({ params }: Props) {
  const { c, next } = await find(params);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path: `/work/${c.slug}`, title: c.short, description: c.line, trail: [{ name: "Work", path: "/work" }] }) }} />
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className="pb-24 lg:pb-40">
          <PageTop eyebrow={`${c.sector}${c.own ? ", my own product" : ""}`} title={c.name} sub={c.line}>
            {c.soon ? (
              <p className="text-[17px] leading-7">Not live yet</p>
            ) : (
              <Button href={c.url} arrow>
                Visit {c.domain}
              </Button>
            )}
          </PageTop>
          <Grow className={`${WRAP} relative mt-14 lg:mt-20`}>
            <span className="relative block pb-[9%] pr-[7%] sm:pb-[5%]">
              <Computer site={c} sizes="(min-width: 1280px) 1200px, 95vw" eager />
              <span className="absolute bottom-0 right-0 block w-[22%] sm:w-[17%]">
                <Phone site={c} sizes="(min-width: 1024px) 240px, 24vw" />
              </span>
            </span>
          </Grow>
        </div>

        <Floor tone="paper" id="story">
          <div className={WRAP}>
            <div className="grid gap-x-20 gap-y-6 lg:grid-cols-[0.6fr_1fr]">
              <h2 className="text-[17px] leading-7 text-muted">What it had to do</h2>
              <p className="max-w-[26ch] text-[30px] leading-9 tracking-[-0.022em] lg:text-[44px] lg:leading-[52px]">{c.job}</p>
              <h2 className="mt-10 text-[17px] leading-7 text-muted lg:mt-20">What I did about it</h2>
              <div className="lg:mt-20">
                <p className="max-w-[46ch] text-[20px] leading-8 lg:text-[24px] lg:leading-9">{c.how}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {c.part.map((p) => (
                    <li key={p} className="rounded-full border border-ink/25 px-4 py-2 text-[16px] leading-6">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Floor>

        <Floor id="there">
          <div className={WRAP}>
            <div className="grid gap-x-20 gap-y-10 lg:grid-cols-2 lg:items-end">
              <h2 className={HEAD}>
                {c.soon ? "What's in it" : "There today"} <span className="block text-muted">{c.soon ? "Coming soon" : "Go and check"}</span>
              </h2>
              <ul className="border-t border-ink/20">
                {c.there.map((t) => (
                  <li key={t} className="flex gap-4 border-b border-ink/20 py-4 text-[20px] leading-7">
                    <Tick /> {t}
                  </li>
                ))}
              </ul>
            </div>
            {c.inside && (
              <div className={`mt-14 grid gap-x-12 gap-y-12 lg:mt-24 ${c.inside.length > 1 ? "md:grid-cols-2" : ""}`}>
                {c.inside.map((p) => (
                  <figure key={p.src}>
                    <Grow>
                      <Image src={p.src} alt="" width={1680} height={1050} sizes={c.inside!.length > 1 ? "(min-width: 768px) 50vw, 95vw" : "95vw"} className="h-auto w-full rounded-lg ring-1 ring-ink/10 lg:rounded-2xl" />
                    </Grow>
                    <figcaption className="mt-4 text-[17px] leading-7 text-body">{p.say}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </Floor>

        <Floor tone="paper" id="next">
          <div className={`${WRAP} grid gap-x-20 gap-y-14 lg:grid-cols-[1.6fr_1fr] lg:items-end`}>
            <a href={`/work/${next.slug}`} className="group block">
              <span className="text-[16px] leading-6 text-muted">Next website</span>
              <span className={`${HUGE} mt-3 block transition-transform duration-300 ease-out lg:group-hover:translate-x-4`}>
                {next.short} <span aria-hidden="true" className="max-sm:hidden">→</span>
              </span>
            </a>
            <div className="border-t border-ink/20 pt-6">
              <p className="text-[20px] leading-7">Want something like this?</p>
              <Button href="/start?pick=website" className="mt-5 w-full sm:max-w-[300px]">
                Build my website
              </Button>

              <p className="mt-2">
                <TextLink href="/services">What I do</TextLink>
              </p>
            </div>
          </div>
        </Floor>
      </main>
      <Footer />
    </>
  );
}
