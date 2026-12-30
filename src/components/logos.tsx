import { discoveredBy, logos, type LogoId } from "@/content/site";

// A quiet row of marks: what a service uses or covers. The names are read out.
export function Marks({ ids, className = "h-5 w-5" }: { ids: LogoId[]; className?: string }) {
  return ids.map((id) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={id} src={logos[id].src} alt={`${logos[id].name} `} title={logos[id].name} width={20} height={20} className={`object-contain ${className} ${logos[id].mono ? "dark:invert" : ""} ${logos[id].src.endsWith(".png") ? "rounded-[22%]" : ""}`} />
  ));
}

// The small line above the homepage headline: where customers look, not partners.
export function GetDiscovered() {
  return (
    <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[16px] text-muted">
      Get discovered by{" "}
      <span className="flex items-center gap-2.5">
        <Marks ids={discoveredBy} />
      </span>
    </span>
  );
}
