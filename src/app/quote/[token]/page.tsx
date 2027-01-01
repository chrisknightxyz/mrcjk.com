import type { Metadata } from "next";
import { CopyLink } from "@/components/copy-link";
import { PageTop, WRAP } from "@/components/ui";
import { site } from "@/content/site";
import { currencyName } from "@/lib/currency";
import { money } from "@/lib/money";
import { cents, linksOn, partName, parts, seal, unseal } from "@/lib/pay-link";

export const metadata: Metadata = { title: "Payment links", robots: { index: false, follow: false } };

const FIELD = "mt-1.5 block h-11 w-full rounded-xl border border-ink/40 bg-card px-3.5 text-[16px] text-ink";
const WHEN = { first: "Send once the price is agreed", second: "Send when it's completed", full: "Send once the work is agreed", monthly: "Send when the service starts" };

// Chris's own page, opened from the email about a request: set the agreed price, get links to send.
export default async function QuotePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await params;
  const query = await searchParams;
  const asked = unseal("quote", token);
  if (!asked || !linksOn())
    return (
      <main className="pb-28 lg:pb-52">
        <PageTop eyebrow="Payment links" title="This link doesn't work" sub={asked ? "Online payment is switched off" : "Open it again from the email"} />
      </main>
    );
  const text = (k: string) => (typeof query[k] === "string" ? (query[k] as string).trim() : null);
  const sent = text("what") !== null;
  const what = (text("what") ?? asked.what).slice(0, 120);
  const once = cents(text("once") ?? String(asked.once / 100));
  const monthly = cents(text("monthly") ?? String(asked.monthly / 100));
  const upfront = cents(text("upfront") ?? String((asked.upfront ?? 0) / 100));
  const halves = sent ? text("split") === "halves" : asked.halves;
  // Stripe won't take less than 50 cents, and nothing here costs under a dollar.
  const tooSmall = [once, monthly, upfront].some((n) => n !== null && n > 0 && n < 200);
  const problem = !what ? "Say what it's for." : once === null || monthly === null || upfront === null || tooSmall ? "Use amounts from 2 to 50,000, like 1995." : !once && !monthly ? "Add a price." : "";
  const links = sent && !problem ? parts({ ...asked, what, once: once!, monthly: monthly!, halves, upfront: upfront! }) : [];
  return (
    <main className="break-words pb-28 lg:pb-52">
      <PageTop eyebrow="Payment links" title={asked.business} sub="Set the price you agreed" />
      <div className={`${WRAP} mt-10`}>
        <p className="max-w-md text-[16px] leading-6 text-muted">Then send each link when it&apos;s due. Only you should open this page.</p>
        <form className="mt-8 grid max-w-md gap-5">
          <label className="text-[16px] text-ink">
            What it&apos;s for
            <input name="what" defaultValue={what} maxLength={120} required className={FIELD} />
          </label>
          <label className="text-[16px] text-ink">
            One-off price in {currencyName[asked.currency]}
            <input name="once" inputMode="decimal" defaultValue={text("once") ?? asked.once / 100} className={FIELD} />
          </label>
          <fieldset>
            <legend className="text-[16px] text-ink">How they pay it</legend>
            {[
              ["halves", "Half upfront, half when completed"],
              ["full", "All at once"],
            ].map(([value, label]) => (
              <label key={value} className="flex min-h-11 items-center gap-3 text-[16px] text-ink">
                <input type="radio" name="split" value={value} defaultChecked={halves === (value === "halves")} className="h-5 w-5 accent-ink" />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="text-[16px] text-ink">
            24-hour rush, paid in full with the first half, or 0
            <input name="upfront" inputMode="decimal" defaultValue={text("upfront") ?? (asked.upfront ?? 0) / 100} className={FIELD} />
          </label>
          <label className="text-[16px] text-ink">
            Monthly price in {currencyName[asked.currency]}, or 0
            <input name="monthly" inputMode="decimal" defaultValue={text("monthly") ?? asked.monthly / 100} className={FIELD} />
          </label>
          {sent && problem && (
            <p role="alert" className="text-[14px] text-danger">
              {problem}
            </p>
          )}
          <button type="submit" className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-5 text-[16px] text-canvas transition hover:bg-ink/80">
            Make links
          </button>
        </form>
        {links.length > 0 && (
          <ul aria-label="Payment links" className="mt-12 max-w-md divide-y divide-ink/10 border-t border-ink/10">
            {links.map((l) => (
              <li key={l.part} className="flex flex-wrap items-center justify-between gap-3 py-5">
                <div>
                  <p className="text-[16px] text-ink">
                    {partName[l.part]}: {money(l.amount, l.currency)}
                    {l.part === "monthly" && " a month"}
                  </p>
                  <p className="text-[14px] text-muted">{WHEN[l.part]}</p>
                </div>
                <CopyLink url={`${process.env.VERCEL_ENV === "production" ? site.url : ""}/pay/${seal(l)}`} label={partName[l.part]} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
