"use client";

import { Flow } from "@/components/flow";
import { businesses, type Business } from "@/content/businesses";
import { tidy, usePicked, useTypedName } from "@/lib/typed-name";

// What customers ask on the left, the business found in the middle, what it gets on the right. It opens on the business
// picked above and carries the name typed there.
export function Found() {
  const picked = usePicked();
  const first = Math.max(0, businesses.findIndex((b) => b.page === picked));
  const sets = businesses.map((b) => ({ name: b.flow, asks: b.asks, outs: b.outs, screen: <Answer b={b} /> }));
  return <div data-main><Flow key={first} first={first} sets={sets} label="what customers ask Google and AI assistants leads to your business, and on to calls, bookings and orders" /></div>;
}

function Answer({ b }: { b: Business }) {
  const name = tidy(useTypedName()) || b.name;
  const site = `${name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "").slice(0, 26) || "yourbusiness"}.com`;
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-8 text-pretty [overflow-wrap:anywhere]">
      <p className="w-fit self-end rounded-2xl rounded-br-md bg-white/15 px-4 py-2.5 text-[20px] leading-7">{b.ask}</p>
      <div className="rounded-2xl bg-white p-6 text-[#0a0a0a]">
        <p className="text-[17px] leading-6 text-[#4a4a4a]">{site}</p>
        <p className="mt-1.5 text-[24px] leading-[30px] tracking-[-0.01em]">
          {b.title} | {name}
        </p>
        <p className="mt-2 text-[17px] leading-6 text-[#4a4a4a]">{b.text}</p>
      </div>
      <p className="rounded-2xl rounded-bl-md bg-white/10 px-5 py-4 text-[20px] leading-7 text-white/80">
        <strong className="font-normal text-white">{name}</strong> {b.answer}
      </p>
    </div>
  );
}
