"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { build, care, caseStudies, tabs } from "@/content/site";
import { findService, gbp } from "@/lib/basket";

const plan = findService("AI plan")!;
const FILL = "h-full w-full object-cover";

// The room as you find it: someone in, and the light on.
const inside = (
  <div className="light h-full">
    <Image src="/chris-knight.jpg" alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className={`${FILL} guest object-[50%_100%] mix-blend-multiply`} />
  </div>
);

// What you glimpse behind each tab.
const behind: Record<string, React.ReactNode> = {
  "/work": <Image src={caseStudies[0].image} alt="" fill sizes="(min-width: 1024px) 60vw, 1px" className={`${FILL} object-[78%_50%]`} />,
  "/services": <Image src="/chris-knight-working.jpg" alt="" fill sizes="(min-width: 1024px) 60vw, 1px" className={`${FILL} object-[60%_50%]`} />,
  "/start": inside,
  "/pricing": (
    <div className="lit flex h-full flex-col justify-end gap-8 p-12">
      {[
        ["A website", `from ${gbp(build.once!)}`],
        ["Hosting and care", `${gbp(care.monthly!)} a month`],
        ["An AI plan", gbp(plan.once!)],
      ].map(([what, price]) => (
        <p key={what} className="t-lg">
          <span className="block text-muted">{what}</span>
          {price}
        </p>
      ))}
    </div>
  ),
};

// The homepage's four tabs, and the gap of light beside them. Pointing at a tab opens the gap a little.
export function Doors() {
  const [at, setAt] = useState<string | null>(null);
  const shown = at ?? "/start";
  return (
    <>
      <div aria-hidden="true" className={`spill pointer-events-none fixed bottom-0 right-[12vw] z-0 h-[70vh] w-[46vw] transition-opacity duration-700 ${at ? "opacity-0" : ""}`} />
      <div aria-hidden="true" data-open={at ? "" : undefined} className="gap pointer-events-none fixed inset-0 z-0">
        {tabs.map((t) => (
          <div key={t.href} className={`absolute inset-y-0 right-0 w-full transition-opacity duration-500 lg:w-[48vw] ${shown === t.href ? "opacity-100" : "opacity-0"}`}>
            {behind[t.href]}
          </div>
        ))}
      </div>
      <nav aria-label="Main" className="relative z-10 w-[80vw] lg:w-[44vw]" onMouseLeave={() => setAt(null)}>
        <ul>
          {tabs.map((t) => (
            <li key={t.href} className="rule last:border-b">
              <Link
                href={t.href}
                onMouseEnter={() => setAt(t.href)}
                onFocus={() => setAt(t.href)}
                onBlur={() => setAt(null)}
                className={`flex min-h-14 items-baseline justify-between gap-6 py-[clamp(0.5rem,1.6vh,1rem)] transition-colors duration-300 ${at && at !== t.href ? "text-muted" : "text-ink"}`}
              >
                <span className="t-lg lg:text-[min(3.4vw,5.4vh)]">{t.label}</span>
                <span className="text-right text-[16px] text-muted max-sm:hidden">{t.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
