import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Band, PageHero } from "@/components/band";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/content/site";
import { loginUrl } from "@/lib/portal";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Sends customers to Stripe's login (lib/portal.ts). This page only shows when that isn't available.
export default async function LoginPage() {
  const url = await loginUrl();
  if (url) redirect(url);
  return (
    <>
      <SiteHeader />
      <main>
        <Band>
          <PageHero
            center
            eyebrow="Your account"
            title="Log in isn't open yet"
            intro={<>Need an invoice, or want to change your card or cancel a monthly service? Email {site.email} and I&apos;ll sort it out.</>}
            actions={<Button href={`mailto:${site.email}`}>Email me</Button>}
          />
        </Band>
      </main>
      <Footer />
    </>
  );
}
