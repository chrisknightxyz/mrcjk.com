import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/button";
import { Compare } from "@/components/compare";
import { Floor } from "@/components/floor";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { HEAD, TextLink, WRAP } from "@/components/ui";
import { guides, minutes } from "@/content/guides";
import { site } from "@/content/site";
import { articleJsonLd, graph, pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return guides.find((g) => g.slug === slug) ?? notFound();
};
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const anchor = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await find(params);
  return pageMeta({ title: g.title, description: g.short, path: `/guides/${g.slug}` });
}

// A guide: the short answer in large type, then the reasons, then the page that sells it.
export default async function GuidePage({ params }: Props) {
  const g = await find(params);
  const path = `/guides/${g.slug}`;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: graph({ path, title: g.title, description: g.short, trail: [{ name: "Guides", path: "/guides" }] }, articleJsonLd({ title: g.title, description: g.short, path, updated: g.updated })) }}
      />
      <SiteHeader />
      <main>
        <article>
          <header className={`${WRAP} pb-20 pt-12 lg:pb-32 lg:pt-20`}>
            <p className="text-[16px] text-muted">
              <a href="/guides" className="inline-flex min-h-11 items-center underline decoration-ink/30 underline-offset-4 hover:text-ink">
                Guides
              </a>
              , {minutes(g)} minutes
            </p>
            <h1 className="mt-2 max-w-[16ch] text-balance text-[40px] leading-[45px] tracking-[-0.025em] sm:text-[56px] sm:leading-[61px] lg:text-[72px] lg:leading-[76px]">{g.title}</h1>
            <p className="mt-8 max-w-[52ch] text-[20px] leading-8 lg:mt-12 lg:text-[24px] lg:leading-9">{g.answer}</p>
            <p className="mt-6 text-[14px] leading-5 text-muted">
              By {site.name}, <time dateTime={g.updated}>{day(g.updated)}</time>
            </p>
          </header>

          <Floor tone="paper">
            <div className={`${WRAP} grid gap-y-16 lg:gap-y-24`}>
              {g.parts.map((p) => (
                <section key={p.title} id={anchor(p.title)} className="scroll-mt-24 grid gap-x-20 gap-y-6 lg:grid-cols-[0.6fr_1fr]">
                  <h2 className="text-balance text-[24px] leading-8 tracking-[-0.02em] lg:text-[30px] lg:leading-9">{p.title}</h2>
                  <div className="min-w-0 max-w-[760px]">
                    {p.text?.map((t) => (
                      <p key={t} className="mb-5 max-w-[64ch] text-[17px] leading-7 last:mb-0 lg:text-[20px] lg:leading-8">
                        {t}
                      </p>
                    ))}
                    {p.list && (
                      <ul className={`border-t border-ink/20 ${p.text ? "mt-6" : ""}`}>
                        {p.list.map((l) => (
                          <li key={l} className="border-b border-ink/20 py-4 text-[17px] leading-7 lg:text-[20px] lg:leading-8">
                            {l}
                          </li>
                        ))}
                      </ul>
                    )}
                    {p.table && <Compare ask={p.table.head[0]} a={p.table.head[1]} b={p.table.head[2]} rows={p.table.rows} />}
                  </div>
                </section>
              ))}
              {g.sources && (
                <section className="grid gap-x-20 gap-y-3 border-t border-ink/20 pt-8 lg:grid-cols-[0.6fr_1fr]">
                  <h2 className="text-[17px] leading-7 text-muted">Checked against</h2>
                  <ul>
                    {g.sources.map((s) => (
                      <li key={s.url}>
                        <TextLink href={s.url}>{s.name}</TextLink>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </Floor>
        </article>

        <Floor id="next">
          <div className={`${WRAP} grid gap-x-20 gap-y-14 lg:grid-cols-2 lg:items-end`}>
            <div>
              <h2 className={HEAD}>
                Want it done? <span className="block text-muted">{g.next.line}</span>
              </h2>
              <Button href={g.next.href} arrow className="mt-8 w-full sm:max-w-[300px]">
                {g.next.label}
              </Button>
            </div>
            <ul className="border-t border-ink/20">
              {guides
                .filter((o) => o !== g)
                .map((o) => (
                  <li key={o.slug} className="border-b border-ink/20">
                    <a href={`/guides/${o.slug}`} className="group flex items-center justify-between gap-6 py-5 text-[20px] leading-7">
                      {o.title}
                      <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1">
                        →
                      </span>
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </Floor>
      </main>
      <Footer />
    </>
  );
}
