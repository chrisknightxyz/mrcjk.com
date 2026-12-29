import type { Metadata } from "next";
import { Band, PageHero } from "@/components/band";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <Band>
          <PageHero
            center
            eyebrow="Page not found"
            title="That page isn't here"
            intro="The link may be old or mistyped. The homepage has the website offer, and every service and price is on the services page."
            actions={
              <>
                <Button href="/">Go to the homepage</Button>
                <Button href="/services" variant="secondary">
                  See services and prices
                </Button>
              </>
            }
          />
        </Band>
      </main>
      <Footer />
    </>
  );
}
