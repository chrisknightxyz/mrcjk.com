import { Button } from "@/components/button";
import { services, type Service, type ServiceId } from "@/content/site";
import { priceLabel, startLink } from "@/lib/basket";

// Where each service is ordered: most on /start, an automation by a call, the retainer from the pricing page.
export const next = (s: Service) => (s.call ? { href: "/ai#book", label: "Book a call" } : s.id === "retainer" ? { href: "/pricing#retainer", label: "See how it works" } : { href: startLink(s.id), label: s.id === "website" ? "Build my website" : "Order this" });
const note = (s: Service) => (s.half ? "Half to start, half when it's completed" : s.call ? "Fixed price after a 15-minute call" : s.monthly ? "Cancel anytime" : "One time");

// Services as a menu: what it is, what it costs, and one button.
export function ServiceMenu({ ids, className = "mt-12 lg:mt-16" }: { ids: ServiceId[]; className?: string }) {
  return (
    <ul className={`border-t border-ink/10 ${className}`}>
      {services
        .filter((s) => ids.includes(s.id))
        .map((s) => (
          <li key={s.id} className="grid items-center gap-x-8 gap-y-4 border-b border-ink/10 py-7 lg:grid-cols-[1.5fr_1fr_180px] lg:py-8">
            <div>
              <h3 className="text-[24px] leading-8 tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-1 text-[16px] leading-6 text-muted">{s.line}</p>
            </div>
            <p className="text-[24px] leading-8 tracking-[-0.01em] tabular-nums">
              {priceLabel(s)}
              <span className="block text-[16px] leading-6 tracking-normal text-muted">{note(s)}</span>
            </p>
            <Button href={next(s).href} variant={s.id === "website" ? "primary" : "secondary"} className="max-lg:max-w-[300px]">
              {next(s).label}
            </Button>
          </li>
        ))}
    </ul>
  );
}
