import Image from "next/image";
import { PlayOnHover, Hero, type Site } from "@/components/site-screen";

// A live website's opening screen, whole, on a computer. It moves while it's pointed at, or while it's in view on a phone.
export function Computer({ site: c, sizes = "(min-width: 1024px) 70vw, 95vw", eager, className = "" }: { site: Site; sizes?: string; eager?: boolean; className?: string }) {
  return (
    <PlayOnHover className={`relative block aspect-[16/10] w-full overflow-clip rounded-lg ring-1 ring-ink/10 lg:rounded-2xl ${className}`}>
      <Hero src={`/work/${c.shot}`} film={c.film} drift={c.drift} w={1920} h={1200} sizes={sizes} alt={`${c.name} homepage`} eager={eager} />
    </PlayOnHover>
  );
}

// The same website on a phone.
export function Phone({ site: c, sizes = "(min-width: 640px) 360px, 70vw", className = "" }: { site: Site; sizes?: string; className?: string }) {
  return (
    <span className={`block w-full overflow-clip rounded-[clamp(12px,2.4vw,36px)] bg-black p-[clamp(3px,0.4vw,6px)] shadow-[0_30px_80px_rgb(0_0_0/0.35)] ring-1 ring-white/30 ${className}`}>
      <span className="relative block aspect-[692/1498] overflow-clip rounded-[clamp(9px,2.1vw,30px)]">
        {c.film ? (
          <Hero src={`/work/${c.shot}-mobile`} film={c.film} drift={c.drift} w={692} h={1498} sizes={sizes} alt={`${c.name} on a phone`} />
        ) : (
          <Image src={`/work/${c.shot}-mobile.webp`} alt={`${c.name} on a phone`} width={692} height={1498} sizes={sizes} className="block h-full w-full max-w-none object-cover" />
        )}
      </span>
    </span>
  );
}
