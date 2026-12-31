"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Floor } from "@/components/floor";
import { Pause } from "@/components/flow";
import { HEAD, WRAP } from "@/components/ui";
import { businesses, type Stop } from "@/content/businesses";
import { shots } from "@/content/shots";
import { setPicked, setTypedName, tidy, useTypedName } from "@/lib/typed-name";
import "./name-it.css";

// Type a business name and see it on a finished website, first on a computer, then on a phone. Each picture fills the
// section. The words and the field stay put while the phone's picture slides up over the computer's with the scroll.
// The websites are real pages (public/e) laid onto pictures of real screens. The name stays in this browser.
export function NameIt() {
  const typed = useTypedName();
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const b = businesses[active];
  const name = tidy(typed);
  const shown = name || b.name;

  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const close = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), close.disconnect()), { rootMargin: "600px" });
    const on = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    close.observe(box.current!);
    on.observe(box.current!);
    return () => (close.disconnect(), on.disconnect());
  }, []);
  const common = { near, name, playing: playing && seen };

  return (
    <Floor id="businesses" tone="set" color="#eda51e" flush>
      <div ref={box} className="name-it">
        <div className="name-words text-black">
          <div className={`${WRAP} pt-6 lg:pt-[clamp(40px,8svh,96px)]`}>
            <div className="pointer-events-auto lg:max-w-[min(420px,27vw,calc(37vw-40px-max(48px,(100vw-1280px)/2)))]">
              <h2 className={`${HEAD} lg:max-xl:text-[44px] lg:max-xl:leading-[49px]`}>Put your name on it</h2>
              <p className="mt-2 flex items-center justify-between gap-2 text-[14px] lg:mt-6 [&_button]:text-black">
                <label htmlFor="your-name">Your business name</label>
                <span className="ml-auto text-[13px]">Example</span>
                <Pause playing={playing} onChange={setPlaying} what="the example websites" />
              </p>
                <input
                  id="your-name"
                  value={typed}
                  onChange={(e) => (setTypedName(e.target.value), setPicked(b.page))}
                  maxLength={40}
                  placeholder={b.name}
                  autoComplete="organization"
                  enterKeyHint="done"
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                  className="block h-12 w-full rounded-none border-b-2 border-black bg-transparent text-[24px] tracking-[-0.01em] outline-none placeholder:text-black/75 focus:bg-white/30 focus-visible:outline-none lg:h-14 lg:text-[30px]"
                />
              <div role="group" aria-label="Kind of business" className="mt-4 flex flex-wrap gap-2">
                {businesses.map(({ kind }, i) => (
                  <button
                    key={kind}
                    aria-pressed={i === active}
                    onClick={() => (setActive(i), setPicked(businesses[i].page))}
                    className={`h-11 whitespace-nowrap rounded-full px-3.5 text-[14px] transition min-[360px]:px-4 sm:text-[16px] lg:max-xl:px-3 lg:max-xl:text-[14px] ${i === active ? "bg-black text-white" : "bg-white/40 hover:bg-white/70"}`}
                  >
                    {kind}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="name-first overflow-clip">
          <Shot key={`w${active}`} id={b.page} page={b.page} stops={b.wide} label={`Example website for ${shown} on a computer`} {...common} />
        </div>
        <div className="name-second">
          <Shot key={`t${active}`} id={`${b.page}P`} page={b.page} stops={b.tall} phone label={`Example website for ${shown} on a phone`} {...common} />
        </div>
        <div className="name-hold" />
      </div>
      {/* The other businesses' pictures load early, so none starts as an empty box. */}
      <div className="hidden" aria-hidden="true">
        {seen && businesses.flatMap(({ page }) => [page, `${page}P`]).flatMap((id) => ["w", "t"].flatMap((v) => [shots[`${id}-${v}`].src, shots[`${id}-${v}`].front].map((src) => <Image key={src} src={src} alt="" width={10} height={10} sizes={sizes[v as "w" | "t"]} />)))}
      </div>
      <p aria-live="polite" className="sr-only">{name ? `${name} is on the example website, on a computer and on a phone.` : ""}</p>
    </Floor>
  );
}

const sizes = { w: "max(100vw, 178vh)", t: "110vw" };
// When the wide pictures are used. The same line is in name-it.css.
const WIDE = "(min-width: 1024px) and (min-aspect-ratio: 5/4)";

// A picture of a screen on its set, filling the section, with the live page fitted to the screen's four corners.
function Shot({ id, page, stops, name, label, phone = false, near, playing }: { id: string; page: string; stops: Stop[]; name: string; label: string; phone?: boolean; near: boolean; playing: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const boxes = { w: useRef<HTMLDivElement>(null), t: useRef<HTMLDivElement>(null) };
  const [view, setView] = useState<{ v: "w" | "t"; size: [number, number]; big: boolean }>();
  const [ready, setReady] = useState(false);
  const [w, h] = phone ? [390, 844] : [1200, 750];
  const s = view && shots[`${id}-${view.v}`];

  useEffect(() => {
    const wide = matchMedia(WIDE);
    const fit = () => {
      const v = wide.matches ? "w" : "t";
      const el = boxes[v].current!;
      // On a small screen the computer shows the same page with only its big words.
      setView({ v, size: [el.offsetWidth, el.offsetHeight], big: !phone && innerWidth < 640 });
    };
    const ro = new ResizeObserver(fit);
    ro.observe(boxes.w.current!.parentElement!);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per picture
  }, []);

  // The page says when its fonts are in. Then it gets the name, its stops, and whether to move.
  const big = view?.big;
  useEffect(() => {
    setReady(false);
    const heard = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data.ready) setReady(true);
    };
    addEventListener("message", heard);
    return () => removeEventListener("message", heard);
  }, [big, view?.v]);
  const say = (m: object) => ready && frame.current?.contentWindow?.postMessage(m, location.origin);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `say` changes with `ready`
  useEffect(() => void say({ name }), [ready, name]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void say({ stops }), [ready, stops]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void say({ play: playing }), [ready, stops, playing]);

  return (
    <div data-main role="img" aria-label={label} className="name-shot">
      {(["w", "t"] as const).map((v) => (
        <div key={v} ref={boxes[v]} className={`name-${v} ${phone ? "" : "settle"}`} style={{ "--r": shots[`${id}-${v}`].ratio } as React.CSSProperties}>
          <Image src={shots[`${id}-${v}`].src} alt="" fill sizes={sizes[v]} />
          {near && s && view.v === v && view.size[0] > 0 && (
            <iframe
              key={`${v}${big}`}
              ref={frame}
              src={`/e/${page}.html?${stops[0][0]}${big ? "&big" : ""}`}
              title={label}
              aria-hidden
              tabIndex={-1}
              width={w}
              height={h}
              className={`pointer-events-none absolute left-0 top-0 max-w-none origin-top-left border-0 transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}
              style={{ transform: onto(bleed(s.quad.map(([x, y]) => [x * view.size[0], y * view.size[1]])), w, h), borderRadius: phone ? 50 : 8 }}
            />
          )}
          <Image src={shots[`${id}-${v}`].front} alt="" fill sizes={sizes[v]} className="pointer-events-none" />
        </div>
      ))}
      <div className="name-soft" aria-hidden="true">
        {(["w", "t"] as const).map((v) => (
          <div key={v} className={`name-${v} ${phone ? "" : "settle"}`} style={{ "--r": shots[`${id}-${v}`].ratio } as React.CSSProperties}>
            <Image src={shots[`${id}-${v}`].src} alt="" fill sizes={sizes[v]} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Corners moved out by a pixel, so the picture underneath never shows as a line along the screen's edge.
const bleed = (q: number[][]) => q.map(([x, y], i) => [x + (i === 0 || i === 3 ? -1 : 1), y + (i < 2 ? -1 : 1)]);

// The CSS matrix that takes a w by h page to four corners: top left, top right, bottom right, bottom left.
function onto([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: number[][], w: number, h: number) {
  const [dx1, dy1, dx2, dy2, sx, sy] = [x1 - x2, y1 - y2, x3 - x2, y3 - y2, x0 - x1 + x2 - x3, y0 - y1 + y2 - y3];
  const d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d;
  const k = (dx1 * sy - sx * dy1) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(9)).join(",")})`;
}
