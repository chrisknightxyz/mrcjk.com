"use client";

import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";
import { Floor } from "@/components/floor";
import { Marks } from "@/components/logos";
import { HEAD, Tick, WRAP } from "@/components/ui";
import { businesses, type Stop } from "@/content/businesses";
import { bezier, useStrands, watch, type Line } from "@/lib/strands";
import { setPicked, setTypedName, tidy, useTypedName } from "@/lib/typed-name";
import { isStill } from "./site-screen";
import "./name-it.css";

// Type a business name and it runs down the lines to every place customers see it: the website, the same website on a phone,
// the map and a text message. The websites are real pages (public/e). The name stays in this browser.
const places = [".name-site", ".name-phone", ".name-map"];

export function NameIt() {
  const typed = useTypedName();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const b = businesses[active];
  const name = tidy(typed);
  const shown = name || b.name;

  useEffect(() => {
    setPlaying(!isStill());
    const close = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), close.disconnect()), { rootMargin: "600px" });
    close.observe(box.current!);
    const off = watch(box.current!, setSeen, 0.25);
    return () => (close.disconnect(), off());
  }, []);

  const time = useStrands(
    box,
    canvas,
    (rect, width) => {
      const from = rect("[data-from]")!;
      const lines: Line[] = [];
      const all = places.map(rect).filter((r) => r && r.t < rect(".name-site")!.b - 8).map((r) => r!);
      const whole = all.reduce((n, r) => n + r.r - r.l, 0);
      const total = width < 1000 ? 26 : 54;
      let done = 0;
      all.forEach((to, i) => {
        const share = (to.r - to.l) / whole;
        const n = Math.max(7, Math.round(total * share));
        for (let j = 0; j < n; j++) {
          const u = (j + 0.5) / n;
          const x0 = from.l + (from.r - from.l) * (done + share * u);
          const x1 = to.l + 10 + (to.r - to.l - 20) * u;
          const mid = (from.b + to.t) / 2;
          lines.push({ ...bezier([x0, from.b], [x0, mid + 14], [x1, mid - 14], [x1, to.t]), start: i * 0.12 + Math.abs(u - 0.5) * 0.3, seed: (i * 7 + j * 3.7) % 5 });
        }
        done += share;
      });
      return lines;
    },
    { playing, seen },
    [],
  );
  // A new name, or the first look, sends the lines down again, and the places light up as it lands.
  const [lit, setLit] = useState(false);
  useEffect(() => {
    if (!seen || isStill()) return;
    if (time.current > 1.4) time.current = 0;
    const on = setTimeout(() => setLit(true), 250);
    const off = setTimeout(() => setLit(false), 900);
    return () => (clearTimeout(on), clearTimeout(off));
  }, [seen, name, active, time]);

  const common = { near, name, playing: playing && seen };
  return (
    <Floor id="businesses">
      <div className={WRAP}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2 className={HEAD}>
            Put your name on it <span className="block text-muted">See it everywhere</span>
          </h2>
          <div className="flex w-full items-center gap-2 lg:w-auto">
            <div role="group" aria-label="Kind of business" className="flex gap-1.5 sm:gap-2">
              {businesses.map(({ kind }, i) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => (setActive(i), setPicked(businesses[i].page))}
                  className={`h-11 whitespace-nowrap rounded-full px-4 text-[14px] transition duration-150 max-[359px]:px-3 ${i === active ? "bg-ink text-canvas" : "bg-ink/10 hover:bg-ink/20"}`}
                >
                  {kind}
                </button>
              ))}
            </div>
            <span className="ml-auto motion-reduce:hidden lg:ml-2">
              <Pause playing={playing} onChange={setPlaying} what="the example websites" />
            </span>
          </div>
        </div>

        <div ref={box} className="name-it" data-lit={lit || undefined}>
          <canvas ref={canvas} aria-hidden="true" className="pointer-events-none !absolute inset-0 h-full w-full" />
          <div className="name-top">
            <label htmlFor="your-name" className="block text-center text-[16px] leading-6 text-muted">
              Your business name
            </label>
            <input
              id="your-name"
              data-from
              value={typed}
              onChange={(e) => (setTypedName(e.target.value), setPicked(b.page))}
              maxLength={40}
              placeholder={b.name}
              autoComplete="organization"
              enterKeyHint="done"
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className={`mx-auto block w-full max-w-[880px] rounded-none border-b-2 border-blue bg-transparent py-2 text-center tracking-[-0.03em] outline-none placeholder:text-ink/90 focus:placeholder:text-ink/40 focus-visible:outline-none ${shown.length > 24 ? "text-[20px] leading-[48px] lg:text-[44px] lg:leading-[88px]" : "text-[30px] leading-[48px] lg:text-[72px] lg:leading-[88px]"}`}
            />
          </div>
          <Page key={`w${active}`} className="name-site" page={b.page} stops={b.wide} size={[1200, 750]} label={`Example website for ${shown} on a computer`} {...common} />
          <Page key={`t${active}`} className="name-phone" page={b.page} stops={b.tall} size={[390, 844]} label={`The same example website for ${shown} on a phone`} {...common} />
          <div data-main className="name-place name-map flex flex-col">
            <svg viewBox="0 0 244 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="min-h-[88px] w-full flex-1" fill="none" stroke="currentColor">
              <g strokeWidth="5" className="text-ink/10">
                <path d="M-10 40L260 12M-10 96L260 70M-10 150L260 126M40 -10L66 170M112 -10L138 170M190 -10L214 170M-10 130L120 -10" />
              </g>
              <path d="M20 170L55 90L122 84L126 72" strokeWidth="3" strokeLinecap="round" className="text-blue" />
              <path d="M126 72c-4-12-17-16-17-31a17 17 0 0134 0c0 15-13 19-17 31z" fill="rgb(var(--blue))" stroke="none" />
              <circle cx="126" cy="41" r="6" fill="rgb(var(--canvas))" stroke="none" />
            </svg>
            <div className="p-3.5 lg:p-4">
              <p className="text-[16px] leading-[22px] [overflow-wrap:anywhere]">{shown}</p>
              <p className="mt-1 flex items-center gap-1.5 text-[14px] leading-5 text-muted">
                <Marks ids={["googlemaps"]} className="h-4 w-4 shrink-0" />
                {b.near}
              </p>
            </div>
          </div>
          <div data-main className="name-place name-text p-3.5 lg:p-4">
            <p className="text-[14px] leading-5 text-muted">Text message, now</p>
            <p className="mt-2 text-[16px] leading-[22px] [overflow-wrap:anywhere]">{shown}</p>
            <p className="mt-1 flex gap-2 text-[14px] leading-5 text-body lg:text-[16px] lg:leading-[22px]">
              <Tick />
              {b.sent}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-5 text-muted">Example</p>
      </div>
      <p aria-live="polite" className="sr-only">
        {name ? `${name} is on the example website, on a computer and on a phone.` : ""}
      </p>
    </Floor>
  );
}

