import { Button } from "@/components/button";
import { serviceArt } from "@/components/diner-scenes";
import { Marks } from "@/components/logos";
import { Turns } from "@/components/turns";
import { services, type Service, type ServiceId } from "@/content/site";
import { priceLabel, startLink } from "@/lib/basket";

// Where each service is ordered: most on /start, an automation by a call, the retainer from the pricing page.
export const next = (s: Service) => (s.call ? { href: "/ai#book", label: "Book a call" } : s.id === "retainer" ? { href: "/pricing#retainer", label: "See how it works" } : { href: startLink(s.id), label: s.id === "website" ? "Build my website" : "Order this" });
const note = (s: Service) => (s.half ? "Half to start, half when it's completed" : s.call ? "Fixed price after a 15-minute call" : s.monthly ? "Cancel anytime" : "One time");

// Services as cards: a finished picture of what it does, the logos of where it works, the price and one button.
export function ServiceMenu({ ids }: { ids: ServiceId[] }) {
  return (
    <Turns what="the pictures" className="mt-6 lg:mt-10">
    <ul className={`grid gap-x-4 gap-y-14 md:grid-cols-2 ${ids.length === 3 ? "lg:grid-cols-3" : ""}`}>
      {services
        .filter((s) => ids.includes(s.id))
        .map((s) => (
          <li key={s.id} className={`flex flex-col ${ids.length === 3 ? "md:max-lg:last:col-span-2" : ""}`}>
            {serviceArt[s.id]}
            <h3 className="mt-6 text-[24px] leading-8 tracking-[-0.01em]">{s.title}</h3>
            <p className="mt-1 text-[16px] leading-6 text-muted">{s.line}</p>
            <p className="mb-6 mt-5 flex flex-wrap items-center gap-3">
              <Marks ids={s.logos} className="h-6 w-6" />
            </p>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-ink/10 pt-5">
              <p className="text-[24px] leading-8 tracking-[-0.01em] tabular-nums">
                {priceLabel(s)}
                <span className="block text-[14px] leading-5 tracking-normal text-muted">{note(s)}</span>
              </p>
              <Button href={next(s).href} variant="secondary" className="max-sm:w-full">
                {next(s).label}
              </Button>
            </div>
          </li>
        ))}
    </ul>
    </Turns>
  );
}
