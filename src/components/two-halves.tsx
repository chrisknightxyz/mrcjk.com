"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

// The two payments as one ticket that tears in two: the first half buys the draft, still in clay, the second the finished website.
// It waits until most of it is on screen, so the tear is seen.
export function TwoHalves({ half }: { half: string }) {
  const ticket = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ticket.current!;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (io.disconnect(), el.setAttribute("data-torn", "")), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const parts = [
    { src: "/shots/ticket-clay.webp", when: "To start, up to 5 pages", line: "Your homepage draft in 24 hours" },
    { src: "/shots/ticket.webp", when: "When it's completed", line: "Your website goes live" },
  ];
  return (
    <div ref={ticket} className="ticket grid lg:grid-cols-2">
      {parts.map(({ src, when, line }) => (
        <div key={when} className="relative h-[210px] overflow-clip rounded-xl bg-[#c79be0] text-[#26062e] lg:h-[380px]">
          <Image src={src} alt="" fill sizes="(min-width: 1024px) 640px, 92vw" className="object-cover object-bottom" />
          <div className="absolute inset-0 flex flex-col p-6 lg:p-10">
            <p className="text-[36px] leading-[40px] tracking-[-0.02em] lg:text-[48px] lg:leading-[52px]">From {half}</p>
            <p className="mt-1 text-[17px] leading-6 lg:text-[20px] lg:leading-7">{when}</p>
            <p className="mt-auto max-w-[172px] text-[16px] leading-[22px] lg:max-w-[220px] lg:text-[20px] lg:leading-7">{line}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
