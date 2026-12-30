import "./floor.css";

// A section's floor: its own background from edge to edge, with the same space above and below. The next one slides up
// over it. Night is the page's canvas, paper is always light, and a set is one color that runs into its picture.
// Neighbors never share a floor. One point, one picture and one action on each.
export type Tone = "night" | "paper" | "set";

export function Floor({ tone = "night", id, label, color, flush, className = "", children }: { tone?: Tone; id?: string; label?: string; color?: string; flush?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={label} data-floor={tone} className={`floor ${tone === "paper" ? "paper" : tone === "set" ? "dark" : ""} bg-canvas text-ink ${className}`} style={color ? { background: color } : undefined}>
      <div className={flush ? "floor-in" : "floor-in floor-pad"}>{children}</div>
    </section>
  );
}

// A picture that grows into place as it's scrolled to. It is whole and still where the browser can't tie motion to scroll.
export function Grow({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`grow-in ${className}`}>{children}</div>;
}
