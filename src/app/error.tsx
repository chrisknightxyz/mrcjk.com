"use client";

import { contact, mailto, site } from "@/content/site";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl content-center gap-6 px-5 py-20">
      <h1 className="text-[36px] leading-[42px] tracking-[-0.02em]">This page didn&apos;t load</h1>
      <p>Try again. If it keeps happening, reach me on WhatsApp or at {site.email}.</p>
      <div className="grid max-w-[300px] gap-3">
        <button type="button" onClick={reset} className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-5 text-canvas hover:bg-ink/80">
          Try again
        </button>
        <a href={`https://wa.me/${contact.whatsapp}`} className="inline-flex h-11 items-center justify-center rounded-full bg-surface px-5 hover:bg-line">
          WhatsApp
        </a>
        <a href={mailto("Problem on your website")} className="inline-flex h-11 items-center justify-center rounded-full bg-surface px-5 hover:bg-line">
          Email
        </a>
      </div>
    </main>
  );
}
