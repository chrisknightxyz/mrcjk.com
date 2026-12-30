import { Button } from "@/components/button";
import { serviceArt } from "@/components/diner-scenes";
import { Marks } from "@/components/logos";
import { ShopPicture } from "@/components/shop-scenes";
import { next } from "@/components/service-menu";
import { Turns } from "@/components/turns";
import { Tick } from "@/components/ui";
import type { ServiceId } from "@/content/site";
import { find, priceLabel } from "@/lib/basket";

const cards: { id: ServiceId; who: string; art: React.ReactNode; ticks: string[] }[] = [
  { id: "website", who: "To get found", art: serviceArt.website, ticks: ["Up to 5 pages", "SEO and AEO included", "Half now, half when it's completed"] },
  { id: "automation", who: "To save time", art: serviceArt.automation, ticks: ["One job, start to finish", "Connected to your tools", "Fixed price after a call"] },
  { id: "retainer", who: "For ongoing work", art: <ShopPicture n={7} />, ticks: ["Any service on this site", "One request at a time", "Cancel anytime"] },
];

// The three main services side by side: a picture, the price, and what matters most.
export function ServiceCards() {
  return (
    <Turns what="the pictures" className="mt-8 lg:mt-14">
    <ul className="swipe lg:!gap-4 lg:grid-cols-3">
      {cards.map(({ id, who, art, ticks }) => {
        const s = find(id);
        return (
          <li key={id} data-main className="flex flex-col rounded-xl bg-stone p-3">
            {art}
            <div className="flex flex-1 flex-col p-3 pt-6 sm:p-4 sm:pt-7">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-[20px] leading-7">{s.title}</h3>
                <p className="text-[14px] leading-6 text-muted">{who}</p>
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-3">
                <Marks ids={s.logos} className="h-6 w-6" />
              </p>
              <p className="mt-5 text-[30px] leading-9 tracking-[-0.02em] tabular-nums">{priceLabel(s)}</p>
              <ul className="mt-6 grid gap-2.5 border-t border-ink/10 pt-6 text-[16px] leading-6">
                {ticks.map((t) => (
                  <li key={t} className="flex gap-3">
                    <Tick /> {t}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-7">
                <Button href={next(s).href} variant={id === "website" ? "primary" : "secondary"} className="w-full">
                  {next(s).label}
                </Button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
    </Turns>
  );
}
