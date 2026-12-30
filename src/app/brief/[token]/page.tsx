import type { Metadata } from "next";
import { headers } from "next/headers";
import { BriefForm } from "@/components/brief-form";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { PageTop, WRAP } from "@/components/ui";
import { contact, site } from "@/content/site";
import { savedBrief } from "@/lib/briefs";
import { overLimit, visitor } from "@/lib/limit";
import { unseal } from "@/lib/pay-link";

export const metadata: Metadata = { title: "Your brief", robots: { index: false, follow: false } };

// The private page for a paid website's brief. The link comes from the thank-you page (see lib/pay-link.ts).
export default async function BriefPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const brief = unseal("brief", token);
  const open = brief && !(await overLimit(`brief-view:${visitor(await headers())}`, 60, 600));
  const sent = open && !!(await savedBrief(brief.id).catch(() => null));
  const call = (
    <Button href={contact.calUrl} variant="secondary">
      Book a call
    </Button>
  );
  return (
    <>
      <SiteHeader quiet />
      <main className="break-words pb-28 lg:pb-52">
        {!open ? (
          <PageTop eyebrow="Your brief" title="This link doesn't work" sub={`Email ${site.email} for a new one`}>
            {call}
          </PageTop>
        ) : sent ? (
          <PageTop eyebrow="Your brief" title="I've got your brief" sub="Nothing else to do">
            {call}
          </PageTop>
        ) : (
          <>
            <PageTop eyebrow={<span className="font-mono text-[13px]">Step 3 of 3</span>} title="Your brief" sub="About five minutes" />
            <p className={`${WRAP} mt-6 text-[16px] leading-6 text-muted`}>{brief.rush ? "Your 24 hours start when you send this." : "Your homepage draft comes within 24 hours of paying. The sooner this arrives, the better it will be."}</p>
            <div className={`${WRAP} mt-10`}>
              <BriefForm token={token} id={brief.id} rush={brief.rush} />
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
