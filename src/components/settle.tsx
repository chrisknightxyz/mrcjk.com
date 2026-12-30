import { BookedWith } from "@/components/booked-with";
import { Moving } from "@/components/moving";

// The closing picture: customers' questions drift in the dark, then settle one by one into a booking.
// Place: across as a share of the free width, so no words are ever cut, and down from the middle in px. The last four are left out on a phone.
const asks: [string, number, number, boolean?][] = [
  ["Where's good for brunch?", 10, -128],
  ["Who can fix a burst pipe tonight?", 84, -168],
  ["Best facial near me", 92, 78],
  ["Which dentist takes new patients?", 18, 140],
  ["Who delivers flowers today?", 78, 170],
  ["Is there a gym for beginners?", 15, -40, true],
  ["Who sells homes here?", 96, -56, true],
  ["Where should we stay?", 4, 62, true],
  ["Can I get a table for four?", 52, -112, true],
];

export function Settle() {
  return (
    <Moving className="mt-4">
      <div role="img" aria-label="Example: questions people ask Google and AI assistants turn into a booking" className="relative h-[440px] overflow-hidden [container-type:inline-size] lg:h-[480px]">
        <div aria-hidden="true">
          {asks.map(([q, x, y, wide], i) => (
            <span key={q} className={`absolute ${wide ? "max-lg:hidden" : ""}`} style={{ left: `${x}%`, top: `calc(50% + ${y}px)`, transform: `translate(${-x}%, -50%)` }}>
              <span className="settle block w-max text-[14px] leading-5 text-muted lg:text-[20px] lg:leading-7" style={{ "--x": `calc(${(50 - x) / 100} * (100cqw - 100%))`, "--y": `${-y}px`, animationDelay: `${i * 0.35 - 9}s` } as React.CSSProperties}>
                {q}
              </span>
            </span>
          ))}
          <div className="booked absolute inset-0 bg-[radial-gradient(min(260px,50cqw)_200px_at_50%_50%,rgb(var(--ink)/0.13),transparent)]" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="booked flex w-max max-w-[min(420px,88cqw)] items-center gap-3.5 rounded-2xl bg-ink py-4 pl-4 pr-6 text-canvas">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas text-ink">
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m3 8.5 3.2 3L13 4.5" />
                </svg>
              </span>
              <span className="text-[17px] leading-6">
                <BookedWith />
                <span className="block text-[14px] leading-5 opacity-70">Saturday, 10:30 AM</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </Moving>
  );
}
