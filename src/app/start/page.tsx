import type { Metadata } from "next";
import { Funnel } from "@/components/funnel";
import { SiteHeader } from "@/components/site-header";
import { pageMeta } from "@/lib/meta";
import { remindersOn } from "@/lib/leads";
import { left } from "@/lib/places";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = { ...pageMeta({ title: "Start your order", description: "Order your website in two minutes. Half now, half when it's completed.", path: "/start" }), robots: { index: false, follow: true } };

export default async function StartPage() {
  const checkout = checkoutOn();
  // With payment on, the rush is offered only while its place is known to be free. Before that, Chris agrees each one.
  const rushFree = !checkout || (await left("rush").then((n) => n > 0, () => false));
  return (
    <>
      <SiteHeader quiet />
      <main className="pb-28 lg:pb-44">
        <Funnel checkout={checkout} rushFree={rushFree} reminders={remindersOn()} />
      </main>
    </>
  );
}
