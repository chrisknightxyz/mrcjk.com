import type { Metadata } from "next";
import { Floor } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Brands } from "@/components/maker";
import { SiteHeader } from "@/components/site-header";
import { StartHere } from "@/components/start-here";
import { Head, PageTop, WRAP } from "@/components/ui";
import { Sites } from "@/components/work";
import { comingSoon, portfolio } from "@/content/site";
import { graph, pageMeta } from "@/lib/meta";

const path = "/work";
const title = "Work: live websites and products";
const description = "Five live websites and products, what each one had to do and what I made for it. Then earlier work, with the page that reports it.";
export const metadata: Metadata = pageMeta({ title, description, path });

// The proof: live websites and products, each with its story, then earlier work and press.
export default function WorkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }) }} />
      <SiteHeader />
      <main>
        <div className="pb-16 lg:pb-24">
          <PageTop eyebrow="Work" title="Go and use them" sub="Every one is live today" />
        </div>
        <Sites />

        <Floor id="earlier">
          <div className={WRAP}>
            <Head title="Earlier work" sub="Startups, apps and global brands" />
            <ul className="mt-12 border-t border-ink/20 lg:mt-16">
              {portfolio.map((w) => (
                <li key={w.url} className="border-b border-ink/20">
                  <a href={w.url} target="_blank" rel="noopener noreferrer" className="group grid gap-x-8 gap-y-1 py-6 md:grid-cols-[1.2fr_1.2fr_1fr_auto] md:items-center">
                    <span className="text-[20px] leading-7 lg:text-[24px]">{w.name}</span>
                    <span className="text-[16px] text-muted">{w.title}</span>
                    <span className="text-[16px] text-muted">
                      {w.kind}, {w.source}
                    </span>
                    <span aria-hidden="true" className="transition group-hover:translate-x-0.5 max-md:hidden">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[16px] leading-6 text-muted">
              Coming soon: <span className="text-ink">{comingSoon.join(", ")}</span>
            </p>
            <Brands className="mt-16 lg:mt-24" />
          </div>
        </Floor>

        <StartHere />
      </main>
      <Footer />
    </>
  );
}
