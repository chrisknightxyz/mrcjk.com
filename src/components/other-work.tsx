import { next } from "@/components/service-menu";
import { find, priceLabel } from "@/lib/basket";
import type { ServiceId } from "@/content/site";

// What else is sold, as four large lines. The whole line is the link.
const lines: { id: ServiceId; say: string }[] = [
  { id: "automation", say: "AI for the busywork" },
  { id: "retainer", say: "Everything, monthly" },
  { id: "seo", say: "Search for a site you have" },
  { id: "profile", say: "A Google profile" },
];

export function OtherWork() {
  return (
    <ul className="group/list mt-12 border-t border-ink/15 lg:mt-20">
      {lines.map(({ id, say }) => {
        const s = find(id);
        const to = next(s).href;
        return (
          <li key={id} className="border-b border-ink/15">
            <a
              href={id === "automation" ? "/ai" : to}
              className="group grid gap-x-10 gap-y-1 py-7 transition duration-150 md:grid-cols-[1fr_auto_32px] md:items-baseline lg:py-10 [@media(hover:hover)]:group-hover/list:opacity-50 [@media(hover:hover)]:hover:!opacity-100"
            >
              <h3 className="text-[30px] leading-9 tracking-[-0.02em] transition-transform duration-150 group-hover:translate-x-2 lg:text-[44px] lg:leading-[52px]">{say}</h3>
              <p className="text-[17px] leading-7 text-muted tabular-nums lg:text-[20px]">{priceLabel(s)}</p>
              <span aria-hidden="true" className="text-[20px] max-md:hidden">
                →
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
