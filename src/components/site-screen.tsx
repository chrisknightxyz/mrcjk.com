"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import type { caseStudies } from "@/content/site";

export type Site = (typeof caseStudies)[number];

const DESKTOP_SCREENS = 4;
const PHONE_SCREENS = 3;
export const ROLL_MS = 9000;

// A live website, on a computer with its phone version in front. The pictures are the whole page, so it can scroll.
export function SiteScreen({ site, sizes, phoneSizes, alt, eager = false, phone = true }: { site: Site; sizes: string; phoneSizes: string; alt: string; eager?: boolean; phone?: boolean }) {
  const [wide, tall] = site.oneScreen ? [1, 1] : [DESKTOP_SCREENS, PHONE_SCREENS];
  return (
    <>
      <span className="absolute inset-0 block overflow-hidden rounded-lg bg-stone ring-1 ring-white/20 sm:rounded-xl">
        <Image data-roll={wide} src={`/work/${site.shot}.webp`} alt={alt} width={1920} height={1200 * wide} sizes={sizes} priority={eager} className="block h-auto w-full max-w-none" />
      </span>
      <span
        className={`absolute -bottom-[26%] right-[4%] block aspect-[692/1498] w-[19%] overflow-hidden rounded-[14px] bg-black p-[3px] shadow-[0_18px_50px_rgb(0_0_0/0.55)] ring-1 ring-white/30 transition duration-700 ease-out motion-reduce:transition-none sm:-bottom-[9%] sm:-right-[3%] sm:w-[18%] sm:rounded-[22px] sm:p-1 ${phone ? "delay-200" : "translate-y-[12%] opacity-0"}`}
      >
        <span className="block h-full overflow-hidden rounded-[11px] sm:rounded-[18px]">
          <Image data-roll={tall} src={`/work/${site.shot}-phone.webp`} alt="" width={692} height={1498 * tall} sizes={phoneSizes} className="block h-auto w-full max-w-none" />
        </span>
      </span>
    </>
  );
}

// Scrolls every picture inside `el` from top to bottom, resting on the way. A one-screen page moves slowly closer instead.
export function roll(el: Element): Animation[] {
  return Array.from(el.querySelectorAll<HTMLElement>("[data-roll]")).map((img) => {
    const screens = Number(img.dataset.roll);
    const end = -100 * (1 - 1 / screens);
    const ease = "cubic-bezier(0.65, 0, 0.35, 1)";
    const frames: Keyframe[] =
      screens === 1
        ? [{ transform: "scale(1)" }, { transform: "scale(1.16)" }]
        : [
            { transform: "translate3d(0,0,0)", offset: 0 },
            { transform: "translate3d(0,0,0)", offset: 0.14, easing: ease },
            { transform: `translate3d(0,${end * 0.4}%,0)`, offset: 0.44 },
            { transform: `translate3d(0,${end * 0.4}%,0)`, offset: 0.54, easing: ease },
            { transform: `translate3d(0,${end}%,0)`, offset: 0.92 },
            { transform: `translate3d(0,${end}%,0)`, offset: 1 },
          ];
    return img.animate(frames, { duration: ROLL_MS, fill: "both" });
  });
}

export const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Leans a screen towards the pointer. Clears when the pointer leaves.
export const lean = (el: HTMLElement, x?: number, y?: number) => {
  if (x === undefined || y === undefined) return void (el.style.transform = "");
  const r = el.getBoundingClientRect();
  el.style.transform = `perspective(1400px) rotateX(${(0.5 - (y - r.top) / r.height) * 5}deg) rotateY(${((x - r.left) / r.width - 0.5) * 7}deg)`;
};

// Hover or focus scrolls the site inside; leaving winds it back. On touch screens it scrolls while it's in view.
export function RollOnHover({ children, className, inView = true }: { children: ReactNode; className: string; inView?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const anims = useRef<Animation[]>([]);

  const go = useCallback((rate: number) => {
    if (!box.current || isStill()) return;
    if (!anims.current.length) {
      if (rate < 0) return;
      anims.current = roll(box.current);
    }
    anims.current.forEach((a) => {
      a.updatePlaybackRate(rate);
      a.play();
    });
  }, []);

  useEffect(() => {
    const link = box.current?.closest("a, [data-hover]");
    if (!link) return;
    const on = (e: Event) => (e.type !== "pointerenter" || (e as PointerEvent).pointerType === "mouse") && go(1.4);
    const off = (e: Event) => (e.type !== "pointerleave" || (e as PointerEvent).pointerType === "mouse") && go(-6);
    link.addEventListener("pointerenter", on);
    link.addEventListener("pointerleave", off);
    // Only keyboard focus: a tap shouldn't restart it.
    const focus = () => link.matches(":focus-visible") && go(1.4);
    link.addEventListener("focus", focus);
    link.addEventListener("blur", off);
    return () => {
      link.removeEventListener("pointerenter", on);
      link.removeEventListener("pointerleave", off);
      link.removeEventListener("focus", focus);
      link.removeEventListener("blur", off);
    };
  }, [go]);

  useEffect(() => {
    if (!box.current || !inView || isStill() || matchMedia("(hover: hover)").matches) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !anims.current.length) {
          anims.current = roll(box.current!);
          anims.current.forEach((a) => a.effect!.updateTiming({ iterations: Infinity, direction: "alternate" }));
        } else anims.current.forEach((a) => (e.isIntersecting ? a.play() : a.pause()));
      },
      { threshold: 0.6 },
    );
    seen.observe(box.current);
    return () => {
      seen.disconnect();
      anims.current.forEach((a) => a.pause());
    };
  }, [inView]);

  return (
    <span ref={box} className={className}>
      {children}
    </span>
  );
}
