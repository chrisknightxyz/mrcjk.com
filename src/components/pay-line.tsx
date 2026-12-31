import { Reveal } from "@/components/reveal";
import { quoted } from "@/content/site";
import { price } from "@/lib/currency";

// How a website is paid for, on one line that draws itself.
type Stop = { when: string; what: string; note: string };
export function PayLine() {
  const half = price(quoted.website / 2);
  const stops = [
    { when: "Today", what: `From ${half}`, note: "First half" },
    { when: "24 hours", what: "Homepage", note: "Your first draft" },
    { when: "Completed", what: `From ${half}`, note: "Second half" },
    { when: "After launch", what: `From ${price(quoted.care)}`, note: "A month, if you want hosting" },
  ];
  return <Line stops={stops} />;
}

export function Line({ stops }: { stops: Stop[] }) {
  return (
    <Reveal className="relative">
      <span aria-hidden="true" className="grow-x absolute left-0 top-[5px] h-px w-full bg-ink/25 max-md:hidden" />
      <ol className="grid gap-y-8 max-md:border-l max-md:border-ink/20 md:auto-cols-fr md:grid-flow-col">
        {stops.map((s, i) => (
          <li key={s.when} className="relative max-md:pl-6 md:pr-6">
            <span aria-hidden="true" className={`h-[11px] w-[11px] rounded-full border border-ink max-md:absolute max-md:-left-[6px] max-md:top-1 md:relative md:block ${i % 2 ? "bg-canvas" : "bg-ink"}`} />
            <p className="font-mono text-[13px] text-muted md:mt-6">{s.when}</p>
            <p className="mt-1 text-[24px] leading-8 tracking-[-0.01em]">{s.what}</p>
            <p className="text-[16px] text-muted">{s.note}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
