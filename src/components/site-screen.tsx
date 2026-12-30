"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import type { caseStudies } from "@/content/site";

export type Site = (typeof caseStudies)[number];

export const HERO_MS = 8000;

// One screen of a live website: what moves is at the back; its words, bar and buttons sit still on top, so nothing is ever cut off.
function Hero({ src, film, drift, w, h, sizes, alt, eager }: { src: string; film?: number; drift?: Site["drift"]; w: number; h: number; sizes: string; alt: string; eager?: boolean }) {
  const pic = { width: w, height: h, sizes, className: "absolute inset-0 h-full w-full max-w-none object-cover" };
  const backs = film ? Array.from({ length: film }, (_, i) => `${src}-back${i + 1}.webp`) : [`${src}-back.webp`];
  return (
    <>
      {backs.map((b, i) => (
        <Image key={b} {...pic} src={b} alt="" priority={eager && i === 0} data-back={drift ?? "in"} data-shot={i} style={{ opacity: i ? 0 : 1, transformOrigin: drift === "light" ? "71% 54%" : undefined }} />
      ))}
      <Image {...pic} src={`${src}-front.webp`} alt={alt} priority={eager} />
    </>
  );
}

// A live website's opening screen, on a computer with its phone version beside it.
// `below` hangs the phone under the computer on a small screen, where there is no room beside it.
export function SiteScreen({ site, sizes, phoneSizes, alt, eager = false, phone = true, below = false }: { site: Site; sizes: string; phoneSizes: string; alt: string; eager?: boolean; phone?: boolean; below?: boolean }) {
  const place = below ? "right-0 top-[96%] w-[22%] rounded-[16px] sm:-right-[13%] sm:-bottom-[5%] sm:top-auto sm:w-[15%] sm:rounded-[20px]" : "-bottom-[5%] -right-[13%] w-[15%] rounded-[9px] sm:rounded-[14px] lg:rounded-[18px]";
  const src = `/work/${site.shot}`;
  return (
    <>
      <span className="absolute inset-0 block overflow-hidden rounded-lg bg-stone ring-1 ring-white/20 sm:rounded-xl">
        <Hero src={src} film={site.film} drift={site.drift} w={1920} h={1200} sizes={sizes} alt={alt} eager={eager} />
      </span>
      <span
        className={`absolute block aspect-[692/1498] overflow-hidden bg-black p-[3px] shadow-[0_18px_50px_rgb(0_0_0/0.55)] ring-1 ring-white/30 transition duration-700 ease-out motion-reduce:transition-none ${place} ${phone ? "delay-200" : "translate-y-[12%] opacity-0"}`}
      >
        <span className="relative block h-full overflow-hidden rounded-[inherit]">
          {site.film ? (
            <Hero src={`${src}-mobile`} film={site.film} w={692} h={1498} sizes={phoneSizes} alt="" />
          ) : (
            <Image src={`${src}-mobile.webp`} alt="" width={692} height={1498} sizes={phoneSizes} className="block h-full w-full max-w-none object-cover" />
          )}
        </span>
      </span>
    </>
  );
}

const DRIFT = {
  in: ["scale(1)", "scale(1.1)"],
  wall: ["scale(1.1) translateX(4%)", "scale(1.1) translateX(-4%)"],
  light: ["scale(1.04) translateX(-1.2%)", "scale(1.1) translateX(1.2%)"],
};

// Moves the back of every hero inside `el`: slowly closer, sideways for a wall of pictures, or from shot to shot for a film.
export function play(el: Element): Animation[] {
  return Array.from(el.querySelectorAll<HTMLElement>("[data-back]")).flatMap((img) => {
    const time = { duration: HERO_MS, fill: "both" as const };
    const [from, to] = DRIFT[img.dataset.back as keyof typeof DRIFT];
    const moves = [img.animate([{ transform: from }, { transform: to }], time)];
    const shots = img.parentElement!.querySelectorAll("[data-back]").length;
    const at = Number(img.dataset.shot) / shots;
    if (at) moves.push(img.animate([{ opacity: 0 }, { opacity: 0, offset: at - 0.03 }, { opacity: 1, offset: at + 0.03 }, { opacity: 1 }], time));
    return moves;
  });
}

export const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Leans a screen towards the pointer. Clears when the pointer leaves.
export const lean = (el: HTMLElement, x?: number, y?: number) => {
  if (x === undefined || y === undefined) return void (el.style.transform = "");
  const r = el.getBoundingClientRect();
  el.style.transform = `perspective(1400px) rotateX(${(0.5 - (y - r.top) / r.height) * 5}deg) rotateY(${((x - r.left) / r.width - 0.5) * 7}deg)`;
};

// Hover or focus plays the site's opening screen; leaving winds it back. On touch screens it plays while it's in view.
export function PlayOnHover({ children, className, inView = true }: { children: ReactNode; className: string; inView?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const anims = useRef<Animation[]>([]);

  const go = useCallback((rate: number) => {
    if (!box.current || isStill()) return;
    if (!anims.current.length) {
      if (rate < 0) return;
      anims.current = play(box.current);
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
          anims.current = play(box.current!);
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
