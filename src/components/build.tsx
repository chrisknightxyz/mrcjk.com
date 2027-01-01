"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { Pause } from "@/components/flow";
import { HEAD, WRAP } from "@/components/ui";
import { pillars, quoted, scopeNote, services } from "@/content/site";
import { price } from "@/lib/currency";
import { setTypedName, tidy, useTypedName } from "@/lib/typed-name";
import { isStill } from "./site-screen";
import "./build.css";

// Build, explained by showing it. The four answers every customer gives (the brief on /brief) run along lines and become
// the parts of a website. It fills with color, someone taps its button, and customers run out the other side.
// The name can be typed: it lands on the website. The lines are drawn on a canvas; everything to read is real text.
type Kind = { kind: string; photo: string; name: string; does: string; goal: string; go: string; big: string; line: string; css: Record<string, string>; outs: [string, string][] };
const pages = ["Home", "Prices", "About"];
const kinds: Kind[] = [
  {
    kind: "Restaurant", photo: "restaurant", name: "Your Diner", does: "Brunch in Charleston", goal: "Book a table", go: "Book a table", big: "Brunch, all weekend", line: "#d92b1c",
    css: { "--bg": "#ffc52e", "--fg": "#3a1208", "--go": "#d92b1c", "--go-ink": "#fff", "--name": "400 1em 'Ex Chango'", "--big": "400 1em 'Ex Chango'", "--size": "11.4" },
    outs: [["Table for four", "Saturday, 10:30 AM"], ["Table for two", "Sunday, 11:15 AM"], ["Party of twelve", "Friday, 7:00 PM"]],
  },
  {
    kind: "Home services", photo: "home", name: "Your Plumbing Co.", does: "Plumbing in Austin", goal: "Call me", go: "Call 512-555-0142", big: "Burst pipe? On our way", line: "#1650e6",
    css: { "--bg": "#1650e6", "--fg": "#fff", "--go": "#ffc800", "--go-ink": "#071a4d", "--name": "800 1em 'Ex Anybody'", "--big": "900 1em 'Ex Anybody'", "--size": "13.2", "--stretch": "75%", "--case": "uppercase" },
    outs: [["Burst pipe", "Tonight, 8:45 PM"], ["Water heater", "Tomorrow, 9:00 AM"], ["Blocked drain", "Thursday, 2:30 PM"]],
  },
  {
    kind: "Shop", photo: "shop", name: "Your Flower Shop", does: "Flowers in Chicago", goal: "Buy online", go: "Shop bouquets", big: "Flowers today, by five", line: "#c22a68",
    css: { "--bg": "#fbe9ef", "--fg": "#47061f", "--go": "#47061f", "--go-ink": "#fff", "--name": "400 1em 'Ex Gloock'", "--big": "400 1em 'Ex Gloock'", "--size": "13.4" },
    outs: [["Tulips, $54", "Today by 5 PM"], ["Peonies, $88", "Today by 5 PM"], ["Weekly bunch, $40", "Every Friday"]],
  },
];

const also = { discover: "Found on Google, Maps and AI", grow: "Jobs that run by themselves" };

// When each thing happens, in seconds.
const ASK = [0.2, 0.7, 1.2, 1.7];
const LAND = 1.25; // from an answer to its place on the page
const COLOR = 4.1;
const TAP = 5.4;
const OUT = [6.5, 7.5, 8.5];
const END = 13;
const events: [string, number][] = [
  ...ASK.flatMap((s, i): [string, number][] => [[`a${i}`, s], [`p${i}`, s + LAND]]),
  ["color", COLOR], ["tap", TAP], ...OUT.map((s, i): [string, number] => [`o${i}`, s]),
];
const at = (t: number) => events.filter(([, s]) => t >= s).map(([n]) => n).join(" ");
const GREEN = "#0a8f4f";

type Strand = { pts: number[]; len: number[]; total: number; edge: number; start: number; seed: number; out: boolean };
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

