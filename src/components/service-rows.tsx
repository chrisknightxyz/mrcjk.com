import { Button } from "@/components/button";
import { Marks } from "@/components/logos";
import { next } from "@/components/service-menu";
import { services, type ServiceId } from "@/content/site";
import { priceLabel } from "@/lib/basket";

// Services as short rows: the name, its logos, the price and one button. Their pictures are on /services.
export function ServiceRows({ ids }: { ids: ServiceId[] }) {
  return (
    <ul className="mt-10 border-t border-ink/10 lg:mt-14">
      {services
        .filter((s) => ids.includes(s.id))
        .map((s) => (
          <li key={s.id} className="grid items-center gap-x-10 gap-y-4 border-b border-ink/10 py-7 md:grid-cols-[1fr_auto_160px] lg:py-9">
            <div>
              <h3 className="text-[24px] leading-8 tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-1 text-[16px] leading-6 text-muted">{s.line}</p>
              <p className="mt-4 flex flex-wrap items-center gap-3">
                <Marks ids={s.logos} className="h-6 w-6" />
              </p>
            </div>
            <p className="text-[24px] leading-8 tracking-[-0.01em] tabular-nums">{priceLabel(s)}</p>
            <Button href={next(s).href} variant="secondary" className="w-full">
              {next(s).label}
            </Button>
          </li>
        ))}
    </ul>
  );
}
