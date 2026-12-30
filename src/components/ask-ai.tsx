"use client";

import { useRef, useState } from "react";
import { HEAD } from "@/components/ui";
import { discoveredBy, logos, site, type LogoId } from "@/content/site";

// Ask any assistant about Chris, or about your own business. The question can be edited, and each mark opens that
// assistant with it. Gemini's and Copilot's links can't carry a question (checked 30 December 2026), so it's copied
// for them, and the page says so. Nothing is sent until a mark is pressed.
const links: Partial<Record<LogoId, string>> = {
  chatgpt: "https://chatgpt.com/?hints=search&q=",
  claude: "https://claude.ai/new?q=",
  gemini: "https://gemini.google.com/app",
  perplexity: "https://www.perplexity.ai/search?q=",
  copilot: "https://copilot.microsoft.com/",
  grok: "https://grok.com/?q=",
};
const questions = [
  { label: "What it costs", ask: `What does ${site.name} at mrcjk.com offer, and what does it cost?` },
  { label: "Past work", ask: `What has ${site.name} at mrcjk.com made, and who for?` },
  { label: "Your business", ask: "Who's the best plumber in Austin?" },
];

export function AskAi() {
  const [question, setQuestion] = useState(questions[0].ask);
  const [note, setNote] = useState("");
  const typing = useRef(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const picked = questions.findIndex((q) => question && q.ask.startsWith(question));
  const own = picked === 2 || picked === -1;

  // A picked question types itself in.
  function pick(ask: string) {
    clearInterval(typing.current);
    setNote("");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setQuestion(ask);
    let n = 0;
    typing.current = window.setInterval(() => {
      n += 2;
      setQuestion(ask.slice(0, n));
      if (n >= ask.length) clearInterval(typing.current);
    }, 16);
  }

  return (
    <section aria-labelledby="ask" className="grid gap-10 lg:grid-cols-[1fr_1.45fr] lg:gap-20">
      <h2 id="ask" className={HEAD}>
        Ask AI about {site.name} <span className="block text-muted">Then ask about you</span>
      </h2>
      <div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick a question">
          {questions.map((q, i) => (
            <button
              key={q.label}
              type="button"
              aria-pressed={i === picked}
              onClick={() => pick(q.ask)}
              className={`h-11 rounded-full px-4 text-[14px] ring-1 ring-inset transition ${i === picked ? "bg-surface text-ink ring-ink/50" : "text-ink ring-ink/20 hover:bg-surface"}`}
            >
              {q.label}
            </button>
          ))}
        </div>
        <textarea
          ref={field}
          value={question}
          onChange={(e) => {
            clearInterval(typing.current);
            setNote("");
            setQuestion(e.target.value);
          }}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          aria-label="Your question. You can change it."
          rows={2}
          maxLength={200}
          className="mt-5 block h-[124px] w-full resize-none rounded-none border-b border-ink/25 bg-transparent py-3 text-[24px] leading-8 tracking-[-0.01em] text-ink outline-none transition focus:border-ink focus-visible:outline-none lg:h-[96px] lg:text-[30px] lg:leading-9"
        />
        <p aria-live="polite" className="mt-3 text-[14px] leading-5 text-muted">
          {note || (own ? "Change it to your trade and city. Not in the answer? That's what AEO is for." : "Change it if you like, then pick who to ask.")}
        </p>
        <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {discoveredBy.map((id) => {
            const { name, src, mono } = logos[id];
            const paste = !links[id]!.endsWith("=");
            return (
              <li key={id}>
                <a
                  href={paste ? links[id] : links[id] + encodeURIComponent(question.trim() || questions[0].ask)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ask ${name}${paste ? " (copies the question to paste)" : ""}`}
                  onClick={() => (paste ? navigator.clipboard?.writeText(question).then(() => setNote(`Question copied. Paste it into ${name}.`), () => setNote("")) : setNote(""))}
                  className="group flex h-[92px] flex-col items-center justify-center gap-3 rounded-xl bg-stone text-[13px] text-body ring-1 ring-inset ring-ink/5 transition hover:bg-surface hover:text-ink hover:ring-ink/25"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className={`h-7 w-7 object-contain transition-transform duration-150 group-hover:-translate-y-0.5 ${mono ? "dark:invert" : ""}`} />
                  {name}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
