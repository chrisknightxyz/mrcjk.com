import type { Metadata } from "next";
import { Geist_Mono, Inter_Tight } from "next/font/google";
import { CalModal } from "@/components/cal-modal";
import { CurrencyProvider } from "@/components/currency";
import { Stats } from "@/components/stats";
import { StartModal } from "@/components/start-modal";
import { contact, site } from "@/content/site";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";
import "./globals.css";

// One grotesque for everything. Headings and text share the file; only the size changes.
const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JavaScript as available (so scroll reveals only hide what they can show again), sets the theme (dark unless the visitor picked light), and closes the phone menu when one of its links is tapped. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.add('js');document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('details[open] a');if(a)a.closest('details').removeAttribute('open')});try{var t=localStorage.getItem('theme');if(t!=='light')d.classList.add('dark')}catch(e){d.classList.add('dark')}",
          }}
        />
      </head>
      <body>
        <noscript>
          <p className="bg-stone px-5 py-3 text-center text-[15px]">
            The request form needs JavaScript, which is off in your browser. Email me at{" "}
            <a href={`mailto:${site.email}`} className="underline">
              {site.email}
            </a>{" "}
            or{" "}
            <a href={`https://wa.me/${contact.whatsapp}`} className="underline">
              message me on WhatsApp
            </a>
            .
          </p>
        </noscript>
        <CurrencyProvider currency={await shownCurrency()}>
        {children}
        {/* The two dialogs every page can open: the Build my website flow and the booking calendar. */}
        <StartModal checkout={checkoutOn()} />
        <CalModal />
        </CurrencyProvider>
        {/* WhatsApp in the page's right margin, where it can't cover anything. Narrower screens have it in the menu and footer. */}
        <a
          href={`https://wa.me/${contact.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="whatsapp fixed bottom-5 right-4 z-10 hidden h-11 w-11 items-center justify-center rounded-full bg-surface ring-1 ring-inset ring-ink/10 transition hover:bg-line min-[1420px]:flex"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/whatsapp.svg" alt="" className="h-5 w-5" />
        </a>
        {/* Visit counts with no cookies, once switched on in Vercel and here (NEXT_PUBLIC_ANALYTICS=on). */}
        <Stats />
      </body>
    </html>
  );
}
