import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import { CalModal } from "@/components/cal-modal";
import { Stats } from "@/components/stats";
import { contact, site } from "@/content/site";
import "./globals.css";

// Drawn in Stockholm. One family for everything.
const sans = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
};

export const viewport: Viewport = { themeColor: "#18242d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={sans.variable}>
      <body className="dusk">
        <noscript>
          <p className="bg-card px-5 py-3 text-center">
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
        {/* Any link to the booking page opens the calendar here. */}
        <CalModal />
        {/* Visit counts with no cookies, once switched on in Vercel and here (NEXT_PUBLIC_ANALYTICS=on). */}
        <Stats />
      </body>
    </html>
  );
}
