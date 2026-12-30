"use client";

import { useLayoutEffect, useRef } from "react";
import { price } from "@/lib/currency";

const MS = 400;

// A price that counts to its new amount when it changes. Read out once, at the end. Just the new number for reduced motion.
export function Count({ value, from = "", className }: { value: number; from?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useLayoutEffect(() => {
    const el = ref.current!;
    const start = shown.current;
    if (start === value || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      return;
    }
    const live = el.closest("[aria-live]");
    live?.setAttribute("aria-busy", "true");
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - began) / MS));
      shown.current = t === 1 ? value : Math.round(start + (value - start) * (1 - (1 - t) ** 3));
      el.textContent = from + price(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
      else live?.removeAttribute("aria-busy");
    };
    tick(began);
    return () => {
      cancelAnimationFrame(frame);
      live?.removeAttribute("aria-busy");
    };
  }, [value, from]);

  return (
    <span ref={ref} className={className}>
      {from + price(value)}
    </span>
  );
}
