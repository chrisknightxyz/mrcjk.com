import { Button } from "@/components/button";
import { RetainerMonth } from "@/components/retainer-month";
import { Floor } from "@/components/floor";
import { Head, Tick, WRAP } from "@/components/ui";
import { limits, quoted, refunds, retainerIncludes } from "@/content/site";
import { startLink } from "@/lib/basket";
import { price } from "@/lib/currency";
import { left } from "@/lib/places";
import { checkoutOn } from "@/lib/stripe";

// Everything, for one monthly price: a section of the pricing page. With payment on, it's sold only while a place is known to be open.
export async function Retainer() {
  const full = checkoutOn() && !(await left("retainer").then((n) => n > 0, () => false));
  return (
    <Floor id="retainer" tone="set" color="#2a0b1d">
      <div className={WRAP}>
      <Head title="Or have everything I do" sub={`${price(quoted.retainer)} a month`} />
      <RetainerMonth />
      <div data-main className="dark glint relative mt-4 grid gap-8 rounded-xl bg-stone p-6 text-ink sm:p-8 lg:mt-10 lg:grid-cols-[auto_1fr_240px] lg:items-center lg:gap-12 lg:p-10">
        <div>
          <h3 className="text-[17px] leading-6">Monthly retainer</h3>
          <p className="mt-3 text-[36px] leading-[45px] tracking-[-0.02em] tabular-nums">{price(quoted.retainer)}</p>
          <p className="text-[16px] text-muted">A month, in US dollars</p>
        </div>
        <ul className="grid gap-x-8 gap-y-3 text-[16px] leading-6 xl:grid-cols-2">
          {retainerIncludes.map((x) => (
            <li key={x} className="flex gap-3">
              <Tick /> {x}
            </li>
          ))}
        </ul>
        <div>
          <Button href={full ? "#book" : startLink("retainer")} variant="secondary" className="w-full">
            {full ? "Book a 15-minute call" : "Start my retainer"}
          </Button>
          <p className="mt-3 text-[14px] leading-5 text-muted">{full ? "All places are taken right now. Book a call and I'll tell you when one opens." : `I take ${limits.retainer} retainer clients at a time.`}</p>
        </div>
        <p className="border-t border-ink/10 pt-5 text-[14px] leading-5 text-muted lg:col-span-3">{refunds.retainer} Ad spend and paid tools are on your card, with no markup.</p>
      </div>
      </div>
    </Floor>
  );
}
