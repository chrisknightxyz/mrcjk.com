import { Moving } from "@/components/moving";

// The closing picture: customers' questions drift in the dark, then settle one by one into a booking.
// Place, from the middle: across in % of the width, down in px. The last four are left out on a phone.
const asks: [string, number, number, boolean?][] = [
  ["Where's good for brunch?", -30, -128],
  ["Who can fix a burst pipe tonight?", 24, -168],
  ["Best facial near me", 33, 78],
  ["Which dentist takes new patients?", -20, 140],
  ["Who delivers flowers today?", 20, 170],
  ["Is there a gym for beginners?", -27, -40, true],
  ["Who sells homes here?", 40, -56, true],
  ["Where should we stay?", -40, 62, true],
  ["Can I get a table for four?", 2, -112, true],
];

export function Settle() {
  return (
    <Moving className="mt-4">
      <div role="img" aria-label="Example: questions people ask Google and AI assistants turn into a booking" className="relative h-[440px] overflow-hidden lg:h-[480px]">
        <div aria-hidden="true">
          {asks.map(([q, x, y, wide], i) => (
            <span key={q} className={`absolute left-1/2 top-1/2 ${wide ? "max-lg:hidden" : ""}`} style={{ transform: `translate(calc(${x} * min(1280px, 100vw - 40px) / 100), ${y}px)` }}>
              <span className="settle block w-max -translate-x-1/2 -translate-y-1/2 text-[14px] leading-5 text-muted lg:text-[20px] lg:leading-7" style={{ "--x": `calc(${-x} * min(1280px, 100vw - 40px) / 100)`, "--y": `${-y}px`, animationDelay: `${i * 0.35 - 9}s` } as React.CSSProperties}>
                {q}
              </span>
            </span>
          ))}
          <div className="booked absolute inset-0 bg-[radial-gradient(260px_200px_at_50%_50%,rgb(var(--ink)/0.13),transparent)]" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="booked flex w-max items-center gap-3.5 rounded-2xl bg-ink py-4 pl-4 pr-6 text-canvas">
              <span className="flex size-10 items-center justify-center rounded-full bg-canvas text-ink">
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m3 8.5 3.2 3L13 4.5" />
                </svg>
              </span>
              <span className="text-[17px] leading-6">
                Booked
                <span className="block text-[14px] leading-5 opacity-70">Saturday, 10:30 AM</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </Moving>
  );
}
