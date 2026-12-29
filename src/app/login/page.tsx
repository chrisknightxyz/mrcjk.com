import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { PageTop, WRAP } from "@/components/ui";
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
      <main className="pb-28 lg:pb-52">
        <PageTop eyebrow="Your account" title="Log in isn't open yet" sub="Email me and I'll sort it out">
          <Button href={`mailto:${site.email}`}>Email me</Button>
        </PageTop>
        <p className={`${WRAP} mt-10 text-[16px] leading-6 text-muted`}>I can send an invoice, change your card or cancel a monthly service. Write to {site.email}.</p>
      </main>
      <Footer />
    </>
  );
}
