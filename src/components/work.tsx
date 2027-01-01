"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Floor, Grow } from "@/components/floor";
import { HEAD, WRAP } from "@/components/ui";
import { caseStudies, comingSoon } from "@/content/site";
import { PlayIcon } from "./play-icon";
import { Hero, isStill, play, type Site } from "./site-screen";

const FRAME = "relative block w-full overflow-clip shadow-[0_30px_80px_rgb(0_0_0/0.35)]";

// A live website's opening screen, whole, on a computer.
function Computer({ site: c, className = "", sizes = "(min-width: 1024px) 70vw, 95vw" }: { site: Site; className?: string; sizes?: string }) {
  return (
    <span className={`${FRAME} aspect-[16/10] rounded-lg ring-1 ring-black/10 lg:rounded-2xl ${className}`}>
      <Hero src={`/work/${c.shot}`} film={c.film} drift={c.drift} w={1920} h={1200} sizes={sizes} alt={`${c.name} homepage`} />
    </span>
  );
}

// The same website on a phone.
function Phone({ site: c, className = "" }: { site: Site; className?: string }) {
  return (
    <span className={`${FRAME} rounded-[clamp(18px,3vw,40px)] bg-black p-[clamp(3px,0.4vw,6px)] ring-1 ring-white/30 ${className}`}>
      {c.film ? (
        <span className="relative block aspect-[692/1498] overflow-clip rounded-[clamp(15px,2.6vw,34px)]">
          <Hero src={`/work/${c.shot}-mobile`} film={c.film} drift={c.drift} w={692} h={1498} sizes="(min-width: 640px) 360px, 70vw" alt={`${c.name} on a phone`} />
        </span>
      ) : (
        <Image src={`/work/${c.shot}-mobile.webp`} alt={`${c.name} on a phone`} width={692} height={1498} sizes="(min-width: 640px) 360px, 70vw" className="block h-auto w-full max-w-none rounded-[clamp(15px,2.6vw,34px)]" />
      )}
    </span>
  );
}

// Each website has its own floor, in a color of its own, and its own way of standing on it.
const look: Record<string, { color?: string; light?: boolean; how: "full" | "left" | "right" | "center" | "phone" }> = {
  "london-grooming": { how: "full" },
  hackhouse: { color: "#17263a", how: "left" },
  informativ: { color: "#dfe6f3", light: true, how: "center" },
  richardknightuk: { color: "#ece7d6", light: true, how: "left" },
  theprivateclubs: { color: "#9fc0da", light: true, how: "center" },
  "creator-brands": { color: "#e07a5f", light: true, how: "phone" },
};

function Words({ site: c, playing, toggle, center }: { site: Site; playing: boolean; toggle: () => void; center?: boolean }) {
  return (
    <div className={center ? "mx-auto text-center" : ""}>
      <h2 className={`${HEAD} text-balance`}>{c.name}</h2>
      <p className={`mt-4 max-w-[34ch] text-[17px] leading-7 lg:text-[20px] ${center ? "mx-auto" : ""}`}>
        {c.line}
        {c.own && " My own product."}
      </p>
      <p className="mt-2 text-[16px] leading-6 text-ink/80">{c.part.join(", ")}</p>
      <p className={`mt-3 flex flex-wrap items-center gap-2 ${center ? "justify-center" : ""}`}>
        {c.soon ? (
          <span className="inline-flex h-11 items-center text-[16px]">Not live yet</span>
        ) : (
          <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 text-[16px] underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
            {c.domain} <span aria-hidden="true">↗</span>
          </a>
        )}
        <a href={`/work/${c.slug}`} className="ml-3 inline-flex h-11 items-center text-[16px] underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
          How it&apos;s made<span className="sr-only">: {c.name}</span>
        </a>
        <button type="button" onClick={toggle} aria-label={playing ? `Pause ${c.name}` : `Play ${c.name}`} className="flex h-11 w-11 items-center justify-center motion-reduce:hidden">
          <PlayIcon playing={playing} />
        </button>
      </p>
    </div>
  );
}

