"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "@/components/button";
import { contact, quoted } from "@/content/site";
import { price } from "@/lib/currency";
import { daylight, type Box, type Light } from "@/lib/daylight";
import { tidy, useTypedName } from "@/lib/typed-name";

export const ROOM = "room dark relative isolate mt-24 overflow-hidden bg-canvas text-ink lg:mt-40";
export const PLAIN = "Start your website";
export const clock = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export const hourOf = (d: Date) => d.getHours() + d.getMinutes() / 60;

// The visitor's own clock, kept right. Nothing until the page is in their browser.
export function useNow() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    setNow(new Date());
    const tick = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(tick);
  }, []);
  return now;
}

// The wall itself, and the light laid over it.
export function Wall({ canvas }: { canvas: RefObject<HTMLCanvasElement | null> }) {
  return (
    <>
      <div aria-hidden="true" className="wall absolute inset-0 -z-20" />
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full mix-blend-multiply" />
    </>
  );
}

type Moment = Pick<Light, "hour" | "time" | "glow">;

// Lights a room. Returns whether it is lit, and a ref to call for each new moment.
export function useLight(moment: () => Moment, { room, canvas, photo, page, calm }: Record<"room" | "photo", RefObject<HTMLElement | null>> & { canvas: RefObject<HTMLCanvasElement | null>; page?: RefObject<HTMLElement | null>; calm?: RefObject<HTMLElement | null> }) {
  const [lit, setLit] = useState(false);
  const draw = useRef<() => void>(() => {});
  const read = useRef(moment);

  useEffect(() => {
    const el = canvas.current!;
    const paint = daylight(el);
    if (!paint) return;
    let boxes: Partial<Record<"photo" | "page" | "calm", Box>> = {};
    let fade = 1;
    draw.current = () => boxes.photo && paint({ ...read.current(), photo: boxes.photo, page: boxes.page, calm: boxes.calm, fade });
    const measure = () => {
      const base = el.getBoundingClientRect();
      const box = (r?: RefObject<HTMLElement | null>) => {
        if (!r) return;
        const b = r.current!.getBoundingClientRect();
        return { x: b.x - base.x, y: b.y - base.y, w: b.width, h: b.height };
      };
      boxes = { photo: box(photo), page: box(page), calm: box(calm) };
      draw.current();
    };
    // In light mode the page around the room is white, so the wall runs to its edge.
    const theme = () => {
      fade = document.documentElement.classList.contains("dark") ? 1 : 0;
      draw.current();
    };
    theme();
    measure();
    setLit(true);
    const lost = () => setLit(false);
    el.addEventListener("webglcontextlost", lost);
    const sizes = new ResizeObserver(measure);
    for (const r of [room, photo, page, calm]) if (r) sizes.observe(r.current!);
    const themes = new MutationObserver(theme);
    themes.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => {
      el.removeEventListener("webglcontextlost", lost);
      sizes.disconnect();
      themes.disconnect();
      draw.current = () => {};
    };
  }, [room, canvas, photo, page, calm]);

  return { lit, draw };
}

// The headline with the visitor's own deadline. It is the draft that takes 24 hours, never the finished site.
export function Deadline({ title, now }: { title: string; now?: Date }) {
  const name = tidy(useTypedName());
  return (
    <h2 className="text-balance text-[36px] leading-[42px] tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-[48px] sm:leading-[54px]">
      {name && title === PLAIN ? `Start ${name}’s website` : title}
      <span className="block text-body">Your homepage draft by {now ? `${clock(now)} tomorrow` : "tomorrow"}</span>
    </h2>
  );
}

export function Actions() {
  return (
    <div className="w-full shrink-0 sm:max-w-[300px]">
      <div className="grid gap-3">
        <Button href="/start" arrow className="w-full">
          Build my website
        </Button>
        <Button href={contact.calUrl} variant="secondary" className="w-full">
          Book a 15-minute call
        </Button>
      </div>
      <p className="mt-4 text-[14px] leading-5 text-body">
        From {price(quoted.website)}. Pay half to start.
        <br />
        The 24 hours run from then.
      </p>
    </div>
  );
}
