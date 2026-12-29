import type { Metadata } from "next";
import Link from "next/link";
import { Drawer, Mark } from "@/components/drawer";
import { Title } from "@/components/shell";
import { contact, disciplines, faqs, services, steps, type Service } from "@/content/site";
import { priceLabel } from "@/lib/basket";
import { faqJsonLd, offersJsonLd, pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Services",
  description: "Websites, AI, local SEO, ads, branding, bookings and shops for UK local businesses, from one person, with every price shown.",
  path: "/services",
});

const inside = (categories: readonly string[]) => services.filter((s) => categories.includes(s.category));
// The cheapest way in, leaving out hosting, which needs a site to host.
const least = (list: Service[]) => {
  const start = (s: Service) => (s.once ?? 0) + (s.monthly ?? 0);
  const label = priceLabel(list.filter((s) => !s.call && s.title !== "Hosting and care").sort((x, y) => start(x) - start(y))[0]);
  return `from ${label.replace(/^From /, "")}`;
};

const jsonLd = { "@context": "https://schema.org", "@graph": [offersJsonLd("Services", services), faqJsonLd(faqs)] };

export default function ServicesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Title small="Services" intro="Most people start with a website. Some start with the phone that rings while their hands are full.">
        Six things, done by one person
      </Title>

      <div className="wrap">
        {disciplines.map((d, i) => {
          const list = inside(d.categories);
          return (
            <Drawer key={d.id} id={d.id} open={i === 0}>
              <summary className="grid cursor-pointer grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-5 lg:grid-cols-12 lg:gap-x-12 lg:py-7">
                <h2 className="t-lg lg:col-span-5">{d.name}</h2>
                <span className="text-body max-lg:order-3 max-lg:col-span-2 lg:col-span-4">{d.line}</span>
                <span className="flex items-baseline justify-end gap-6 lg:col-span-3 lg:justify-between">
                  <span className="text-muted max-sm:hidden">{least(list)}</span>
                  <Mark />
                </span>
              </summary>
              <div className="grid gap-x-12 gap-y-8 pb-12 pt-2 lg:grid-cols-12 lg:pb-16">
                <div className="lg:col-span-5">
                  <p className="t-md max-w-[40ch] text-body">{d.body}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {d.id === "ai" ? (
                      <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className="btn btn-main">
                        Book a call
                      </a>
                    ) : d.id === "websites" ? (
                      <Link href="/start" className="btn btn-main">
                        Build my website
                      </Link>
                    ) : null}
                    <Link href={`/pricing#${d.id}`} className={`btn ${d.id === "ai" || d.id === "websites" ? "btn-line" : "btn-main"}`}>
                      Choose from the menu
                    </Link>
                  </div>
                </div>
                <ul className="lg:col-span-7">
                  {list.map((s) => (
                    <li key={s.title} className="rule grid gap-x-8 gap-y-0.5 py-3 last:border-b sm:grid-cols-[1fr_auto]">
                      <span>
                        <span className="font-medium">{s.title}</span>
                        <span className="block text-body">{s.body}</span>
                      </span>
                      <span className="tabular-nums text-body sm:text-right">{priceLabel(s)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Drawer>
          );
        })}
      </div>

      <section className="wrap pt-28 lg:pt-44">
        <h2 className="t-lg max-w-[18ch]">See your homepage before you pay for it</h2>
        <ol className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rule pt-4">
              <span className="tabular-nums text-muted">{i + 1}</span>
              <h3 className="t-md mt-6 font-medium lg:mt-12">{s.title}</h3>
              <p className="mt-1 max-w-[30ch] text-body">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="faq" className="wrap grid gap-x-12 gap-y-8 pb-24 pt-28 lg:grid-cols-12 lg:pb-40 lg:pt-44">
        <h2 className="t-lg lg:col-span-5">Questions</h2>
        <div className="lg:col-span-7">
          {faqs.map((f) => (
            <details key={f.q} className="group rule last:border-b">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-4 text-[18px]">
                {f.q}
                <Mark />
              </summary>
              <p className="max-w-[62ch] pb-6 text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
