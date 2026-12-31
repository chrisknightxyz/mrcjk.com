"use client";

import { useState } from "react";
import { bookingTools, paymentTools, type Tool } from "@/content/site";

const Icon = ({ tool, small }: { tool: Tool; small?: boolean }) => (
  <a href={tool.url} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center gap-3 text-center text-[14px] leading-5 text-ink">
    <span className={`flex items-center justify-center overflow-hidden bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_18px_30px_-16px_rgb(0_0_0/0.3)] transition duration-150 group-hover:-translate-y-1 ${small ? "h-14 w-14 rounded-2xl" : "h-20 w-20 rounded-[22px] lg:h-28 lg:w-28 lg:rounded-[30px]"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tool.logo} alt="" className="h-full w-full object-contain" loading="lazy" />
    </span>
    {tool.name}
  </a>
);

// The booking and ordering tools each kind of business already uses, then the ways to be paid.
export function Tools() {
  const [active, setActive] = useState(0);
  return (
    <div className="mt-10 text-center lg:mt-14">
      <div role="group" aria-label="Kinds of business" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:justify-center lg:px-0">
        {bookingTools.map((g, i) => (
          <button
            key={g.sector}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`h-11 shrink-0 whitespace-nowrap rounded-full px-5 text-[16px] transition ${i === active ? "bg-ink text-canvas" : "text-muted hover:text-ink"}`}
          >
            {g.sector}
          </button>
        ))}
      </div>
      {/* As tall as the longest list, so nothing below moves. */}
      <ul key={active} className={`mx-auto mt-12 flex min-h-[256px] ${bookingTools[active].tools.length === 4 ? "max-w-[240px]" : "max-w-[330px]"} flex-wrap content-center justify-center gap-x-6 gap-y-8 sm:max-w-none lg:mt-16 lg:min-h-[160px] lg:gap-x-12 sm:min-h-[130px]`}>
        {bookingTools[active].tools.map((t, i) => (
          <li key={t.name} className="rise w-[92px] lg:w-[120px]" style={{ animationDelay: `${i * 50}ms` }}>
            <Icon tool={t} />
          </li>
        ))}
      </ul>
      <h3 className="mt-16 text-[16px] leading-6 text-muted lg:mt-20">And every way to be paid</h3>
      <ul className="mx-auto mt-6 flex max-w-[330px] flex-wrap justify-center gap-x-4 gap-y-6 sm:max-w-none lg:gap-x-8">
        {paymentTools.map((t) => (
          <li key={t.name} className="w-[70px]">
            <Icon tool={t} small />
          </li>
        ))}
      </ul>
    </div>
  );
}
