import { Floor } from "@/components/floor";
import { HUGE, WRAP } from "@/components/ui";
import { contact, quoted } from "@/content/site";
import { price } from "@/lib/currency";

// The last word on the homepage: what someone would say out loud, and where that goes.
const ways = [
  { say: "I need a website", go: `From ${price(quoted.website)}`, href: "/start?pick=website" },
  { say: "Nobody can find mine", go: `From ${price(quoted.seoSetup)}`, href: "/start?pick=seo" },
  { say: "Take a job off my hands", go: `From ${price(quoted.automation)}`, href: "/ai#book" },
  { say: "I'm not sure yet", go: "15 minutes on a call", href: contact.calUrl },
];

export function StartHere() {
  return (
    <Floor tone="paper" id="start">
      <div className={`${WRAP} grid gap-x-20 gap-y-12 lg:grid-cols-2 lg:items-end`}>
        <h2 className={HUGE}>What needs doing first?</h2>
        <ul data-main className="border-t border-ink/20">
          {ways.map((w) => (
            <li key={w.say} className="border-b border-ink/20">
              <a href={w.href} {...(w.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="group flex min-h-[76px] items-center justify-between gap-6 py-4">
                <span className="text-[20px] leading-7 tracking-[-0.015em] transition-transform duration-150 group-hover:translate-x-2 lg:text-[30px] lg:leading-9">
                  {w.say}
                  <span className="block text-[16px] leading-6 tracking-normal text-muted tabular-nums">{w.go}</span>
                </span>
                <span aria-hidden="true" className="text-[20px]">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Floor>
  );
}
