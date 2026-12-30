"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Moving } from "@/components/moving";
import { shots } from "@/content/shots";
import { setPicked, setTypedName, tidy, useTypedName } from "@/lib/typed-name";

// Type a business name and see it on a finished website, on a phone, in a Google result and in an AI answer.
// The websites are real pages (public/e) laid onto pictures of real screens. The name stays in this browser.
type Stop = [page: string, part: string, seconds: number];
type Business = { kind: string; name: string; city: string; page: "flowers" | "plumbing" | "payroll"; wide: Stop[]; tall: Stop[]; ask: string; title: string; text: string; answer: string; action: string };
const businesses: Business[] = [
  {
    kind: "Shop", name: "Your Flower Shop", city: "Chicago", page: "flowers",
    wide: [["home", "", 4], ["home", ".week", 3.5], ["home", ".sub", 3], ["product", "", 3.5]],
    tall: [["product", "", 5], ["done", "", 4.5]],
    ask: "Who delivers flowers in Chicago today?", title: "Tulips, delivered today in Chicago", text: "Cut this morning. Order by 2 PM and they're at the door by five. From $54.",
    answer: "delivers today if you order by 2 PM. Tulips start at $54.", action: "Order flowers",
  },
  {
    kind: "Home services", name: "Your Plumbing Co.", city: "Austin", page: "plumbing",
    wide: [["home", "", 4], ["home", ".wait", 3.5], ["home", ".price", 3.5], ["way", "", 3.5]],
    tall: [["call", "", 6], ["way", "", 5]],
    ask: "Who can fix a burst pipe in Austin tonight?", title: "Burst pipe repair in Austin, day and night", text: "Shut the red valve, then call. A plumber answers. One price before we start.",
    answer: "answers the phone day and night, and a burst pipe is $195.", action: "Call 512-555-0142",
  },
  {
    kind: "Software", name: "Your Software Co.", city: "Portland", page: "payroll",
    wide: [["home", "", 4], ["run", "", 5], ["home", ".lt", 3.5]],
    tall: [["paid", "", 5]],
    ask: "What's the easiest payroll app for a small team?", title: "Payroll for small teams: payday is one button", text: "Pay everyone in one press. Federal, state and city taxes are filed for you.",
    answer: "pays the whole team in one press and files the taxes for you.", action: "Get a demo",
  },
];

export function NameIt() {
  const typed = useTypedName();
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const b = businesses[active];
  const name = tidy(typed);
  const shown = name || b.name;
  const site = `${shown.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "").slice(0, 30) || "yourbusiness"}.com`;

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <label className="block w-full lg:max-w-[560px]">
          <span className="text-[14px] text-muted">Your business name</span>
          <input
            value={typed}
            onChange={(e) => (setTypedName(e.target.value), setPicked(b.page))}
            maxLength={40}
            placeholder={b.name}
            autoComplete="organization"
            enterKeyHint="done"
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className="mt-1 block h-14 w-full rounded-none border-b border-ink/25 bg-transparent text-[24px] tracking-[-0.01em] text-ink outline-none transition placeholder:text-muted focus:border-ink focus-visible:outline-none lg:h-16 lg:text-[36px]"
          />
        </label>
        <div role="group" aria-label="Kind of business" className="flex gap-2 max-sm:grid max-sm:grid-cols-3">
          {businesses.map(({ kind }, i) => (
            <button
              key={kind}
              aria-pressed={i === active}
              onClick={() => (setActive(i), setPicked(businesses[i].page))}
              className={`h-11 whitespace-nowrap rounded-full text-[14px] ring-1 ring-inset transition sm:px-5 sm:text-[16px] ${i === active ? "bg-surface text-ink ring-ink/40" : "text-muted ring-ink/10 hover:text-ink"}`}
            >
              {kind}
            </button>
          ))}
        </div>
      </div>
      <Moving className="mt-4 lg:mt-6">
        {/* The other businesses' pictures load early, so none starts as an empty box. */}
        <div className="hidden" aria-hidden="true">
          {seen && businesses.flatMap(({ page }) => [page, `${page}T`]).flatMap((id) => [shots[id].src, shots[id].front].map((src) => <Image key={src} src={src} alt="" width={10} height={10} sizes={sizes(id)} loading="eager" />))}
        </div>
        <div className="grid gap-3 lg:grid-cols-[2fr_1fr] lg:gap-4">
          <Shot key={`w${active}`} id={b.page} stops={b.wide} name={name} label={`Example website for ${shown} on a computer`} className="max-lg:order-2" onNear={() => setSeen(true)} />
          <Shot key={`t${active}`} id={`${b.page}T`} page={b.page} stops={b.tall} name={name} label={`Example website for ${shown} on a phone`} />
        </div>
      </Moving>
      <p className="mt-6 w-fit rounded-2xl rounded-bl-md bg-surface px-4 py-2.5 text-[16px] leading-6 lg:mt-8 lg:text-[20px] lg:leading-7">{b.ask}</p>
      <div className="mt-3 grid gap-3 lg:mt-4 lg:grid-cols-2 lg:gap-4">
        <Panel what="On Google">
          <p className="truncate text-[14px] leading-5 text-body">{site}</p>
          <p className="mt-1.5 text-[20px] leading-7 text-ink [overflow-wrap:anywhere] lg:text-[24px] lg:leading-8">
            {b.title} | {shown}
          </p>
          <p className="mt-2 text-[16px] leading-6 text-body">{b.text}</p>
        </Panel>
        <Panel what="In an AI answer">
          <p className="text-[20px] leading-7 text-body lg:text-[24px] lg:leading-8">
            <strong className="font-normal text-ink [overflow-wrap:anywhere]">{shown}</strong> {b.answer}
          </p>
          <p className="mt-3 text-[16px] leading-6 text-ink">{b.action}</p>
        </Panel>
      </div>
      <p aria-live="polite" className="sr-only">{name ? `${name} is on the example website, the Google result and the AI answer.` : ""}</p>
    </div>
  );
}

