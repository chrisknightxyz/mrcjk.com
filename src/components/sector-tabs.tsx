"use client";

import { useState } from "react";
import { categories } from "@/content/site";

// One deep colour each, so the pages look like different businesses.
const tones = [
  "bg-[radial-gradient(90%_130%_at_85%_10%,#3f63d6,#16234f_45%,#0c0f1a_80%)]",
  "bg-[radial-gradient(90%_130%_at_85%_10%,#2b8a86,#0f3a3d_45%,#0b1213_80%)]",
  "bg-[radial-gradient(90%_130%_at_85%_10%,#8a6a3a,#3a2a14_45%,#13100b_80%)]",
  "bg-[radial-gradient(90%_130%_at_85%_10%,#a2647c,#43222f_45%,#140c0f_80%)]",
  "bg-[radial-gradient(90%_130%_at_85%_10%,#b0552f,#46200f_45%,#140d0a_80%)]",
  "bg-[radial-gradient(90%_130%_at_85%_10%,#5a5fc0,#24265a_45%,#0e0e18_80%)]",
  "bg-[radial-gradient(90%_130%_at_85%_10%,#4b8a4f,#1d3f20_45%,#0b120c_80%)]",
  "bg-[radial-gradient(90%_130%_at_85%_10%,#6a6a78,#2a2a33_45%,#101014_80%)]",
];

// A homepage drawn for each kind of business: the sectors as a list on the left, the matching site in a panel on the right.
// What a customer asks, and the page that answers it.
const sectors: Record<(typeof categories)[number], { biz: string; line: string; ask: string; tag: string; title: string; ctas: [string, string]; tiles: string[] }> = {
  Ecommerce: { biz: "Your Flower Shop", line: "Products, checkout and delivery, so people buy on the first visit.", ask: "Who delivers flowers in Chicago today?", tag: "Florist · Chicago, IL", title: "Order by 2. Delivered today", ctas: ["Shop now", "Gift cards"], tiles: ["Bouquets", "Weddings", "Plants"] },
  "AI startups": { biz: "Your AI Startup", line: "One clear promise and a demo, so people try it.", ask: "Which AI tool writes meeting notes?", tag: "AI meeting notes", title: "Notes done before you hang up", ctas: ["Try it", "See a demo"], tiles: ["Product", "Security", "Docs"] },
  SaaS: { biz: "Your Software Co.", line: "Features, pricing and proof, so teams book a demo.", ask: "What's the easiest payroll app for a small team?", tag: "Payroll software", title: "Payroll in two clicks", ctas: ["Get a demo", "Pricing"], tiles: ["Product", "Customers", "Docs"] },
  Beauty: { biz: "Your Med Spa", line: "Treatments, prices and booking, so your calendar fills itself.", ask: "Where can I get a facial in Scottsdale?", tag: "Med spa · Scottsdale, AZ", title: "Good skin starts here", ctas: ["Book now", "Prices"], tiles: ["Facials", "Peels", "Laser"] },
  "Health and wellness": { biz: "Your Wellness Clinic", line: "Treatments and appointments, so people book without calling.", ask: "Who does sports massage in Toronto?", tag: "Massage and physio · Toronto, ON", title: "Move without pain", ctas: ["Book a visit", "Treatments"], tiles: ["Massage", "Physio", "Pilates"] },
  "Dentists and medical": { biz: "Your Dental Office", line: "Services, insurance and booking, so new patients choose you.", ask: "Which dentist in Denver takes new patients?", tag: "Dentist · Denver, CO", title: "New patients welcome", ctas: ["Book a visit", "Insurance"], tiles: ["Cleanings", "Implants", "Kids"] },
  "Real estate": { biz: "Your Realty", line: "Listings and home values, so sellers call you first.", ask: "Who sells homes in Boise?", tag: "Real estate · Boise, ID", title: "Find out what your home is worth", ctas: ["Value my home", "See homes"], tiles: ["Buy", "Sell", "Rent"] },
  Consulting: { biz: "Your Consulting Firm", line: "What you solve and a call to book, so the right clients reach you.", ask: "Who helps small manufacturers cut costs?", tag: "Operations consulting", title: "Lower costs, same quality", ctas: ["Book a call", "Our approach"], tiles: ["Operations", "Finance", "People"] },
  Agencies: { biz: "Your Agency", line: "Your best work up front, so clients ask for a quote.", ask: "Which agency makes video ads in London?", tag: "Creative agency · London", title: "Ads people watch to the end", ctas: ["See the work", "Start a project"], tiles: ["Film", "Social", "Brand"] },
  Hospitality: { biz: "Your Hotel", line: "Rooms, dates and direct booking, so guests book with you.", ask: "Where should I stay in Charleston?", tag: "Hotel · Charleston, SC", title: "Stay a block from the water", ctas: ["Check dates", "Rooms"], tiles: ["Rooms", "Dining", "Events"] },
  Restaurants: { biz: "Your Restaurant", line: "Menus, table bookings and delivery, so people book before they arrive.", ask: "Where's good for brunch in Nashville?", tag: "Restaurant · Nashville, TN", title: "Brunch, all weekend", ctas: ["Reserve", "See the menu"], tiles: ["Brunch", "Dinner", "Bar"] },
  "Home services": { biz: "Your Plumbing Co.", line: "Click-to-call and quote requests, so jobs come straight to your phone.", ask: "Who can fix a burst pipe in Austin tonight?", tag: "Plumbing · Austin, TX", title: "Burst pipe? We're on our way", ctas: ["Call now", "Get an estimate"], tiles: ["Repairs", "Drains", "Heaters"] },
  "Law firms": { biz: "Your Law Firm", line: "Practice areas and click-to-call, so people reach you when it matters.", ask: "Who's a good car accident lawyer in Tampa?", tag: "Injury law · Tampa, FL", title: "Hurt in a crash? Talk to a lawyer today", ctas: ["Call now", "Our attorneys"], tiles: ["Car", "Truck", "Motorcycle"] },
  "Gyms and studios": { biz: "Your Gym", line: "Schedules and class booking, so new members sign up online.", ask: "What's a good gym for beginners in San Diego?", tag: "Gym · San Diego, CA", title: "Your first class starts here", ctas: ["Book a class", "Schedule"], tiles: ["Strength", "Yoga", "Spin"] },
};

