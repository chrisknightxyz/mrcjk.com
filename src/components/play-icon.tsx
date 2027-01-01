export function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="currentColor">
      {playing ? <path d="M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z" /> : <path d="M5 3.5v9l7.5-4.5z" />}
    </svg>
  );
}
