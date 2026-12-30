"use client";

import { Fragment, useRef, useState } from "react";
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
];

// The third question is about the visitor's own business: two blanks, theirs to fill.
const OWN = questions.length;
const blanks = ["trade", "city"] as const;

export function AskAi() {
  const [typed, setTyped] = useState(questions[0].ask);
  const [picked, setPicked] = useState(0);
  const [mine, setMine] = useState({ trade: "", city: "" });
  const [note, setNote] = useState("");
  const typing = useRef(0);
  const fields = useRef<Partial<Record<(typeof blanks)[number], HTMLInputElement | null>>>({});
  const own = picked === OWN;
  const empty = own ? blanks.find((b) => !mine[b].trim()) : undefined;
  const question = own ? `Who's the best ${mine.trade.trim()} in ${mine.city.trim()}?` : typed.trim() || questions[0].ask;

  // A picked question types itself in.
  function pick(i: number) {
    clearInterval(typing.current);
    setNote("");
    setPicked(i);
    if (i === OWN) return requestAnimationFrame(() => fields.current.trade?.focus());
    const { ask } = questions[i];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setTyped(ask);
    let n = 0;
    typing.current = window.setInterval(() => {
      n += 2;
      setTyped(ask.slice(0, n));
      if (n >= ask.length) clearInterval(typing.current);
    }, 16);
  }

  return (
    <section aria-labelledby="ask">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <h2 id="ask" className={HEAD}>
          Ask AI about {site.name} <span className="block text-muted">Then ask about you</span>
        </h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick a question">
          {[...questions.map((q) => q.label), "Your business"].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={i === picked}
              onClick={() => pick(i)}
              className={`h-11 rounded-full px-4 text-[14px] text-ink ring-1 ring-inset transition ${i === picked ? "bg-surface ring-ink/50" : "ring-ink/20 hover:bg-surface"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10 lg:mt-16">
        <div className="flex h-[148px] items-end border-b border-ink/25 pb-4 text-[24px] leading-8 tracking-[-0.014em] transition focus-within:border-ink sm:text-[36px] sm:leading-[45px] lg:h-[116px]">
          {own ? (
            <p>
              Who’s the best{" "}
              {blanks.map((b, i) => (
                <Fragment key={b}>
                  {i > 0 && " "}
                  <span className="whitespace-nowrap">
                    {i > 0 && "in "}
                    <input
                      ref={(el) => {
                        fields.current[b] = el;
                      }}
                      value={mine[b]}
                      onChange={(e) => {
                        setNote("");
                        setMine({ ...mine, [b]: e.target.value });
                      }}
                      aria-label={`Your ${b}`}
                      placeholder={`your ${b}`}
                      maxLength={40}
                      autoComplete="off"
                      style={{ width: `${Math.max(mine[b].length, 10)}ch` }}
                      className="h-11 max-w-[calc(100vw-4rem)] rounded-none border-b border-dashed border-ink/50 bg-transparent text-ink outline-none [field-sizing:content] placeholder:text-muted focus:border-solid focus:border-ink focus-visible:outline-none supports-[field-sizing:content]:!w-auto"
                    />
                    {i > 0 && "?"}
                  </span>
                </Fragment>
              ))}
            </p>
          ) : (
            <textarea
              value={typed}
              onChange={(e) => {
                clearInterval(typing.current);
                setNote("");
                setPicked(-1);
                setTyped(e.target.value);
              }}
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              aria-label="Your question. You can change it."
              rows={2}
              maxLength={200}
              className="block max-h-[128px] w-full resize-none rounded-none bg-transparent text-ink outline-none focus-visible:outline-none [field-sizing:content] sm:max-h-[90px]"
            />
          )}
        </div>
        <p aria-live="polite" className="mt-4 text-[14px] leading-5 text-muted">
          {note || (own ? "Not in the answer? That's what AEO is for." : "Change it if you like, then pick who to ask.")}
        </p>
        <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {discoveredBy.map((id) => {
            const { name, src, mono } = logos[id];
            const paste = !links[id]!.endsWith("=");
            return (
              <li key={id}>
                <a
                  href={paste ? links[id] : links[id] + encodeURIComponent(question)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ask ${name}${paste ? " (copies the question to paste)" : ""}`}
                  onClick={(e) => {
                    if (empty) {
                      e.preventDefault();
                      fields.current[empty]?.focus();
                      return setNote(`Add your ${empty} first.`);
                    }
                    setNote("");
                    if (paste) navigator.clipboard?.writeText(question).then(() => setNote(`Question copied. Paste it into ${name}.`), () => {});
                  }}
                  className="group flex h-[92px] lg:h-[120px] flex-col items-center justify-center gap-3 rounded-xl bg-stone text-[13px] text-body ring-1 ring-inset ring-ink/5 transition hover:bg-surface hover:text-ink hover:ring-ink/25"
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