export function SectorTabs({ lines = false }: { lines?: boolean }) {
  const [active, setActive] = useState(0);
  const s = sectors[categories[active]];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)]">
      <div role="tablist" aria-label="Kinds of business" className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-0">
        {categories.map((name, i) => (
          <button
            key={name}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`h-11 shrink-0 whitespace-nowrap text-left text-[16px] transition max-lg:rounded-full max-lg:px-4 lg:text-[24px] lg:tracking-[-0.01em] ${i === active ? "text-ink max-lg:bg-surface max-lg:ring-1 max-lg:ring-inset max-lg:ring-ink/40" : "text-muted hover:text-ink max-lg:ring-1 max-lg:ring-inset max-lg:ring-ink/10"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <div>
      {lines && <p aria-live="polite" className="mb-5 min-h-12 text-balance text-[16px] leading-6 text-body sm:min-h-0 lg:text-[20px] lg:leading-7">{s.line}</p>}
      <div className="dark relative overflow-hidden rounded-xl max-sm:pb-5 bg-[radial-gradient(110%_100%_at_80%_0%,rgb(var(--surface)),rgb(var(--stone))_60%)] text-ink sm:h-[560px] lg:h-[616px]">
        <div className="relative z-10 flex items-start justify-between gap-4 p-5 sm:p-8">
          <p className="w-fit rounded-2xl rounded-bl-md bg-ink/10 px-4 py-2.5 text-[16px] leading-6 backdrop-blur">{s.ask}</p>
          <span className="rounded-full bg-canvas/60 px-3 py-1 text-[13px] text-body">Example</span>
        </div>
        <div className="sm:absolute sm:inset-x-0 sm:bottom-0 sm:top-[128px] sm:[perspective:1400px]">
          <div key={active} className="rise h-full">
            <div className="overflow-hidden bg-canvas max-sm:mx-5 max-sm:rounded-xl max-sm:border max-sm:border-ink/15 max-sm:pb-4 sm:absolute sm:left-[8%] sm:top-0 sm:h-[560px] sm:w-[820px] sm:origin-top-left sm:rounded-[22px] sm:border-l-2 sm:border-t-2 sm:border-white/60 sm:shadow-[-30px_40px_90px_#000] sm:[transform:rotateY(-14deg)_rotateX(6deg)]">
              <div className="flex items-center gap-6 px-6 py-5 text-[13px] sm:px-8">
                <span className="mr-auto whitespace-nowrap text-[16px]">{s.biz}</span>
                {s.tiles.map((t) => (
                  <span key={t} className="hidden text-muted sm:block">
                    {t}
                  </span>
                ))}
              </div>
              <div className={`mx-4 rounded-xl px-5 pb-7 pt-12 sm:mx-6 sm:px-9 sm:pt-24 ${tones[active % tones.length]}`}>
                <p className="text-[13px] text-white/80">{s.tag}</p>
                <p className="mt-2 max-w-[230px] text-balance text-[28px] leading-[32px] tracking-[-0.02em] sm:max-w-[400px] sm:text-[42px] sm:leading-[46px]">{s.title}</p>
                <p className="mt-6 flex flex-wrap gap-2 text-[13px] font-medium">
                  <span className="whitespace-nowrap rounded-full bg-ink px-4 py-2 text-canvas">{s.ctas[0]}</span>
                  <span className="whitespace-nowrap rounded-full bg-ink/15 px-4 py-2">{s.ctas[1]}</span>
                </p>
              </div>
              <div className="mx-4 mt-3 grid grid-cols-3 gap-2 text-[13px] sm:mx-6 sm:gap-3 sm:text-[14px]">
                {s.tiles.map((t) => (
                  <p key={t} className="h-20 rounded-xl bg-ink/5 p-3 sm:h-40 sm:p-4">
                    {t}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
