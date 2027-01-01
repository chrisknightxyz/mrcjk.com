"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";
import { HEAD, TextLink, WRAP } from "@/components/ui";
import { categories, contact, pillars } from "@/content/site";
import { isStill } from "./site-screen";
import "./kinds.css";

// Every kind of business, by name. The one picked shows an example website, gliding down its page, and what Build,
// Discover and Grow mean for it. They take turns until someone picks one. On a phone the names are swiped.
const TURN = 7000; // ms, the same as the glide in kinds.css

export function Kinds() {
  const box = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLUListElement>(null);
  const hover = useRef(0); // a name passed over on the way to the picture doesn't count
  const [at, setAt] = useState(0);
  const [was, setWas] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const [near, setNear] = useState(false);
  const c = categories[at];
  const moving = playing && seen;

  useEffect(() => {
    setPlaying(!isStill());
    const on = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    const close = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), close.disconnect()), { rootMargin: "800px" });
    on.observe(box.current!);
    close.observe(box.current!);
    return () => (on.disconnect(), close.disconnect());
  }, []);
  const show = (i: number) => {
    setWas(at);
    setAt(i);
  };
  useEffect(() => {
    if (!moving || chosen) return;
    const t = setTimeout(() => show((at + 1) % categories.length), TURN);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `show` changes with `at`
  }, [moving, chosen, at]);
  // On a phone the picked name is brought to the start of its row, without moving the page.
  useEffect(() => {
    const row = names.current!;
    if (row.scrollWidth <= row.clientWidth + 4) return;
    const li = row.children[at] as HTMLElement;
    row.scrollTo({ left: li.offsetLeft - row.offsetLeft - 20, behavior: isStill() ? "auto" : "smooth" });
  }, [at]);

  return (
    <div className={WRAP}>
      <div className="flex items-end justify-between gap-6">
        <h2 className={HEAD}>
          Every kind of business <span className="block text-muted">Find yours</span>
        </h2>
        <span className="flex items-center gap-3 text-[13px] text-muted">
          Examples
          <span className="motion-reduce:hidden">
            <Pause playing={playing} onChange={setPlaying} what="the example websites" />
          </span>
        </span>
      </div>
      <div ref={box} className="kinds after-head">
        <ul ref={names} className="kind-names" aria-label="Kinds of business">
          {categories.map((k, i) => (
            <li key={k.page}>
              <button type="button" aria-pressed={i === at} onClick={() => (setChosen(true), show(i))} onPointerEnter={(e) => e.pointerType === "mouse" && i !== at && (hover.current = window.setTimeout(() => (setChosen(true), show(i)), 110))} onPointerLeave={() => clearTimeout(hover.current)}>
                {k.name}
              </button>
            </li>
          ))}
        </ul>
        <div>
          <div data-main role="img" aria-label={`Example website: ${c.name}`} className="kind-shot" data-moving={moving || undefined}>
            {[was, at].map((i, n) =>
              n === 0 && was === at ? null : (
                <span key={`${i}`} className={n ? "kind-page kind-in" : "kind-page"}>
                  <Image src={`/examples/${categories[i].page}.webp`} alt="" width={1800} height={2608} sizes="(min-width: 1024px) 860px, 92vw" className="max-sm:hidden" />
                  <Image src={`/examples/${categories[i].page}-phone.webp`} alt="" width={683} height={3726} sizes="92vw" className="sm:hidden" />
                </span>
              ),
            )}
          </div>
          <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-3 lg:mt-8">
            {pillars.map((p) => (
              <div key={p.id} className="max-sm:grid max-sm:grid-cols-[88px_1fr]">
                <dt className="text-[16px] leading-6 text-muted">{p.title}</dt>
                <dd key={c.page} className="kind-say text-pretty text-[17px] leading-6 sm:min-h-12">{c[p.id]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-8 flex flex-wrap items-center gap-x-8 lg:mt-10 lg:justify-end">
        <TextLink href="/start?pick=website">Build mine</TextLink>
        <TextLink href={`https://wa.me/${contact.whatsapp}`}>Not on the list? Ask Chris</TextLink>
      </p>
      {/* The next one loads early, so no page starts as an empty box. */}
      {near && (
        <div className="hidden" aria-hidden="true">
          {[1, 2].map((n) => categories[(at + n) % categories.length]).map((k) => (
            <span key={k.page}>
              <Image src={`/examples/${k.page}.webp`} alt="" width={1800} height={2608} sizes="(min-width: 1024px) 860px, 92vw" loading="eager" className="max-sm:hidden" />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