function SiteFloor({ site: c }: { site: Site }) {
  const { color, light, how } = look[c.shot] ?? { how: "center" as const };
  const box = useRef<HTMLDivElement>(null);
  const anims = useRef<Animation[]>([]);
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  // Its opening screen plays once while it's in view, and rests on a whole picture.
  useEffect(() => {
    if (isStill()) return;
    if (seen && playing && !anims.current.length) anims.current = play(box.current!);
    anims.current.forEach((a) => (seen && playing ? a.play() : a.pause()));
  }, [seen, playing]);

  const words = <Words site={c} playing={playing} toggle={() => setPlaying(!playing)} center={how === "center"} />;
  return (
    <Floor id={c.slug} tone={light ? "paper" : color ? "set" : "night"} color={color} flush>
      <div ref={box}>
        {how === "full" && (
          <>
            <span className="relative block aspect-[16/10] overflow-clip max-sm:hidden">
              <Hero src={`/work/${c.shot}`} film={c.film} drift={c.drift} w={1920} h={1200} sizes="100vw" alt={`${c.name} homepage`} eager />
            </span>
            <span className="relative block aspect-[692/1498] overflow-clip sm:hidden">
              <Hero src={`/work/${c.shot}-mobile`} film={c.film} w={692} h={1498} sizes="100vw" alt={`${c.name} on a phone`} />
            </span>
            <div className={`${WRAP} pb-24 pt-10 lg:pb-32 lg:pt-14`}>{words}</div>
          </>
        )}
        {how === "left" && (
          <div className="grid items-center gap-12 pb-24 pt-12 lg:min-h-[min(100svh,1000px)] lg:grid-cols-[1.9fr_1fr] lg:gap-20 lg:py-24">
            <Grow className="relative pl-5 pr-[17%] sm:pl-10 lg:pl-12 lg:pr-[9%]">
              <Computer site={c} />
              <Phone site={c} className="!absolute -bottom-[14%] right-[4%] !w-[24%] lg:right-0 lg:!w-[19%]" />
            </Grow>
            <div className="mt-6 px-5 sm:px-10 lg:mt-0 lg:pl-0 lg:pr-12">{words}</div>
          </div>
        )}
        {how === "right" && (
          <div className={`${WRAP} grid items-center gap-12 pb-24 pt-20 lg:min-h-[min(100svh,1000px)] lg:grid-cols-[1fr_1.7fr] lg:gap-20 lg:py-24`}>
            {words}
            <Grow className="max-sm:mx-auto max-sm:w-[68%]">
              <Computer site={c} className="max-sm:hidden" />
              <Phone site={c} className="sm:hidden" />
            </Grow>
          </div>
        )}
        {how === "center" && (
          <div className="pb-14 pt-20 lg:pb-20 lg:pt-28">
            <div className={WRAP}>{words}</div>
            <Grow className="mx-auto mt-10 w-[calc(100%-24px)] max-w-[1500px] lg:mt-14 lg:w-[min(calc(100%-96px),calc((100svh-120px)*1.6))]">
              <Computer site={c} sizes="100vw" />
            </Grow>
          </div>
        )}
        {how === "phone" && (
          <div className={`${WRAP} grid items-center gap-12 pb-24 pt-20 sm:grid-cols-2 lg:min-h-[min(100svh,1000px)] lg:gap-20 lg:py-24`}>
            <Grow className="mx-auto w-[68%] max-sm:order-2 sm:w-full sm:max-w-[min(360px,calc((100svh-160px)*0.462))]">
              <Phone site={c} />
            </Grow>
            {words}
          </div>
        )}
      </div>
    </Floor>
  );
}

// Every website, one to a screen, then what's next.
export function Sites() {
  return caseStudies.map((c) => <SiteFloor key={c.url} site={c} />);
}

export function Next() {
  return (
    <p className="text-[17px] leading-7 text-muted">
      Coming soon: <span className="text-ink">{comingSoon.join(", ")}</span>
    </p>
  );
}
