import Image from "next/image";
import { Reveal } from "@/components/reveal";

// The two payments as one ticket that tears in two: the first half buys the draft, still in clay, the second the finished website.
export function TwoHalves({ half }: { half: string }) {
  const parts = [
    { src: "/e/flowers/clay.webp", when: "To start, for up to 5 pages", line: "Your homepage draft in 24 hours" },
    { src: "/e/flowers/hero.webp", when: "When it's completed", line: "Your website goes live" },
  ];
  return (
    <Reveal className="ticket grid lg:grid-cols-2">
      {parts.map(({ src, when, line }, i) => (
        <div key={when} className="relative h-[210px] overflow-clip rounded-xl bg-[#eda0b2] text-[#33061a] lg:h-[380px]">
          <Image src={src} alt="" fill sizes="(min-width: 1024px) 640px, 92vw" className={`object-cover max-lg:object-[50%_38%] ${i ? "" : "brightness-[1.12]"}`} />
          <div className="absolute inset-0 flex flex-col p-6 lg:p-10">
            <p className="text-[36px] leading-[40px] tracking-[-0.02em] lg:text-[48px] lg:leading-[52px]">{half}</p>
            <p className="mt-1 text-[17px] leading-6 lg:text-[20px] lg:leading-7">{when}</p>
            <p className="mt-auto max-w-[172px] text-[16px] leading-[22px] lg:max-w-[220px] lg:text-[20px] lg:leading-7">{line}</p>
          </div>
        </div>
      ))}
    </Reveal>
  );
}