// A curve from one point to another, then straight on. `down` runs top to bottom (phones), otherwise left to right.
function strand(a: number[], b: number[], c: number[], down: boolean, first: "curve" | "straight"): Pick<Strand, "pts" | "len" | "total" | "edge"> {
  const pts: number[] = [];
  const curve = (p: number[], q: number[]) => {
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, v = 1 - u;
      const m = down ? [[p[0], (p[1] + q[1]) / 2], [q[0], (p[1] + q[1]) / 2]] : [[(p[0] + q[0]) / 2, p[1]], [(p[0] + q[0]) / 2, q[1]]];
      pts.push(...[0, 1].map((k) => v ** 3 * p[k] + 3 * v * v * u * m[0][k] + 3 * v * u * u * m[1][k] + u ** 3 * q[k]));
    }
  };
  if (first === "straight") pts.push(...a);
  curve(first === "curve" ? a : b, first === "curve" ? b : c);
  if (first === "curve") pts.push(...c);
  const len = [0];
  for (let i = 2; i < pts.length; i += 2) len.push(len[len.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
  return { pts, len, total: len[len.length - 1], edge: first === "curve" ? len[36] : len[1] };
}

export function Build() {
  const typed = useTypedName();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(END);
  const [which, setWhich] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const k = kinds[which];
  const name = tidy(typed) || k.name;

  useEffect(() => {
    const el = box.current!;
    if (!isStill()) {
      setPlaying(true);
      time.current = 0;
      el.dataset.on = "";
    }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current!;
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    let strands: Strand[] = [];
    let dots: [number, number, number, boolean][] = [];
    let raf = 0;
    let last = 0;

    const measure = () => {
      const o = el.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio);
      cv.width = o.width * dpr;
      cv.height = o.height * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = (e: Element) => {
        const b = e.getBoundingClientRect();
        return { l: b.left - o.left, r: b.right - o.left, t: b.top - o.top, b: b.bottom - o.top };
      };
      const down = !matchMedia("(min-width: 1100px)").matches;
      const page = r(el.querySelector(".weave-page")!);
      const go = r(el.querySelector(".weave-go")!);
      strands = [];
      dots = [];
      el.querySelectorAll(".weave-ask").forEach((a, i) => {
        const s = r(a);
        const to = r(el.querySelector(`.p${i}`)!);
        // On a phone the top two run behind the bottom two, so no line crosses a word.
        const from = down ? [(s.l + s.r) / 2, s.b] : [s.r, s.b];
        if (!down || i > 1) dots.push([from[0], from[1], ASK[i], false]);
        const n = [5, 5, 11, 6][i];
        for (let j = 0; j < n; j++) {
          const u = j / (n - 1);
          const pad = 3;
          const path = down
            ? ((x) => strand(from, [x, page.t], [x, to.b - pad], true, "curve"))(to.l + pad + (to.r - to.l - 2 * pad) * u)
            : ((y) => strand(from, [page.l, y], [to.r, y], false, "curve"))(to.t + pad + (to.b - to.t - 2 * pad) * u);
          strands.push({ ...path, start: ASK[i] + 0.25, seed: (i * 7 + j * 3.7) % 5, out: false });
        }
      });
      const outs = [...el.querySelectorAll(".weave-out")];
      outs.forEach((e, i) => {
        const s = r(e);
        if (down && i) return;
        const to = down ? [(s.l + s.r) / 2, s.t] : [s.l, s.t + 14];
        dots.push([to[0], to[1], OUT[i], true]);
        const n = down ? 12 : 8;
        for (let j = 0; j < n; j++) {
          const u = j / (n - 1);
          const path = down
            ? ((x) => strand([x, go.b], [x, page.b], to, true, "straight"))(go.l + 22 + (go.r - go.l - 44) * u)
            : ((y) => strand([go.r, y], [page.r, y], to, false, "straight"))(go.t + 8 + (go.b - go.t - 16) * ((i * n + j) / (outs.length * n - 1)));
          strands.push({ ...path, start: OUT[i] - 0.95, seed: (i * 5 + j * 2.3) % 4, out: true });
        }
      });
    };

    const part = (s: Strand, a: number, b: number) => {
      if (b <= a) return;
      g.beginPath();
      let open = false;
      for (let i = 1; i < s.len.length; i++) {
        const [l0, l1] = [s.len[i - 1], s.len[i]];
        if (l1 < a || l0 > b) continue;
        const p = (l: number) => {
          const f = l1 > l0 ? (l - l0) / (l1 - l0) : 0;
          return [s.pts[2 * i - 2] + (s.pts[2 * i] - s.pts[2 * i - 2]) * f, s.pts[2 * i - 1] + (s.pts[2 * i + 1] - s.pts[2 * i - 1]) * f] as const;
        };
        if (!open) g.moveTo(...p(Math.max(a, l0)));
        open = true;
        g.lineTo(...p(Math.min(b, l1)));
      }
      g.stroke();
    };

    const draw = (t: number, still: boolean) => {
      g.clearRect(0, 0, cv.width, cv.height);
      g.lineCap = "round";
      for (const s of strands) {
        const head = ease((t - s.start) / (LAND - 0.1)) * s.total;
        if (head <= 0) continue;
        g.strokeStyle = s.out ? GREEN : k.line;
        // Over the page a line shows only while it's making its part; outside, it stays.
        const inner = s.out ? [0, s.edge] : [s.edge, s.total];
        const outer = s.out ? [s.edge, s.total] : [0, s.edge];
        const gone = s.out ? 1 : 1 - Math.min(1, Math.max(0, (t - s.start - LAND + 0.1) / 0.5));
        g.lineWidth = 1;
        g.globalAlpha = 0.5;
        part(s, outer[0], Math.min(head, outer[1]));
        if (!s.out && gone > 0) {
          g.globalAlpha = 0.75 * gone;
          part(s, inner[0], Math.min(head, inner[1]));
        }
        // The bright end of a line on its way, then small pieces that keep travelling.
        g.lineWidth = 2;
        g.globalAlpha = 1;
        if (head < s.total) part(s, Math.max(s.out ? s.edge : 0, head - 26), head);
        else if (!still) {
          const span = outer[1] - outer[0];
          const q = ((t * 0.34 + s.seed * 0.37) % 1.7) * (span + 20);
          part(s, Math.max(outer[0], outer[0] + q - 20), Math.min(outer[1], outer[0] + q));
        }
      }
      for (const [x, y, s, out] of dots) {
        const f = Math.min(1, Math.max(0, (t - s + 0.1) / 0.3));
        if (!f) continue;
        g.globalAlpha = 1;
        g.fillStyle = "#f5f5f7";
        g.strokeStyle = g.fillStyle;
        g.beginPath();
        g.arc(x, y, 6.5 * f, 0, 7);
        g.fill();
        g.fillStyle = out ? GREEN : k.line;
        g.beginPath();
        g.arc(x, y, 3.5 * f, 0, 7);
        g.fill();
      }
    };

    const step = (now: number) => {
      time.current += Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      const on = at(time.current);
      if (el.dataset.on !== on) el.dataset.on = on;
      draw(time.current, false);
      if (time.current > END && !chosen && !el.contains(document.activeElement)) {
        time.current = 0;
        setWhich((which + 1) % kinds.length);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    const settle = () => (measure(), draw(time.current, !playing));
    settle();
    const ro = new ResizeObserver(settle);
    ro.observe(el);
    document.fonts.ready.then(settle);
    if (playing && seen) raf = requestAnimationFrame(step);
    return () => (cancelAnimationFrame(raf), ro.disconnect());
  }, [which, playing, seen, chosen, k.line]);

  const pick = (i: number) => {
    setChosen(true);
    time.current = isStill() ? END : 0;
    if (!isStill()) setPlaying(true);
    // Pressing the one that's showing plays it again.
    if (i === which) setSeen(true);
    else setWhich(i);
  };

  return (
    <div className={WRAP}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 className={HEAD}>
          Answer four questions <span className="block text-muted">Get a website</span>
        </h2>
        <div className="flex w-full items-center gap-2 lg:w-auto" role="group" aria-label="Example business">
          {kinds.map((x, i) => (
            <button key={x.kind} type="button" aria-pressed={i === which} onClick={() => pick(i)} className={`h-11 whitespace-nowrap rounded-full px-4 text-[14px] transition max-[359px]:px-3 duration-150 ${i === which ? "bg-ink text-canvas" : "bg-ink/[0.06] hover:bg-ink/10"}`}>
              {x.kind}
            </button>
          ))}
          <span className="ml-auto motion-reduce:hidden lg:ml-2">
            <Pause playing={playing} onChange={setPlaying} what="the example" />
          </span>
        </div>
      </div>

      <div ref={box} className="weave mt-7 lg:mt-16" data-on={at(END)} style={k.css as React.CSSProperties}>
        <div className="weave-asks">
          <div className="weave-ask">
            <label htmlFor="build-name">Your business</label>
            <input id="build-name" className="says a0" value={typed} placeholder={k.name} maxLength={24} autoComplete="organization" enterKeyHint="done" onFocus={() => setChosen(true)} onChange={(e) => setTypedName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
          </div>
          {[["Your pages", pages.join(", ")], ["What you do", k.does], ["Visitors should", k.goal]].map(([q, a], i) => (
            <dl key={q} className="weave-ask">
              <dt>{q}</dt>
              <dd className={`says a${i + 1}`}>{a}</dd>
            </dl>
          ))}
        </div>

        <div data-main className="weave-page" role="img" aria-label={`Example website for ${name}: ${k.big}`}>
          <div className="weave-grid" />
          <div className="weave-wash" />
          <div className="weave-photo">
            <Image key={k.photo} src={`/build/${k.photo}.webp`} alt="" fill sizes="(min-width: 1100px) 580px, 92vw" />
          </div>
          <div className="weave-nav">
            <span className="weave-name p0">{name}</span>
            <span className="weave-links p1">
              {pages.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </span>
          </div>
          <p className="weave-big p2">{k.big}</p>
          <span className="weave-go p3">
            {k.go}
            <i />
          </span>
        </div>

        <ul className="weave-outs" aria-label="What comes in">
          {k.outs.map(([what, when], i) => (
            <li key={what} className={`weave-out o${i}`}>
              {what} <span>{when}</span>
            </li>
          ))}
        </ul>
        <canvas ref={canvas} aria-hidden="true" />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 lg:mt-16">
        <p className="text-[24px] leading-8 tracking-[-0.02em]">
          From {price(quoted.website)} <span className="mt-1 block tracking-normal text-[14px] leading-5 text-muted">{scopeNote} Example businesses.</span>
        </p>
        <Button href="/start?pick=website" arrow className="w-full sm:w-auto">
          Build my website
        </Button>
      </div>

      <ul className="mt-12 grid lg:mt-16 lg:grid-cols-2 lg:gap-x-10" aria-label="What else I do">
        {pillars.filter((p) => p.id !== "build").map((p) => (
          <li key={p.id} className="border-t border-ink/10">
            <a href={p.href} className="group flex items-start justify-between gap-4 py-5">
              <span>
                <h3 className="text-[24px] leading-8 tracking-[-0.02em]">
                  {p.title} <span className="text-muted">{p.plain}</span>
                </h3>
                <span className="mt-1 block text-[17px] leading-7">{also[p.id as keyof typeof also]}</span>
                <span className="block text-[17px] leading-7 text-muted">From {price(Math.min(...services.filter((s) => p.sells.includes(s.id) && !s.add).map((s) => s.once ?? s.monthly!)))}</span>
              </span>
              <span aria-hidden="true" className="text-[20px] leading-8 transition group-hover:translate-x-1">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
