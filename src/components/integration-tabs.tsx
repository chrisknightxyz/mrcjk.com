"use client";

import { useState } from "react";
import { bookingTools, paymentTools, type Tool } from "@/content/site";

function ToolTile({ tool }: { tool: Tool }) {
  return (
    <a
      href={tool.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full items-center gap-4 rounded-xl bg-stone p-4 transition duration-150 hover:bg-card sm:p-5"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-[0.5px] ring-black/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tool.logo}
          alt=""
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </span>
      <span className="min-w-0 flex-1 text-[16px] leading-6">{tool.name}</span>
      <span
        aria-hidden="true"
        className="text-muted opacity-0 transition max-sm:hidden group-hover:opacity-100"
      >
        ↗
      </span>
    </a>
  );
}

// The booking and ordering tools each kind of business already uses, then the payment providers.
export function IntegrationTabs() {
  const [active, setActive] = useState(0);
  const group = bookingTools[active];

  return (
    <div className="mt-12">
      <div>
        <div
          role="tablist"
          aria-label="Kinds of business"
          className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-stone p-1 max-md:[mask-image:linear-gradient(90deg,#000_85%,transparent)]"
        >
          {bookingTools.map((g, i) => (
            <button
              key={g.sector}
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-[16px] transition ${
                i === active
                  ? "bg-card text-ink shadow-[0_0_0_0.5px_rgb(var(--ink)/0.15),0_1px_2px_rgb(var(--ink)/0.06)]"
                  : "text-muted hover:text-ink"
              }`}
            >
              {g.sector}
            </button>
          ))}
        </div>
      </div>
      <ul
        key={active}
        className={`rise grid grid-cols-1 min-[420px]:grid-cols-2 gap-1 pt-6 ${group.tools.length % 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
      >
        {group.tools.map((tool) => (
          <li key={tool.name}>
            <ToolTile tool={tool} />
          </li>
        ))}
      </ul>

      <div className="pt-10">
        <h3 className="text-[17px]">Payments</h3>
        <p className="mt-1 text-[16px] text-muted">
          On your site, in person and by link.
        </p>
        <ul className="mt-6 grid grid-cols-1 min-[420px]:grid-cols-2 gap-1 lg:grid-cols-4">
          {paymentTools.map((tool) => (
            <li key={tool.name}>
              <ToolTile tool={tool} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
