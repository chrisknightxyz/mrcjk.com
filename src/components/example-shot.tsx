import Image from "next/image";

// One page of an example website in public/e, filling a nearly square screen. Pictures are in public/shots.
export function PageShot({ page, sizes, className = "" }: { page: string; sizes: string; className?: string }) {
  return <Image src={`/shots/page-${page}.webp`} alt="" width={1160} height={1077} sizes={sizes} className={`h-full w-full object-cover ${className}`} />;
}

// A drawn example website (public/examples), from its top. `at` moves it down to another part of the page, 0 to 100.
export function ExampleShot({ name, phone, at = 0, sizes, className = "" }: { name: string; phone?: boolean; at?: number; sizes: string; className?: string }) {
  return <Image src={`/examples/${name}${phone ? "-phone" : ""}.webp`} alt="" width={phone ? 683 : 1800} height={phone ? 3800 : 2700} sizes={sizes} style={{ objectPosition: `50% ${at}%` }} className={`h-full w-full object-cover ${className}`} />;
}
