export function Tick({ on, round }: { on: boolean; round?: boolean }) {
  return (
    <span aria-hidden="true" className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center border transition-colors ${round ? "rounded-full" : "rounded"} ${on ? "border-ink bg-ink text-room" : "border-ink/50"}`}>
      {on && (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
          <path d="m3 8.5 3.5 3.5L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      )}
    </span>
  );
}
