import type { Metadata } from "next";
import { Band } from "@/components/band";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/content/site";
import { StatsSwitch } from "@/components/stats";
import { statsOn } from "@/lib/track";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "What mrcjk.com collects when you send a request or book a call, why, how long it's kept, and how to have it deleted.",
  path: "/privacy",
});

const sections: [string, string[]][] = [
  ["Who I am", [`${site.name}, who runs ${site.url.replace("https://", "")}. Questions about your data go to ${site.email}.`]],
  [
    "What I collect",
    [
      "When you send a request: your business name, name, email, your answers and the services you picked, and, if you add them, your city and country, phone number and website.",
      "Requests are kept in a database run by Upstash and emailed to me by Resend. Bookings are handled by Cal.com, and payments by Stripe. I never see your card details. The site is hosted by Vercel, and my email is with Google. If you message me on WhatsApp, WhatsApp handles it. Some of these companies store data outside the UK.",
      "When you buy online: your name, email, phone number and business name, what you bought and whether it was paid.",
      "To stop spam, the site counts requests from each connection for a short time, and confirmation emails to each address for a day, using scrambled codes instead of your IP or email address.",
    ],
  ],
  ["Why", ["To reply to you, quote, build and look after your website, and invoice you. Under UK GDPR, that is taking steps before a contract, the contract itself, or my legitimate interest in answering you."]],
  ["How long I keep it", ["For as long as we work together, and order records and invoices for up to seven years, because UK tax law asks for about six. The saved copy of a request deletes itself after 12 months. Ask me and I'll delete it sooner, with any emails."]],
  ["Your rights", [`You can ask to see, correct or delete your data, or object to how I use it, by emailing ${site.email}. You can also complain to the Information Commissioner's Office (ico.org.uk).`]],
  ...(statsOn
    ? ([["Counting visits", ["I count page views, and how many people open or send the request form, open the calendar, or start or finish buying, with Vercel Web Analytics, a service from Vercel. It uses no cookies and doesn't identify you. You can say no here, and your browser remembers it."]]] as [string, string[]][])
    : []),
  ["Cookies", ["This site sets no tracking or advertising cookies. Your own browser remembers your light or dark choice and your basket, and keeps what you type in the request form until you send it or close the tab. The booking calendar comes from Cal.com and opens only when you ask for it."]],
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Band className="px-5 pb-24 pt-16 sm:px-8 lg:pb-[120px] lg:pt-24">
          <div className="max-w-[720px]">
            <h1 className="font-display text-[36px] font-light leading-[42px] tracking-[-0.02em] sm:text-[48px] sm:leading-[52px]">Privacy</h1>
            <p className="mt-3 text-[15px] text-muted">Last updated 29 December 2026</p>
            {sections.map(([title, lines]) => (
              <section key={title} className="mt-14">
                <h2 className="font-display text-[24px] font-light leading-8">{title}</h2>
                {lines.map((l) => (
                  <p key={l} className="mt-3 text-[17px] leading-[30px] text-ink">
                    {l}
                  </p>
                ))}
                {title === "Counting visits" && <StatsSwitch />}
              </section>
            ))}
          </div>
        </Band>
      </main>
      <Footer />
    </>
  );
}
