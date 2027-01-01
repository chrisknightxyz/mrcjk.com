import { useEffect, useRef, type DependencyList, type RefObject } from "react";

// Bundles of thin lines drawn on one canvas behind real text: each line draws from its start to its end, then small bright
// pieces keep travelling along it. Used by the pictures that show one thing leading to another.
export type Point = [number, number];
export type Path = { pts: number[]; len: number[]; total: number };
export type Line = Path & { start: number; seed: number; quiet?: boolean };
export type Rect = { l: number; r: number; t: number; b: number; x: number; y: number };

export const ease = (v: number) => ((x) => 1 - (1 - x) ** 3)(Math.min(1, Math.max(0, v)));

export function measured(pts: number[]): Path {
  const len = [0];
  for (let i = 2; i < pts.length; i += 2) len.push(len[len.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
  return { pts, len, total: len[len.length - 1] };
}
export function bezier(p: Point, c: Point, d: Point, q: Point): Path {
  const pts: number[] = [];
  for (let i = 0; i <= 44; i++) {
    const u = i / 44, v = 1 - u;
    pts.push(...[0, 1].map((k) => v ** 3 * p[k] + 3 * v * v * u * c[k] + 3 * v * u * u * d[k] + u ** 3 * q[k]));
  }
  return measured(pts);
}

// The piece of a line between two distances along it.
export function part(g: CanvasRenderingContext2D, s: Path, a: number, b: number) {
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
}

const DRAW = 0.9; // seconds for a line to reach its end

// Keeps a canvas the size of its box and draws `plan`'s lines on it. Setting `time.current` to 0 draws them again.
export function useStrands(box: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>, plan: (rect: (selector: string) => Rect | undefined, width: number) => Line[], { color, playing, seen }: { color?: string; playing: boolean; seen: boolean }, deps: DependencyList) {
  const time = useRef(99);
  useEffect(() => {
    const el = box.current!;
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    let lines: Line[] = [];
    let raf = 0;
    let last = 0;
    const draw = (still: boolean) => {
      g.clearRect(0, 0, cv.width, cv.height);
      g.lineCap = "round";
      g.strokeStyle = color ?? `rgb(${getComputedStyle(el).getPropertyValue("--blue").trim().replace(/ /g, ",")})`;
      for (const s of lines) {
        const head = ease((time.current - s.start) / DRAW) * s.total;
        if (head <= 0) continue;
        g.lineWidth = 1;
        g.globalAlpha = s.quiet ? 0.3 : 0.55;
        part(g, s, 0, head);
        if (s.quiet) continue;
        g.lineWidth = 2;
        g.globalAlpha = 1;
        if (head < s.total) part(g, s, Math.max(0, head - 30), head);
        else if (!still) {
          const q = ((time.current * 0.3 + s.seed * 0.37) % 1.6) * (s.total + 24);
          part(g, s, Math.max(0, q - 24), Math.min(s.total, q));
        }
      }
    };
    const settle = () => {
      const o = el.getBoundingClientRect();
      const dpr = Math.min(2, devicePixelRatio);
      cv.width = o.width * dpr;
      cv.height = o.height * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      lines = plan((selector) => {
        const b = [...el.querySelectorAll(selector)].map((e) => e.getBoundingClientRect()).find((b) => b.width);
        return b && { l: b.left - o.left, r: b.right - o.left, t: b.top - o.top, b: b.bottom - o.top, x: (b.left + b.right) / 2 - o.left, y: (b.top + b.bottom) / 2 - o.top };
      }, o.width);
      draw(!playing);
    };
    const step = (now: number) => {
      time.current += Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      draw(false);
      raf = requestAnimationFrame(step);
    };
    settle();
    const ro = new ResizeObserver(settle);
    ro.observe(el);
    document.fonts.ready.then(settle);
    if (playing && seen) raf = requestAnimationFrame(step);
    return () => (cancelAnimationFrame(raf), ro.disconnect());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `plan` reads only what's in deps
  }, [playing, seen, color, ...deps]);
  return time;
}

// Whether a picture is on screen and should move: still for reduced motion, and off screen.
export const watch = (el: Element, tell: (on: boolean) => void, threshold = 0.3) => {
  const io = new IntersectionObserver(([e]) => tell(e.isIntersecting), { threshold });
  io.observe(el);
  return () => io.disconnect();
};
