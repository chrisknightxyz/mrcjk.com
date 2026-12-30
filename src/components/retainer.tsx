import { Button } from "@/components/button";
import { RequestToDone } from "@/components/service-scenes";
import { GAP, Head, Tick, WRAP } from "@/components/ui";
import { limits, quoted, refunds, retainerIncludes, retainerWork } from "@/content/site";
import { startLink } from "@/lib/basket";
import { price } from "@/lib/currency";
import { left } from "@/lib/places";
import { checkoutOn } from "@/lib/stripe";

// Everything, for one monthly price: a section of the pricing page. With payment on, it's sold only while a place is known to be open.
export async function Retainer() {
  const full = checkoutOn() && !(await left("retainer").then((n) => n > 0, () => false));
  return (
    <section id="retainer" className={`${WRAP} ${GAP}`}>
      <Head title="Or have everything I do" sub={`${price(quoted.retainer)} a month`} />
      <div data-main className="mt-12 lg:mt-16">
        <RequestToDone />
      </div>
      <div className="mt-1 grid gap-10 lg:grid-cols-[1fr_440px] lg:gap-16">
        <div className="max-lg:order-last lg:pt-8">
          <h3 className="text-[24px] leading-8">Ask for anything</h3>
          <p className="mt-2 text-[16px] leading-6 text-muted">Send requests by email. I do them in order. All of it is yours, even if you cancel.</p>
          <ul className="mt-8 grid grid-cols-2 border-l border-t border-ink/10 lg:grid-cols-3">
            {retainerWork.map((w) => (
              <li key={w} className="border-b border-r border-ink/10 p-4 text-[16px] leading-6 last:max-lg:col-span-2 lg:p-6">
                {w}
              </li>
            ))}
          </ul>
        </div>
        <div className="dark glint relative self-start rounded-xl bg-stone p-6 text-ink sm:p-8">
          <h3 className="text-[24px] leading-8">Monthly retainer</h3>
          <p className="mt-6 text-[36px] leading-[45px] tracking-[-0.02em] tabular-nums">{price(quoted.retainer)}</p>
          <p className="text-[16px] text-muted">A month, in US dollars</p>
          <ul className="mt-8 space-y-3 text-[16px] leading-6">
            {retainerIncludes.map((x) => (
              <li key={x} className="flex gap-3">
                <Tick /> {x}
              </li>
            ))}
          </ul>
          <Button href={full ? "#book" : startLink("retainer")} variant="secondary" className="mt-8 w-full">
            {full ? "Book a 15-minute call" : "Start my retainer"}
          </Button>
          <p className="mt-3 text-[14px] leading-5 text-muted">
            {full ? "All places are taken right now. Book a call and I'll tell you when one opens." : `I take ${limits.retainer} retainer clients at a time.`} {refunds.retainer} Ad spend and paid tools are on your card, with no markup.
          </p>
        </div>
      </div>
    </section>
  );
}
