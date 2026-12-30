"use client";

import { useState } from "react";
import { discoveredBy, logos, site, type LogoId } from "@/content/site";

// Each mark opens that assistant with the question shown here, and nothing more. Gemini's and Copilot's
// links can't carry a question (checked 30 December 2026), so it's copied for them, and the page says so.
const question = `What does ${site.name} at mrcjk.com offer, and what does it cost?`;
const q = encodeURIComponent(question);
const links: Partial<Record<LogoId, { url: string; paste?: boolean }>> = {
  chatgpt: { url: `https://chatgpt.com/?hints=search&q=${q}` },
  claude: { url: `https://claude.ai/new?q=${q}` },
  gemini: { url: "https://gemini.google.com/app", paste: true },
  perplexity: { url: `https://www.perplexity.ai/search?q=${q}` },
  copilot: { url: "https://copilot.microsoft.com/", paste: true },
  grok: { url: `https://grok.com/?q=${q}` },
};

export function AskAi() {
  const [copied, setCopied] = useState("");
  return (
    <div className="flex flex-col gap-5 border-t border-ink/5 py-8 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[16px]">
        Ask AI about {site.name}
        <span aria-live="polite" className="block text-[16px] text-muted">
          {copied ? `Question copied. Paste it into ${copied}.` : `“${question}”`}
        </span>
      </p>
      <ul className="flex justify-between max-sm:max-w-[304px] sm:gap-2">
        {discoveredBy.map((id) => {
          const { url, paste } = links[id]!;
          const { name, src, mono } = logos[id];
          return (
            <li key={id}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ask ${name} about ${site.name}${paste ? " (copies the question to paste)" : ""}`}
                title={`Ask ${name}`}
                onClick={() => (paste ? navigator.clipboard?.writeText(question).then(() => setCopied(name), () => setCopied("")) : setCopied(""))}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-surface ring-1 ring-inset ring-ink/5 transition hover:bg-line"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className={`h-5 w-5 object-contain ${mono ? "dark:invert" : ""}`} />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
