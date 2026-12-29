import type { Metadata } from "next";
import { Catalogue } from "@/components/catalogue";
import { Title } from "@/components/shell";
import { build, care } from "@/content/site";
import { gbp } from "@/lib/basket";
import { pageMeta } from "@/lib/meta";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "Pricing",
  description: `The full menu: websites from ${gbp(build.once!)}, hosting ${gbp(care.monthly!)} a month, AI, SEO, ads and more. Every price shown, no VAT to add.`,
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <Title small="Pricing" intro="Tap what you want and the total adds up. Monthly services stop when you say so.">
        Every price, on one menu
      </Title>
      <div className="wrap pb-20 lg:pb-32">
        {/* Paying online shows once Stripe is fully set up (lib/stripe.ts); until then the menu ends in a request. */}
        <Catalogue checkout={checkoutOn()} />
      </div>
    </>
  );
}
