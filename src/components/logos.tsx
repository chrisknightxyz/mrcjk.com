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

// Under the main buttons: the AI tools I'm good at. A skill, never a partnership. One flat grey, so it doesn't repeat the row above the headline.
const expertWith: LogoId[] = ["claude", "chatgpt", "gemini"];
export function ExpertWith({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-center justify-center gap-3 text-[16px] leading-6 text-muted ${className}`}>
      Expert with{" "}
      <span className="flex items-center gap-2.5">
        {expertWith.map((id) => (
          <span key={id} role="img" aria-label={logos[id].name} title={logos[id].name} className="size-[22px] bg-current transition-colors duration-100 hover:text-ink" style={{ mask: `url(${logos[id].src}) center / contain no-repeat`, WebkitMask: `url(${logos[id].src}) center / contain no-repeat` }} />
        ))}
      </span>
    </p>
  );
}
