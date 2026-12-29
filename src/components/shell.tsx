"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { contact, mailto, site, social, tabs } from "@/content/site";

export function Wordmark() {
  return (
    <Link href="/" aria-label="MRCJK, home" className="inline-flex min-h-11 items-center text-[20px] font-bold tracking-[-0.02em]">
      MRCJK
    </Link>
  );
}

// Every page but the homepage: the four tabs stay outside at dusk, and the open one is part of the lit
// room below it. The layout holds this in place between tabs, so the door only opens once.
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <>
      <a href="#room" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-lamp focus:px-4 focus:py-3 focus:text-[rgb(20_32_42)]">
        Skip to the page
      </a>
      <header className="dusk sticky top-0 z-20">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-8 sm:flex-nowrap">
          <div className="py-2 sm:py-4">
            <Wordmark />
          </div>
          <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className="link order-2 inline-flex min-h-11 items-center self-center sm:order-3">
            Book a call
          </a>
          <nav aria-label="Main" className="order-3 -mx-5 w-[calc(100%+2.5rem)] sm:order-2 sm:mx-0 sm:ml-auto sm:w-auto">
            <ul className="grid grid-cols-4 sm:flex">
              {tabs.map((t) => {
                const on = path === t.href;
                return (
                  <li key={t.href}>
                    <Link
                      href={t.href}
                      aria-current={on ? "page" : undefined}
                      className={`flex h-12 items-center justify-center text-[16px] transition-colors sm:px-6 ${on ? "lit font-medium" : "text-body hover:text-ink"}`}
                    >
                      {t.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>
      <div className="room lit">
        <main id="room" className="min-h-[70dvh]">
          {children}
        </main>
      </div>
      <Footer />
    </>
  );
}

const out = { target: "_blank", rel: "noopener noreferrer" } as const;
const A = "inline-flex min-h-11 items-center text-body transition-colors hover:text-ink";

export function Footer() {
  return (
    <footer className="dusk">
      <div className="wrap flex flex-col gap-x-12 gap-y-6 py-10 lg:flex-row lg:items-end lg:justify-between lg:py-14">
        <a href={mailto("Hello")} className="t-lg w-fit hover:text-lamp">
          {site.email}
        </a>
        <ul className="flex flex-wrap gap-x-6">
          <li><a href={`https://wa.me/${contact.whatsapp}`} {...out} className={A}>WhatsApp</a></li>
          {social.filter((s) => s.url).map((s) => (
            <li key={s.name}><a href={s.url} {...out} className={A}>{s.name}</a></li>
          ))}
          <li><Link href="/privacy" className={A}>Privacy</Link></li>
        </ul>
      </div>
    </footer>
  );
}

// The small line is the h1, kept for search; the large line under it is what people read.
export function Title({ small, children, intro }: { small: string; children: React.ReactNode; intro?: React.ReactNode }) {
  return (
    <div className="wrap grid gap-x-12 gap-y-6 pb-12 pt-10 sm:pt-16 lg:grid-cols-12 lg:pb-20 lg:pt-24">
      <div className="lg:col-span-8">
        <h1 className="text-[16px] text-muted">{small}</h1>
        <p className="t-xl mt-3">{children}</p>
      </div>
      {intro && <p className="t-md max-w-[34ch] self-end text-body lg:col-span-4">{intro}</p>}
    </div>
  );
}
