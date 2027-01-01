import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { PageTop } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="pb-28 lg:pb-52">
        <PageTop eyebrow="Page not found" title="That page isn't here" sub="The link may be old or mistyped">
          <Button href="/">Go to the homepage</Button>
          <Button href="/services" variant="secondary">
            See services and prices
          </Button>
        </PageTop>
      </main>
      <Footer />
    </>
  );
}
