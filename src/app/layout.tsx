import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CalModal } from "@/components/cal-modal";
import { Stats } from "@/components/stats";
import { StartModal } from "@/components/start-modal";
import { contact, site } from "@/content/site";
import { checkoutOn } from "@/lib/stripe";
import "./globals.css";

// One grotesque for everything. Headings and text share the file; only the size changes.
const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
        {children}
        {/* The two dialogs every page can open: the Build my website flow and the booking calendar. */}
        <StartModal checkout={checkoutOn()} />
        <CalModal />
        {/* WhatsApp on every page but the homepage on desktop (smaller screens have it in the menu), after the floating voice-chat button on elevenlabs.io. */}
        <a
          href={`https://wa.me/${contact.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp fixed bottom-5 right-5 z-10 hidden items-center gap-3 rounded-full bg-card py-2 pl-2 pr-5 text-[15px] shadow-[0_0_0_0.5px_rgb(var(--ink)/0.15),0_12px_32px_rgba(30,20,10,0.14)] transition hover:-translate-y-0.5 lg:flex"
        >
          <span className="orb h-9 w-9 rounded-full" />
          Chat on WhatsApp
        </a>
        {/* Visit counts with no cookies, once switched on in Vercel and here (NEXT_PUBLIC_ANALYTICS=on). */}
        <Stats />
      </body>
    </html>
  );
}
