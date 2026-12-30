"use client";

import Image from "next/image";
import { useState } from "react";
import { Moving } from "@/components/moving";
import { categories } from "@/content/site";

// An example website for each kind of business: what a customer asks, the site that answers it, and what the business gets.
// The pages are in /examples; render.cjs turns them into the pictures in public/examples.
type Sector = { biz: string; line: string; ask: string; win: [string, string]; glow: string };
const sectors: Record<(typeof categories)[number], Sector> = {
  Ecommerce: { biz: "Your Flower Shop", line: "Products, checkout and delivery, so people buy on the first visit.", ask: "Who delivers flowers in Chicago today?", win: ["New order", "Peach vase, today by 5 PM"], glow: "#e3476c" },
  "AI startups": { biz: "Your AI Startup", line: "One clear promise and a demo, so people try it.", ask: "Which AI tool writes meeting notes?", win: ["New sign-up", "First call connected"], glow: "#ff5a1f" },
  SaaS: { biz: "Your Software Co.", line: "Features, pricing and proof, so teams book a demo.", ask: "What's the easiest payroll app for a small team?", win: ["Demo booked", "Tuesday, 10:00 AM"], glow: "#7fae3a" },
  Beauty: { biz: "Your Med Spa", line: "Treatments, prices and booking, so your calendar fills itself.", ask: "Where can I get a facial in Scottsdale?", win: ["New booking", "Signature facial, Friday 2 PM"], glow: "#a8553a" },
  "Health and wellness": { biz: "Your Wellness Clinic", line: "Treatments and appointments, so people book without calling.", ask: "Who does sports massage in Toronto?", win: ["New booking", "Sports massage, today 2:30 PM"], glow: "#4f8a6a" },
  "Dentists and medical": { biz: "Your Dental Office", line: "Services, insurance and booking, so new patients choose you.", ask: "Which dentist in Denver takes new patients?", win: ["New patient", "First visit, Monday 9:15 AM"], glow: "#3f8fd6" },
  "Real estate": { biz: "Your Realty", line: "Listings and home values, so sellers call you first.", ask: "Who sells homes in Orlando?", win: ["New seller", "Wants a home valued"], glow: "#b4552d" },
  Consulting: { biz: "Your Consulting Firm", line: "What you solve and a call to book, so the right clients reach you.", ask: "Who helps small manufacturers cut costs?", win: ["Call booked", "Thursday, 11:00 AM"], glow: "#b98a35" },
  Agencies: { biz: "Your Agency", line: "Your best work up front, so clients ask for a quote.", ask: "Which agency makes video ads in London?", win: ["New project", "Three social ads"], glow: "#ff4b2b" },
  Hospitality: { biz: "Your Hotel", line: "Rooms, dates and direct booking, so guests book with you.", ask: "Where should I stay in Charleston?", win: ["Room booked", "Two nights, May 14"], glow: "#2d6470" },
  Restaurants: { biz: "Your Restaurant", line: "Menus, table bookings and delivery, so people book before they arrive.", ask: "Where's good for brunch in Nashville?", win: ["Table booked", "Saturday 10:30 AM, four people"], glow: "#e0a81c" },
  "Home services": { biz: "Your Plumbing Co.", line: "Click-to-call and quote requests, so jobs come straight to your phone.", ask: "Who can fix a burst pipe in Austin tonight?", win: ["New job", "Burst pipe, on the way"], glow: "#1450e6" },
  "Law firms": { biz: "Your Law Firm", line: "Practice areas and click-to-call, so people reach you when it matters.", ask: "Who's a good car accident lawyer in Tampa?", win: ["New call", "Car accident, speaking now"], glow: "#8a6a35" },
  "Gyms and studios": { biz: "Your Gym", line: "Schedules and class booking, so new members sign up online.", ask: "What's a good gym for beginners in San Diego?", win: ["Class booked", "Beginner strength, 12:15 PM"], glow: "#9fbf2a" },
};

const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-");

