"use client";

import { useEffect, useRef, useState } from "react";
import { tidy, usePicked, useTypedName } from "@/lib/typed-name";

// A real page in a window. Pull its edge and the page lays itself out again, from a computer to a phone.
// It pulls itself once when it comes on screen, and stops as soon as someone takes over.
const COMPUTER = 1200;
const PHONE = 390;
const RATIO = 844 / 390;
const REST = 0.4;
const TURN = (1200 - 560) / (1200 - 390); // narrower than this, the page has its phone layout and the window a phone's height
const colors = { flowers: "#dd8c97", plumbing: "#1747c4", payroll: "#0b2f23" };
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function Pull() {
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [at, setAt] = useState(0); // 0 is a computer, 1 is a phone
  const [stand, setStand] = useState(0); // 0 lies down like a computer, 1 stands up like a phone
  const taken = useRef(false);
  const name = tidy(useTypedName());
  const site = usePicked() ?? "payroll";
  useEffect(() => setReady(false), [site]);

  useEffect(() => {
    const el = stage.current!;
    const fit = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]));
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    const heard = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data.ready) setReady(true);
    };
    fit.observe(el);
    io.observe(el);
    addEventListener("message", heard);
    return () => (fit.disconnect(), io.disconnect(), removeEventListener("message", heard));
  }, []);

  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ name }, location.origin);
  }, [ready, name]);

  // Once: to a phone, then back to a tablet's width, where the edge waits to be pulled.
  useEffect(() => {
    if (!ready) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void (taken.current || setAt(REST));
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const started = performance.now() + 700;
        const step = (now: number) => {
          if (taken.current) return;
          const t = Math.max(0, (now - started) / 1000);
          setAt(t < 2.8 ? ease(Math.min(1, t / 2.2)) : 1 - (1 - REST) * ease(Math.min(1, (t - 2.8) / 1.6)));
          if (t < 4.4) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.7 },
    );
    io.observe(stage.current!);
    return () => (io.disconnect(), cancelAnimationFrame(raf));
  }, [ready]);

  const [w, h] = size;
  const widest = w - 32; // room for the handle
  const phoneW = Math.min(h / RATIO, widest * 0.75);
  const shown = widest + (phoneW - widest) * at;
  const left = (widest - shown) / 2; // it stays in the middle, so its edge moves half as far as it narrows
  const page = COMPUTER + (PHONE - COMPUTER) * at;
  const scale = shown / page;
  // Each part of the page is 1200 by 750, so the window ends where a part ends: one of them, or two when there's little room.
  const parts = w < 480 ? 2 : 1;
  const flat = parts * 0.625 * shown;
  const phone = at >= TURN;
  const tall = flat + (phoneW * RATIO - flat) * stand;
  const kind = page > 960 ? "Computer" : page > 560 ? "Tablet" : "Phone";

  // The window stands up when the page gets its phone layout, and lies down again when it's pulled back.
  const now = useRef(0);
  useEffect(() => {
    const to = phone ? 1 : 0;
    const from = now.current;
    const put = (v: number) => setStand((now.current = v));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(to);
    const started = performance.now();
    let raf = requestAnimationFrame(function step(time) {
      const t = Math.min(1, Math.max(0, time - started) / 320);
      put(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [phone]);

  const take = (value: number) => {
    taken.current = true;
    setAt(Math.min(1, Math.max(0, value)));
  };

  return (
    <div ref={stage} data-main className="relative h-[max(420px,calc(125vw-90px))] select-none min-[520px]:h-[420px] lg:h-[520px]">
      {w > 0 && (
        <>
          <div
            role="img"
            aria-label="Example website, at the width you pull it to"
            className="absolute top-1/2 -translate-y-1/2 overflow-clip shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)]"
            style={{ left, width: shown, height: tall, borderRadius: 10 + 18 * at, background: colors[site] }}
          >
            {near && (
              <iframe
                ref={frame}
                key={site}
                src={`/e/${site}.html?home&pull${parts > 1 ? "&big" : ""}`}
                title="Example website"
                aria-hidden
                tabIndex={-1}
                className={`pointer-events-none max-w-none origin-top-left border-0 transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}
                style={{ width: page, height: Math.max(tall, phone ? phoneW * RATIO : 0) / scale, transform: `scale(${scale})` }}
              />
            )}
          </div>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Pull to change the width of the website"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(at * 100)}
            aria-valuetext={kind}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              take(at);
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const x = e.clientX - stage.current!.getBoundingClientRect().left - 18;
              take((widest - (2 * x - widest)) / (widest - phoneW));
            }}
            onKeyDown={(e) => {
              const to = { ArrowLeft: at + 0.1, ArrowDown: at + 0.1, ArrowRight: at - 0.1, ArrowUp: at - 0.1, Home: 0, End: 1 }[e.key];
              if (to === undefined) return;
              e.preventDefault();
              take(to);
            }}
            className="group absolute inset-y-0 flex w-11 cursor-ew-resize touch-pan-y items-center justify-center focus-visible:outline-none"
            style={{ left: left + shown - 4 }}
          >
            <span className="h-16 w-1.5 rounded-full bg-ink/70 transition group-hover:h-20 group-hover:bg-ink group-active:bg-ink group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ink" />
          </div>
          <span className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-[14px] text-muted transition-opacity duration-150" style={{ left: left + shown + 44, opacity: at > 0.45 ? 1 : 0 }}>
            {kind}
          </span>
        </>
      )}
    </div>
  );
}