// A real page at its own size, scaled to fit its place.
function Page({ className, page, stops, size: [w, h], name, label, near, playing }: { className: string; page: string; stops: Stop[]; size: [number, number]; name: string; label: string; near: boolean; playing: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [view, setView] = useState<{ width: number; height: number }>();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setView({ width: e.contentRect.width, height: e.contentRect.height }));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);

  // On a small screen the computer shows the same page with only its big words.
  const big = w > 1000 && !!view && view.width < 560;
  // The page says when its fonts are in. Then it gets the name, its stops, and whether to move.
  useEffect(() => {
    setReady(false);
    const heard = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data.ready) setReady(true);
    };
    addEventListener("message", heard);
    return () => removeEventListener("message", heard);
  }, [big]);
  const say = (m: object) => ready && frame.current?.contentWindow?.postMessage(m, location.origin);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `say` changes with `ready`
  useEffect(() => void say({ name }), [ready, name]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void say({ stops }), [ready, stops]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void say({ play: playing }), [ready, stops, playing]);

  const scale = view ? view.width / w : 0;
  return (
    <div ref={box} data-main role="img" aria-label={label} className={`name-place ${className}`}>
      {near && view && view.width > 0 && (
        <iframe key={`${big}`} ref={frame} src={`/e/${page}.html?${stops[0][0]}${big ? "&big" : ""}`} title={label} aria-hidden tabIndex={-1} width={w} height={Math.max(h * 0.8, Math.round(view.height / scale))} className={`name-page ${ready ? "" : "opacity-0"}`} style={{ transform: `scale(${scale})` }} />
      )}
    </div>
  );
}
