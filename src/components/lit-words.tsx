"use client";

import { useEffect, useRef, useState } from "react";
import { wordlight } from "@/lib/daylight";

// The last words on every page, large, on the same wall as the closing section. The window's light comes in from the left
// as the page is scrolled, and rests across the whole line; it narrows to follow the mouse. Still, and lit, for reduced motion.
export function LitWords({ lines, className = "" }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    if (!el.clientWidth) return; // The other width's copy.
    const paint = wordlight(canvas.current!);
    if (!paint) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rest = { x: 0.5, wide: 1.16 };
    const shown = { ...rest };
    let time = 0;
    let frame = 0;
    let mouse: number | undefined;
    const draw = () => paint({ ...shown, time, dark: document.documentElement.classList.contains("dark") });
    const aim = () => {
      if (mouse !== undefined) return { x: mouse, wide: 0.6 };
      const b = el.getBoundingClientRect();
      const seen = Math.min(1, Math.max(0, (innerHeight - b.top) / (b.height + 120)));
      return { x: -0.35 + 0.85 * seen, wide: 0.6 + 0.56 * seen };
    };
    const step = () => {
      const to = aim();
      const [dx, dw] = [to.x - shown.x, to.wide - shown.wide];
      shown.x += dx * 0.08;
      shown.wide += dw * 0.08;
      time += Math.min(0.03, Math.abs(dx) + Math.abs(dw)) * 1.5;
      draw();
      frame = Math.abs(dx) + Math.abs(dw) > 0.0008 ? requestAnimationFrame(step) : 0;
    };
    const soon = () => {
      const b = el.getBoundingClientRect();
      if (!still && b.top < innerHeight + 200 && b.bottom > -200) frame ||= requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse = e.clientX / innerWidth;
      soon();
    };
    const leave = () => {
      mouse = undefined;
      soon();
    };
    const lost = () => setLit(false);
    draw();
    setLit(true);
    soon();
    const sizes = new ResizeObserver(draw);
    sizes.observe(el);
    const themes = new MutationObserver(draw);
    themes.observe(document.documentElement, { attributeFilter: ["class"] });
    addEventListener("scroll", soon, { passive: true });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    const c = canvas.current!;
    c.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      themes.disconnect();
      removeEventListener("scroll", soon);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      c.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  const words = lines.map((l) => (
    <span key={l} className="block whitespace-nowrap">
      {l}
    </span>
  ));
  return (
    <div ref={ref} data-main data-lit={lit ? "" : undefined} className={`lit-words relative isolate select-none ${className}`}>
      {/* The wall, white letters and the light, clipped together a little inside, so no layer shows past another. */}
      <div aria-hidden="true" className="lit pointer-events-none absolute left-1/2 -inset-y-[1.1em] isolate -z-10 w-[calc(100vw+12px)] -translate-x-1/2 text-ink [clip-path:inset(3px)] sm:-inset-y-[1.5em]">
        <div className="absolute inset-0 bg-white dark:bg-[#333]" />
        <div className="absolute inset-y-[1.1em] left-1/2 w-[100cqw] -translate-x-1/2 sm:inset-y-[1.5em]">{words}</div>
        <canvas ref={canvas} className="absolute inset-0 h-full w-full mix-blend-multiply" />
      </div>
      <div className="plain text-ink">{words}</div>
    </div>
  );
}