function Panel({ what, children }: { what: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-stone p-5 lg:p-8">
      <p className="flex justify-between text-[13px] text-muted">
        {what}
        <span>Example</span>
      </p>
      <div className="mt-5 lg:mt-6">{children}</div>
    </div>
  );
}

// How a picture is cropped on a phone: closer, so the screen fills the card. Left, top and size, as parts of the card.
// A phone with something beside it moves left, so that stays in view.
const CARD = { wide: 1.3, tall: 0.68 };
function closer({ quad, ratio }: (typeof shots)[string], tall: boolean): Record<string, string> {
  const [xs, ys] = [0, 1].map((i) => quad.map((c) => c[i]));
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const w = tall ? 1.27 : 0.96 / (right - left);
  const h = (w * CARD[tall ? "tall" : "wide"]) / ratio;
  const place = (size: number, middle: number) => `${(Math.min(0, Math.max(1 - size, 0.5 - size * middle)) * 100).toFixed(2)}%`;
  return { "--w": `${(w * 100).toFixed(2)}%`, "--h": `${(h * 100).toFixed(2)}%`, "--x": tall && left < 0.2 ? `${(7 - w * left * 100).toFixed(2)}%` : place(w, (left + right) / 2), "--y": place(h, (top + bottom) / 2) };
}

// A picture of a screen on its set, with the live page fitted to the screen's four corners.
function Shot({ id, page = id, stops, name, label, className = "", onNear }: { id: string; page?: string; stops: Stop[]; name: string; label: string; className?: string; onNear?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  const [big, setBig] = useState(false);
  const s = shots[id];
  const tall = id.endsWith("T");
  const [w, h] = tall ? [390, 844] : [1200, 750];

  useEffect(() => {
    const el = box.current!;
    // On a phone the computer shows the same page with only its big words.
    const fit = new ResizeObserver(() => (setSize([el.clientWidth, el.clientHeight]), setBig(!tall && innerWidth < 640)));
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), onNear?.()), { rootMargin: "300px" });
    fit.observe(el);
    io.observe(el);
    return () => (fit.disconnect(), io.disconnect());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per picture
  }, []);

  // The page says when its fonts are in. Then it gets the name, its stops, and whether to move.
  useEffect(() => {
    const heard = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data.ready) setReady(true);
    };
    addEventListener("message", heard);
    return () => removeEventListener("message", heard);
  }, []);
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ name }, location.origin);
  }, [ready, name]);
  useEffect(() => {
    if (!ready) return;
    const say = (m: object) => frame.current?.contentWindow?.postMessage(m, location.origin);
    const moving = box.current!.closest("[data-moving]");
    const tell = () => say({ play: !!moving?.hasAttribute("data-playing") });
    say({ stops });
    tell();
    const mo = new MutationObserver(tell);
    if (moving) mo.observe(moving, { attributes: true, attributeFilter: ["data-playing"] });
    return () => mo.disconnect();
  }, [ready, stops]);

  return (
    <div
      data-main
      role="img"
      aria-label={label}
      className={`relative overflow-clip rounded-xl bg-stone max-sm:aspect-[var(--card)] sm:aspect-[var(--ratio)] ${className}`}
      style={{ "--ratio": s.ratio, "--card": CARD[tall ? "tall" : "wide"], ...closer(s, tall) } as React.CSSProperties}
    >
      <div ref={box} className="absolute inset-0 max-sm:left-[var(--x)] max-sm:top-[var(--y)] max-sm:h-[var(--h)] max-sm:w-[var(--w)]">
        <Image src={s.src} alt="" fill sizes={sizes(id)} className="object-cover" />
        {near && size[0] > 0 && (
          <iframe
            ref={frame}
            src={`/e/${page}.html?${stops[0][0]}${big ? "&big" : ""}`}
            title={label}
            aria-hidden
            tabIndex={-1}
            width={w}
            height={h}
            className={`pointer-events-none absolute left-0 top-0 max-w-none origin-top-left border-0 transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}
            style={{ transform: onto(bleed(s.quad.map(([x, y]) => [x * size[0], y * size[1]])), w, h), borderRadius: tall ? 50 : 8 }}
          />
        )}
        <Image src={s.front} alt="" fill sizes={sizes(id)} className="pointer-events-none object-cover" />
      </div>
    </div>
  );
}
const sizes = (id: string) => (id.endsWith("T") ? "(min-width: 1024px) 420px, 118vw" : "(min-width: 1024px) 850px, 124vw");

// Corners moved out by a pixel, so the picture underneath never shows as a line along the screen's edge.
const bleed = (q: number[][]) => q.map(([x, y], i) => [x + (i === 0 || i === 3 ? -1 : 1), y + (i < 2 ? -1 : 1)]);

// The CSS matrix that takes a w by h page to four corners: top left, top right, bottom right, bottom left.
function onto([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: number[][], w: number, h: number) {
  const [dx1, dy1, dx2, dy2, sx, sy] = [x1 - x2, y1 - y2, x3 - x2, y3 - y2, x0 - x1 + x2 - x3, y0 - y1 + y2 - y3];
  const d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d;
  const k = (dx1 * sy - sx * dy1) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(9)).join(",")})`;
}
