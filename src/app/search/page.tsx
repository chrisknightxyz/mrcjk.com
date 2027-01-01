import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Close } from "@/components/close";
import { Compare } from "@/components/compare";
import { ProfileArt, SeoArt } from "@/components/diner-scenes";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Found } from "@/components/found";
import { SiteHeader } from "@/components/site-header";
import { Faq, Head, PageTop, TextLink, Tick, WRAP } from "@/components/ui";
import { contact, faqsOn, pillarNames, profileIncludes, quoted, refunds, scopeNote, seoIncludes, services } from "@/content/site";
import { startLink } from "@/lib/basket";
import { price } from "@/lib/currency";
import { faqJsonLd, graph, pageMeta, serviceJsonLd } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";

const path = "/search";
const title = "SEO, AEO and Google Business Profile";
const description = `Get found on Google, Google Maps and AI assistants. Up to 10 pages put right, from ${price(quoted.seoSetup)}, or your Google Business Profile, from ${price(quoted.profile)}. Both come with a new website.`;
export const metadata: Metadata = pageMeta({ title, description, path });

const sold = [
  { id: "seo" as const, name: "SEO and AEO", cost: quoted.seoSetup, line: "For a website you're keeping.", gets: seoIncludes, art: <SeoArt /> },
  { id: "profile" as const, name: "Google Business Profile", cost: quoted.profile, line: "For a business people visit, or one that goes to them.", gets: profileIncludes, art: <ProfileArt /> },
];

// Discover: how a question becomes a customer, what SEO and AEO each do, what's sold, and what nobody can promise.
export default async function SearchPage() {
  const questions = faqsOn("search", await shownCurrency());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }, serviceJsonLd(services.filter((s) => s.category === pillarNames.discover), path), faqJsonLd(questions)) }} />
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className="pb-24 lg:pb-36">
          <PageTop eyebrow={`${pillarNames.discover}: SEO, AEO and Google Business Profile`} title="Be there when they ask" sub="On Google, on Maps and in AI answers">
            <Button href="#prices" arrow>
              See what I do
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a 15-minute call
            </Button>
          </PageTop>
          <div className={`${WRAP} mt-12 lg:mt-20`}>
            <Grow className="fit">
              <Found />
            </Grow>
          </div>
        </div>

        <Floor id="difference" tone="paper">
          <div className={WRAP}>
            <Head title="Two ways to be found" sub="Mostly the same work" />
            <div className="mt-10 lg:mt-16">
              <Compare
                a="SEO"
                b="AEO"
                rows={[
                  ["Stands for", "Search engine optimization", "Answer engine optimization"],
                  ["Where you show up", "In a list of results on Google", "In an answer from ChatGPT, Gemini or Google's AI"],
                  ["What it needs", "Pages that answer what people search for", "Clear facts an assistant can check and quote"],
                  ["What helps both", "A fast site, plain words, one page to a question", "The same name, prices and hours everywhere"],
                  ["How you can tell", "Search Console shows searches and clicks", "Ask the assistants, and watch who visits from them"],
                ]}
              />
              <p className="mt-6">
                <TextLink href="/guides/seo-vs-aeo">Read the longer answer</TextLink>
              </p>
            </div>
          </div>
        </Floor>

        <Floor id="prices">
          <div className={WRAP}>
            <Head title="Keeping your website?" sub="Pick what it's missing" />
            <div className="mt-12 grid gap-x-16 gap-y-20 md:grid-cols-2 lg:mt-20 lg:gap-x-24">
              {sold.map((s) => (
                <section key={s.id} aria-labelledby={`${s.id}-name`} className="flex flex-col">
                  <Grow>{s.art}</Grow>
                  <p className="mt-2 text-[13px] leading-5 text-muted">Example</p>
                  <h3 id={`${s.id}-name`} className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 text-[24px] leading-8 tracking-[-0.02em] lg:text-[30px] lg:leading-9">
                    {s.name} <span className="tabular-nums">From {price(s.cost)}</span>
                  </h3>
                  <p className="mt-2 text-[17px] leading-7 text-muted">{s.line}</p>
                  <ul className="mb-8 mt-6 border-t border-ink/15">
                    {s.gets.map((x) => (
                      <li key={x} className="flex gap-3 border-b border-ink/15 py-3.5 text-[17px] leading-6">
                        <Tick /> {x}
                      </li>
                    ))}
                  </ul>
                  <Button href={startLink(s.id)} variant={s.id === "seo" ? "primary" : "secondary"} className="mt-auto w-full md:w-fit">
                    {s.id === "seo" ? "Order SEO and AEO" : "Order my profile"}
                  </Button>
                </section>
              ))}
            </div>
            <p className="mt-14 max-w-[60ch] border-t border-ink/15 pt-6 text-[17px] leading-7 lg:mt-24">
              Buying a new website from me? <span className="text-muted">It comes with both, so don&apos;t buy them again. {refunds.other} {scopeNote}</span>
            </p>
          </div>
        </Floor>

        <Floor id="honest" tone="paper">
          <div className={`${WRAP} grid gap-x-20 gap-y-10 lg:grid-cols-2`}>
            <Head title="What nobody can promise" sub="Me included" />
            <div className="text-[20px] leading-8 tracking-[-0.01em] lg:text-[24px] lg:leading-9">
              <p>Nobody can guarantee first place on Google, and nobody can make ChatGPT recommend you.</p>
              <p className="mt-6 text-muted">I can make your business easy to find, simple to understand and safe to quote. That&apos;s the part you control.</p>
              <p className="mt-6">
                <TextLink href="https://developers.google.com/search/docs/fundamentals/do-i-need-seo">What Google says about hiring for SEO</TextLink>
              </p>
            </div>
          </div>
        </Floor>

        <Faq items={questions} tone="night" />
        <Close title="Send me your website" sub="I'll tell you what I'd fix first">
          <div className="grid gap-3 sm:max-w-[300px]">
            <Button href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent("Hi Chris, what would you fix first on my website? It's ")}`} className="w-full">
              Send it on WhatsApp
            </Button>
            <Button href={contact.calUrl} variant="secondary" className="w-full">
              Book a 15-minute call
            </Button>
          </div>
        </Close>
      </main>
      <Footer />
    </>
  );
}
