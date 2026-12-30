import Image from "next/image";

// A drawn example website (public/examples), from its top. `at` moves it down to another part of the page, 0 to 100.
export function ExampleShot({ name, phone, at = 0, sizes, className = "" }: { name: string; phone?: boolean; at?: number; sizes: string; className?: string }) {
  return <Image src={`/examples/${name}${phone ? "-phone" : ""}.webp`} alt="" width={phone ? 683 : 1800} height={phone ? 3800 : 2700} sizes={sizes} style={{ objectPosition: `50% ${at}%` }} className={`h-full w-full object-cover ${className}`} />;
}
