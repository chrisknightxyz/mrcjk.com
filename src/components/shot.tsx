"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Stop } from "@/content/businesses";
import { shots } from "@/content/shots";
import "./shot.css";

const sizes = { w: "(min-width: 1440px) 1280px, 95vw", t: "110vw" };
// When the wide pictures are used. The same line is in shot.css.
const WIDE = "(min-width: 1024px) and (min-aspect-ratio: 5/4)";

// A picture of a screen on its set, filling the box it is in, with the live page fitted to the screen's four corners.
export function Shot({ id, page, stops, name, label, phone = false, near, playing }: { id: string; page: string; stops: Stop[]; name: string; label: string; phone?: boolean; near: boolean; playing: boolean }) {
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
    <div data-main role="img" aria-label={label} className="shot">
      {(["w", "t"] as const).map((v) => (
        <div key={v} ref={boxes[v]} className={`shot-${v}`} style={{ "--r": shots[`${id}-${v}`].ratio } as React.CSSProperties}>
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
