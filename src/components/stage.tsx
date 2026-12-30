import { Reveal } from "@/components/reveal";

// A finished picture drawn on an artboard 640px wide and scaled as one piece, so it looks the same at every size.
// It says "Example" under it, unless the page already does (`plain`). Text in it is at least 22px, which stays above 11px on a phone. What's inside arrives once it's on screen.
export function Stage({ plain, label, height = 640, ground, className = "", children }: { plain?: boolean; label: string; height?: number; ground: string; className?: string; children: React.ReactNode }) {
  return (
    <Reveal data-main="" className={`w-full ${className}`}>
      <div data-stage="" role="img" aria-label={`Example: ${label}`} className="group/stage relative w-full overflow-hidden rounded-xl shadow-[-1px_-1px_0_rgb(var(--ink)/0.35)] [container-type:inline-size]" style={{ aspectRatio: `640 / ${height}` }}>
        <div aria-hidden="true" className="absolute left-0 top-0 w-[640px] origin-top-left overflow-hidden [transform:scale(tan(atan2(100cqw,640px)))]" style={{ height, background: ground }}>
          {children}
        </div>
      </div>
      {!plain && <p className="mt-2 text-[13px] leading-5 text-muted">Example</p>}
    </Reveal>
  );
}

// One part of a picture, arriving in turn. `at` is when it happens again, in seconds, each time the picture tells its story
// (turns.tsx): it appears, or lands like a stamp, or is typed.
export const In = ({ i = 0, at, how = "act", className = "", children, style }: { i?: number; at?: number; how?: "act" | "land" | "typed"; className?: string; children?: React.ReactNode; style?: React.CSSProperties }) => (
  <div className={`arrive absolute ${at === undefined ? "" : how} ${className}`} style={{ ...style, animationDelay: `calc(var(--late, 0ms) + ${160 + i * 90}ms), ${at ?? 0}s` }}>
    {children}
  </div>
);
export const LIT = "shadow-[-1px_-1px_0_rgb(255_255_255/0.7),0_34px_56px_-18px_rgb(0_0_0/0.55)]";
