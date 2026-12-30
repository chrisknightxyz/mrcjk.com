import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/content/site";
import { StatsSwitch } from "@/components/stats";
import { WRAP } from "@/components/ui";
import { remindersOn } from "@/lib/leads";
import { statsOn } from "@/lib/track";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "What mrcjk.com collects when you order or book a call, why, how long it's kept, and how to have it deleted.",
  path: "/privacy",
});

const sections = (): [string, string[]][] => [
  ["Who I am", [`${site.name}, who runs ${site.url.replace("https://", "")}. Questions about your data go to ${site.email}.`]],
  [
    "What I collect",
    [
      "When you start an order: your email, what you picked, and the ad or link that brought you here. This is saved before you pay or send anything.",
      "When you send an order: your name and business name too. When you pay online: your name, email, phone number and business name, what you bought and whether it was paid.",
      "In your brief: your answers about your business and the website you want.",
      "These are kept in a database run by Upstash and emailed to me by Resend. Bookings are handled by Cal.com, and payments by Stripe. I never see your card details. The site is hosted by Vercel, and my email is with Google. If you message me on WhatsApp, WhatsApp handles it. Some of these companies store data outside the UK.",
      "To stop spam, the site counts requests from each connection for a short time, and confirmation emails to each address for a day, using scrambled codes instead of your IP or email address.",
    ],
  ],
  ["Why", ["To reply to you, take your order, build and look after your website, and invoice you. Under UK GDPR, that is taking steps before a contract, the contract itself, or my legitimate interest in answering you.", ...(remindersOn() ? ["If you start an order or owe me a brief, I may send one reminder. Every reminder has a link to stop them."] : [])]],
  ["How long I keep it", ["For as long as we work together, and order records and invoices for up to seven years, because UK tax law asks for about six. An order you started but didn't finish is deleted after 90 days, and one you sent without paying online after 12 months. Ask me and I'll delete it sooner, with any emails."]],
  ["Your rights", [`You can ask to see, correct or delete your data, or object to how I use it, by emailing ${site.email}. You can also complain to the Information Commissioner's Office (ico.org.uk).`]],
  ...(statsOn
    ? ([["Counting visits", ["I count page views, and how many people start or send an order, give an email, send a brief, open the calendar, or start or finish buying, with Vercel Web Analytics, a service from Vercel. It uses no cookies and doesn't identify you. You can say no here, and your browser remembers it."]]] as [string, string[]][])
    : []),
  ["Cookies", ["This site sets no tracking or advertising cookies. Your own browser remembers your light or dark choice. It keeps your order until you send it or close the tab, and your brief until you send it. The booking calendar comes from Cal.com and loads only when you open it or visit the AI page."]],
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className={`${WRAP} pb-24 pt-12 lg:pb-36 lg:pt-20`}>
          <div className="max-w-[720px]">
            <h1 className="text-[36px] leading-[42px] tracking-[-0.02em] sm:text-[48px] sm:leading-[56px]">Privacy</h1>
            <p className="mt-3 text-[15px] text-muted">Last updated 30 December 2026</p>
            {sections().map(([title, lines]) => (
              <section key={title} className="mt-11">
                <h2 className="text-[24px] leading-8">{title}</h2>
                {lines.map((l) => (
                  <p key={l} className="mt-3 text-[16px] leading-7 text-body">
                    {l}
                  </p>
                ))}
                {title === "Counting visits" && <StatsSwitch />}
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
