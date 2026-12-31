import { PlayIcon } from "@/components/play-icon";

// Every picture that moves by itself has one of these.
export function Pause({ playing, onChange, what = "the animation" }: { playing: boolean; onChange: (on: boolean) => void; what?: string }) {
  return (
    <button type="button" onClick={() => onChange(!playing)} aria-label={`${playing ? "Pause" : "Play"} ${what}`} className="flex h-11 w-11 items-center justify-center text-ink/80 transition-colors hover:text-ink">
      <PlayIcon playing={playing} />
    </button>
  );
}
