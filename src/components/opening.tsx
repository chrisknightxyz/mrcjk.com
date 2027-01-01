"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "@/components/play-icon";
import { caseStudies } from "@/content/site";
import { Hero, isStill, play } from "./site-screen";
import "./opening.css";

const n = caseStudies.length;

// The live websites that finish the opening. They hold in place while the page scrolls, and each comes up over the last,
// one name at a time, in the light of its own colors. A computer shows the computer version, a phone the phone version.
export function Opening() {
  const [want, setWant] = useState(0); // where the scroll is
  const [{ at: active, was }, setShow] = useState({ at: 0, was: 0 }); // the one on screen, and the one before it
  const [quiet, setQuiet] = useState(false); // the caption steps aside while one screen slides over another
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(true);
  const [met, setMet] = useState(1); // how many are on the page
  const track = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const anims = useRef<Animation[]>([]);
  const from = useRef<[number, number] | null>(null);

  // How far the stage holds, or 0 when it doesn't.
  const room = () => Math.max(0, track.current!.offsetHeight - (track.current!.firstElementChild as HTMLElement).offsetHeight);
  useEffect(() => {
    setPlaying(!isStill());
    let frame = 0;
    const read = () => {
      frame = 0;
      const held = room();
      if (held < 10) return;
      const past = 64 - track.current!.getBoundingClientRect().top;
      setWant(Math.min(n - 1, Math.max(0, Math.round((past / held) * (n - 0.4) - 0.3))));
    };
    const soon = () => (frame ||= requestAnimationFrame(read));
    read();
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(track.current!);
    return () => (removeEventListener("scroll", soon), removeEventListener("resize", soon), cancelAnimationFrame(frame), io.disconnect());
  }, []);
  // The first one loads with the page. The rest follow once the page is done, or as soon as the visitor moves.
  useEffect(() => {
    const all = () => setMet(n);
    const on = ["scroll", "pointermove", "touchstart", "keydown"] as const;
    on.forEach((e) => addEventListener(e, all, { once: true, passive: true }));
    let wait: ReturnType<typeof setTimeout>;
    const idle = () => (wait = setTimeout(all, 600));
    if (scrollY > 0) all();
    else if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
    return () => (on.forEach((e) => removeEventListener(e, all)), removeEventListener("load", idle), clearTimeout(wait));
  }, []);
  // A screen only comes up once its pictures are ready to draw. First the caption goes, then the screen comes, then the new name.
  useEffect(() => {
    let off = false;
    let wait: ReturnType<typeof setTimeout>;
    const still = isStill();
    if (want === active) {
      wait = setTimeout(() => setQuiet(false), still ? 0 : 620);
    } else {
      const pics = [...(cards.current[want]?.querySelectorAll("img") ?? [])];
      // The other shape's pictures aren't on screen, so they never hold it up. Nor does a picture that is stuck.
      const shown = pics.filter((p) => p.offsetWidth);
      const late = new Promise((r) => setTimeout(r, 4000));
      if (!pics.length) return setMet(n);
      Promise.race([late, Promise.all(shown.map((p) => p.decode().catch(() => {})))]).then(() => {
        if (off) return;
        setQuiet(!still);
        wait = setTimeout(() => setShow({ at: want, was: active }), still ? 0 : 160);
      });
    }
    return () => ((off = true), clearTimeout(wait));
  }, [want, active, met]);

  const go = (i: number) => {
    const to = (i + n) % n;
    const held = room();
    if (held < 10) return setWant(to);
    scrollTo({ top: track.current!.getBoundingClientRect().top + scrollY - 64 + ((to + 0.3) / (n - 0.4)) * held, behavior: "smooth" });
  };

  const here = active < met;
  // The front one plays its opening screen once, then rests.
  useEffect(() => {
    const card = cards.current[active];
    if (!card || isStill()) return;
    const all = (anims.current = play(card));
    return () => void setTimeout(() => all.forEach((a) => a.cancel()), 900);
  }, [active, here]);
  useEffect(() => {
    anims.current.forEach((a) => (playing && seen ? a.playState !== "finished" && a.play() : a.pause()));
  }, [playing, seen, active, here]);

  const now = caseStudies[active];
  return (
    <section ref={track} id="work" aria-label="Websites I've designed" className="opening">
      <div className="opening-stage">
        {caseStudies.slice(0, met).map((c, i) => (
          // One tiny picture, stretched: the site's own colors as soft light.
          <Image key={c.url} src={`/work/${c.shot}-back${c.film ? 1 : ""}.webp`} alt="" width={16} height={10} sizes="16px" quality={50} data-on={i === active ? "" : undefined} className="opening-glow blur-2xl" />
        ))}
        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(var(--canvas)),rgb(var(--canvas)/0)_22%_70%,rgb(var(--canvas)))]" />
        <div className="opening-grow relative h-full">
          <div
            data-main
            className="opening-screens touch-pan-y"
            onTouchStart={(e) => (from.current = [e.touches[0].clientX, e.touches[0].clientY])}
            onTouchEnd={(e) => {
              if (!from.current) return;
              const [dx, dy] = [e.changedTouches[0].clientX - from.current[0], e.changedTouches[0].clientY - from.current[1]];
              from.current = null;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1));
            }}
          >
            {caseStudies.map((c, i) => (
              <a key={c.url} ref={(el) => void (cards.current[i] = el)} {...(c.soon ? { href: `/work/${c.slug}` } : { href: c.url, target: "_blank", rel: "noopener noreferrer" })} aria-label={`${c.name} homepage`} data-at={i === active ? "now" : i > active ? "next" : "past"} data-moves={i === active || i === was ? "" : undefined} aria-hidden={i !== active} tabIndex={i === active ? undefined : -1} style={{ zIndex: i }}>
                {i < met && (
                  <>
                    <span className="absolute inset-0 block overflow-clip rounded-xl bg-stone shadow-[0_30px_90px_rgb(0_0_0/0.5)] ring-1 ring-white/20 tall:hidden lg:rounded-2xl">
                      <Hero src={`/work/${c.shot}`} film={c.film} drift={c.drift} w={1920} h={1200} sizes="(min-aspect-ratio: 1/1) 90vw, 1px" alt="" eager={i === 0} now />
                    </span>
                    <span className="absolute block overflow-clip bg-neutral-800 p-[3px] shadow-[0_18px_50px_rgb(0_0_0/0.55)] ring-1 ring-white/30 tall:inset-0 tall:rounded-[36px] tall:p-[5px] broad:-bottom-[5%] broad:-right-[12%] broad:aspect-[692/1498] broad:w-[15%] broad:rounded-[clamp(12px,1.8vw,24px)]">
                      <span className="relative block h-full overflow-clip rounded-[inherit] tall:rounded-[31px]">
                        {c.film ? (
                          <Hero src={`/work/${c.shot}-mobile`} film={c.film} drift={c.drift} w={692} h={1498} sizes="(min-aspect-ratio: 1/1) 200px, 75vw" alt="" now />
                        ) : (
                          <Image src={`/work/${c.shot}-mobile.webp`} alt="" width={692} height={1498} sizes="(min-aspect-ratio: 1/1) 200px, 75vw" loading="eager" className="block h-full w-full max-w-none object-cover" />
                        )}
                      </span>
                    </span>
                  </>
                )}
              </a>
            ))}
          </div>
        </div>
        <div className={`absolute inset-x-5 bottom-5 mx-auto flex max-w-[1280px] items-end gap-4 max-sm:tall:flex-col max-sm:tall:items-stretch max-sm:tall:gap-0 lg:inset-x-12 lg:bottom-8 ${quiet ? "opacity-0 transition-opacity duration-150" : "transition-opacity duration-300"}`}>
          <p className="min-w-0 flex-1 text-[17px] leading-6 lg:text-[20px] lg:leading-7" aria-live="off">
            {now.name}
            {/* All in one place, so nothing moves when the words change length. */}
            <span className="grid text-[14px] leading-5 text-body max-[359px]:hidden [@media(max-height:719px)]:tall:hidden lg:text-[16px] lg:leading-6">
              {caseStudies.map((c, i) => (
                <span key={c.url} className={`[grid-area:1/1] ${i === active ? "" : "invisible"}`}>
                  {c.line}
                </span>
              ))}
            </span>
          </p>
          <div data-main className="flex shrink-0 items-center max-sm:tall:-ml-2 max-sm:tall:justify-start">
            {caseStudies.map((c, i) => (
              <button key={c.url} type="button" aria-label={c.name} aria-pressed={i === want} onClick={() => go(i)} className="group flex h-11 w-6 items-center justify-center lg:w-8">
                <span className={`block h-1 rounded-full transition-all duration-300 ${i === active ? "w-5 bg-ink lg:w-7" : "w-2 bg-ink/40 group-hover:bg-ink"}`} />
              </button>
            ))}
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"} className="-mr-3 flex h-11 w-11 items-center justify-center text-ink motion-reduce:hidden">
              <PlayIcon playing={playing} />
            </button>
          </div>
          <span className="flex-1 max-lg:hidden" />
        </div>
      </div>
    </section>
  );
}