export function SectorTabs() {
  const [active, setActive] = useState(0);
  const name = categories[active];
  const s = sectors[name];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)]">
      <div role="tablist" aria-label="Kinds of business" className="flex gap-2 max-lg:-mx-5 max-lg:snap-x max-lg:scroll-px-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:py-1 max-lg:[scrollbar-width:none] lg:flex-col lg:gap-0">
        {categories.map((c, i) => (
          <button
            key={c}
            role="tab"
            aria-selected={i === active}
            onClick={(e) => {
              setActive(i);
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
            }}
            className={`h-11 shrink-0 max-lg:snap-start whitespace-nowrap text-left text-[16px] transition max-lg:rounded-full max-lg:px-4 lg:text-[24px] lg:tracking-[-0.01em] ${i === active ? "text-ink max-lg:bg-surface max-lg:ring-1 max-lg:ring-inset max-lg:ring-ink/40" : "text-muted hover:text-ink max-lg:ring-1 max-lg:ring-inset max-lg:ring-ink/10"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div>
        <p aria-live="polite" className="mb-3 min-h-12 text-balance text-[16px] leading-6 text-body sm:min-h-0 lg:text-[20px] lg:leading-7">
          {s.line}
        </p>
        <Moving>
          <div className="dark relative overflow-hidden rounded-xl bg-stone text-ink">
            <div aria-hidden className="absolute inset-0 opacity-50 transition-[background] duration-700" style={{ background: `radial-gradient(100% 90% at 60% 75%, ${s.glow}, transparent 75%)` }} />
            <div key={active} className="rise relative px-5 pb-16 pt-5 sm:px-8 sm:pb-16 sm:pt-8">
              <p className="w-fit rounded-2xl rounded-bl-md bg-canvas/70 px-4 py-2.5 text-[16px] leading-6">{s.ask}</p>
              <div className="relative mt-6 sm:mt-8 sm:pr-[15%]">
                <div className="hidden overflow-hidden rounded-xl bg-[#1b1b1f] shadow-[0_40px_90px_-20px_#000] ring-1 ring-white/15 sm:block">
                  <div aria-hidden className="flex h-8 items-center gap-1.5 px-3.5">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="size-2.5 rounded-full bg-white/20" />
                    ))}
                  </div>
                  <Page src={slug(name)} alt={`Example website for ${s.biz} on a computer`} sizes="(min-width: 1280px) 780px, 80vw" ratio="aspect-[16/10]" />
                </div>
                <div data-main className="mx-auto w-[262px] overflow-hidden rounded-[38px] bg-black p-[7px] shadow-[0_30px_70px_-10px_#000] ring-1 ring-white/25 sm:absolute sm:-bottom-6 sm:right-0 sm:w-[19%] sm:rounded-[28px] sm:p-[5px]">
                  <div className="overflow-hidden rounded-[31px] sm:rounded-[23px]">
                    <Page src={`${slug(name)}-phone`} alt={`Example website for ${s.biz} on a phone`} sizes="262px" ratio="aspect-[390/844]" />
                  </div>
                </div>
                <div className="win absolute -bottom-11 left-1/2 flex w-max max-w-[calc(100%-8px)] -translate-x-1/2 items-center gap-3 rounded-2xl bg-white py-3 pl-3 pr-5 text-[#111] shadow-[0_20px_50px_-10px_#000] sm:-bottom-10 sm:left-5 sm:translate-x-0">
                  <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#111] text-white">
                    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m3 8.5 3.2 3L13 4.5" />
                    </svg>
                  </span>
                  <span className="text-[14px] leading-5">
                    <span className="block font-medium">{s.win[0]}</span>
                    <span className="block text-[#555]">{s.win[1]}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Moving>
      </div>
    </div>
  );
}

// One screen of the page, which scrolls down by itself and stops at each part.
function Page({ src, alt, sizes, ratio }: { src: string; alt: string; sizes: string; ratio: string }) {
  return (
    <div className={`relative overflow-hidden [container-type:size] ${ratio}`}>
      <Image src={`/examples/${src}.webp`} alt={alt} width={src.endsWith("-phone") ? 683 : 1800} height={3000} sizes={sizes} className="scroll-page absolute left-0 top-0 h-auto w-full max-w-none" />
    </div>
  );
}
