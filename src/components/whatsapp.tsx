"use client";

import { useEffect, useRef, useState } from "react";
import { contact } from "@/content/site";

// Chat with Chris on WhatsApp, bottom right on every page. It steps aside while a main button or picture (`data-main`), the large words or anything to press in the footer, or whatever the keyboard is on, is under it.
// It also leaves on the way down the page, so it never covers what is being read, and returns on the way up.
export function WhatsApp() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [aside, setAside] = useState(false);

  useEffect(() => {
    let frame = 0;
    let last = scrollY;
    let away = false;
    const check = () => {
      frame = 0;
      const me = ref.current!.getBoundingClientRect();
      if (Math.abs(scrollY - last) > 4 || scrollY < 80) {
        away = scrollY > last && scrollY >= 80;
        last = scrollY;
      }
      setAside(
        away ||
          [...document.querySelectorAll("main [data-main], footer :is(a, button, [data-main]), :is(main, footer) :focus-visible")].some((el) => {
          const b = el.getBoundingClientRect();
          return b.width > 0 && b.right > me.left - 8 && b.left < me.right && b.bottom > me.top - 8 && b.top < me.bottom + 8;
        }),
      );
    };
    const soon = () => (frame ||= requestAnimationFrame(check));
    soon();
    const on = ["scroll", "resize", "click", "focusin"] as const;
    on.forEach((e) => addEventListener(e, soon, { passive: true }));
    const grown = new ResizeObserver(soon); // The order steps arrive after the page does.
    grown.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      grown.disconnect();
      on.forEach((e) => removeEventListener(e, soon));
    };
  }, []);

  return (
    <a
      ref={ref}
      href={`https://wa.me/${contact.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`whatsapp fixed bottom-4 right-5 z-20 flex h-16 w-16 items-center justify-center gap-3 rounded-full bg-surface text-[16px] text-ink shadow-[0_10px_40px_rgb(0_0_0/0.35)] ring-1 ring-inset ring-ink/10 transition hover:bg-line lg:bottom-5 lg:h-14 lg:w-auto lg:pl-4 lg:pr-5 ${aside ? "invisible opacity-0" : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logos/whatsapp.svg" alt="" className="h-7 w-7" />
      <span className="max-lg:hidden">Chat on WhatsApp</span>
    </a>
  );
}
