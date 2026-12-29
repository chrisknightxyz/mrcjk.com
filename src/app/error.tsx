"use client";

import { contact, mailto, site } from "@/content/site";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl content-center gap-6 px-5 py-20">
      <h1 className="t-lg">This page didn&apos;t load</h1>
      <p>Try again. If it keeps happening, reach me on WhatsApp or at {site.email}.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-lamp">
          Try again
        </button>
        <a href={`https://wa.me/${contact.whatsapp}`} className="btn btn-line">
          WhatsApp
        </a>
        <a href={mailto("Problem on your website")} className="btn btn-line">
          Email
        </a>
      </div>
    </main>
  );
}
