import { Button } from "@/components/button";
import { RetainerMonth } from "@/components/retainer-month";
import { Floor } from "@/components/floor";
import { Head, Tick, WRAP } from "@/components/ui";
import { limits, quoted, refunds, retainerIncludes, retainerRules, scopeNote } from "@/content/site";
import { startLink } from "@/lib/basket";
import { price } from "@/lib/currency";
import { left } from "@/lib/places";
import { checkoutOn } from "@/lib/stripe";

// Everything, for one monthly price, and where its edges are. With payment on, it's sold only while a place is known to be open.
export async function Retainer() {
  const full = checkoutOn() && !(await left("retainer").then((n) => n > 0, () => false));
  return (
    <Floor id="retainer" tone="paper">
      <div className={WRAP}>
        <Head title="Or have all three" sub={`From ${price(quoted.retainer)} a month`} />
        <RetainerMonth />
        <div className="mt-14 grid gap-x-20 gap-y-12 lg:mt-24 lg:grid-cols-[1fr_1.6fr]">
          <div data-main className="lg:sticky lg:top-28 lg:self-start">
            <h3 className="text-[17px] leading-6 text-muted">Monthly retainer</h3>
            <p className="mt-2 text-[44px] leading-[49px] tracking-[-0.03em] tabular-nums lg:text-[56px] lg:leading-[61px]">From {price(quoted.retainer)}</p>
            <p className="mt-2 text-[14px] leading-5 text-muted">{scopeNote}</p>
            <ul className="mt-6 grid gap-3 text-[16px] leading-6">
              {retainerIncludes.map((x) => (
                <li key={x} className="flex gap-3">
                  <Tick /> {x}
                </li>
              ))}
            </ul>
            <Button href={full ? "/ai#book" : startLink("retainer")} className="mt-8 w-full sm:max-w-[300px]">
              {full ? "Book a 15-minute call" : "Start my retainer"}
            </Button>
            <p className="mt-3 max-w-[40ch] text-[14px] leading-5 text-muted">
              {full ? "All places are taken right now. Book a call and I'll tell you when one opens." : `I take ${limits.retainer} retainer clients at a time.`} {refunds.retainer}
            </p>
          </div>
          <dl className="border-t border-ink/20">
            {retainerRules.map((r) => (
              <div key={r.q} className="grid gap-x-8 gap-y-1 border-b border-ink/20 py-5 sm:grid-cols-[0.6fr_1fr] lg:py-6">
                <dt className="text-[20px] leading-7 tracking-[-0.01em]">{r.q}</dt>
                <dd className="text-[16px] leading-6 text-body">{r.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Floor>
  );
}
