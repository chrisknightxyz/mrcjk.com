"use client";

import { useEffect, useRef } from "react";

// The last words on every page, large, on the same wall as the closing section: the window's light crosses them as the
// page is scrolled, and follows the mouse. Still, and lit in the middle, for reduced motion.
export function LitWords({ lines, className = "" }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    let frame = 0;
    let mouse: number | undefined;
    let shown = 0.5;
    const aim = () => {
      const b = el.getBoundingClientRect();
      const seen = Math.min(1, Math.max(0, (innerHeight - b.top) / (b.height + 160)));
      return mouse ?? 0.02 + seen * 0.48;
    };
    const step = () => {
      const to = aim();
      shown += (to - shown) * 0.09;
      el.style.setProperty("--x", shown.toFixed(4));
      frame = Math.abs(to - shown) > 0.0005 ? requestAnimationFrame(step) : 0;
    };
    const soon = () => (frame ||= requestAnimationFrame(step));
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      mouse = (e.clientX - b.left) / b.width;
      soon();
    };
    const leave = () => {
      mouse = undefined;
      soon();
    };
    soon();
    addEventListener("scroll", soon, { passive: true });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", soon);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const words = lines.map((l) => (
    <span key={l} className="block whitespace-nowrap">
      {l}
    </span>
  ));
  return (
    <div ref={ref} className={`lit-words relative select-none ${className}`}>
      <div className="text-ink/15">{words}</div>
      <div aria-hidden="true" className="panes absolute inset-x-0 -inset-y-[0.45em] sm:-inset-y-[0.85em] flex flex-col justify-center bg-ink/[0.07] text-ink">
        {words}
      </div>
    </div>
  );
}
