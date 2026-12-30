import type { Metadata } from "next";
import { Close } from "@/components/close";
import { About } from "@/components/about";
import { Clients } from "@/components/clients";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { SectorTabs } from "@/components/sector-tabs";
import { SiteHeader } from "@/components/site-header";
import { Head, PageTop, WRAP } from "@/components/ui";
import { WorkGrid } from "@/components/work";
import { portfolio } from "@/content/site";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Work: websites designed by Chris Knight",
  description: "Live websites for ecommerce, startups and professional services, past work for Nike, Google, Snapchat and Manchester City, and press.",
  path: "/work",
});

// The proof: the websites, the brands, earlier work and press, and who you'll work with.
export default function WorkPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Floor flush className="pb-24 lg:pb-40">
        <PageTop eyebrow="Work" title="Websites I've designed" sub="Open one and look around" />
        <section className={`${WRAP} pt-10 lg:pt-14`}>
          <WorkGrid />
        </section>
        </Floor>

        <Floor tone="paper">
          <Clients className="!border-0 !py-0" />
          <div className={`${WRAP} mt-20 lg:mt-28`}>
          <Head title="Earlier work" sub="Startups, apps and global brands" />
          <ul className="mt-12 border-t border-ink/10">
            {portfolio.map((w) => (
              <li key={w.url} className="border-b border-ink/10">
                <a href={w.url} target="_blank" rel="noopener noreferrer" className="group grid gap-x-8 gap-y-1 py-6 md:grid-cols-[1.2fr_1.2fr_1fr_auto] md:items-center">
                  <span className="text-[20px] leading-7">{w.name}</span>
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
          </div>
        </Floor>

        <Floor id="examples">
          <div className={WRAP}>
          <Head title="Yours could be next" sub="Examples by kind of business" />
          <Grow className="mt-10 lg:mt-14">
            <SectorTabs />
          </Grow>
          </div>
        </Floor>

        <Floor tone="paper">
          <About />
        </Floor>
        <Close />
      </main>
      <Footer />
    </>
  );
}
