import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { StartHere } from "@/components/start-here";
import { PageTop, WRAP } from "@/components/ui";
import { guides, minutes } from "@/content/guides";
import { graph, pageMeta } from "@/lib/meta";

const path = "/guides";
const title = "Guides for business owners";
const description = "Short, plain answers before you spend anything: SEO and AEO, what to ask before you pay for a website, and which job to hand to AI first.";
export const metadata: Metadata = pageMeta({ title, description, path });

export default function GuidesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }) }} />
      <SiteHeader />
      <main>
        <div className="pb-24 lg:pb-40">
          <PageTop eyebrow="Guides" title="Read before you buy" sub="From me or from anyone" />
          <ul className={`${WRAP} mt-14 lg:mt-24`}>
            {guides.map((g) => (
              <li key={g.slug} className="border-t border-ink/20 last:border-b">
                <a href={`/guides/${g.slug}`} className="group grid gap-x-16 gap-y-3 py-8 md:grid-cols-[1.5fr_1fr_auto] md:items-end lg:py-12">
                  <h2 className="text-balance text-[30px] leading-9 tracking-[-0.025em] lg:text-[44px] lg:leading-[49px]">{g.title}</h2>
                  <p className="text-[17px] leading-7 text-muted">
                    {g.short} {minutes(g)} minutes.
                  </p>
                  <span aria-hidden="true" className="text-[24px] transition-transform duration-150 group-hover:translate-x-1 max-md:hidden">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <StartHere />
      </main>
      <Footer />
    </>
  );
}
