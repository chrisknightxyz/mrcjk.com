import type { Metadata } from "next";
import { Close } from "@/components/close";
import { Floor } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Brands } from "@/components/maker";
import { SiteHeader } from "@/components/site-header";
import { Head, PageTop, WRAP } from "@/components/ui";
import { Next, Sites } from "@/components/work";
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
        <div className="pb-16 lg:pb-24">
          <PageTop eyebrow="Work" title="Websites I've designed" sub="Open one and look around" />
        </div>
        <Sites />

        <Floor tone="paper">
          <div className={WRAP}>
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
          <div className="mt-10">
            <Next />
          </div>
          <Brands className="mt-20 lg:mt-28" />
          </div>
        </Floor>

        <Close />
      </main>
      <Footer />
    </>
  );
}
