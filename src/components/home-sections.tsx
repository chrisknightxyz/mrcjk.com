import Image from "next/image";
import { Floor } from "@/components/floor";
import { Receptionist } from "@/components/receptionist";
import { HEAD, WRAP } from "@/components/ui";
import { dental } from "@/content/shots";

// AI, in one example: a receptionist to try, on a dental office's own wall.
export function AiBand() {
  return (
    <Floor id="ai" tone="set" color="#12a596" flush>
      <Image src={dental.w} alt="" fill sizes="max(100vw, 178vh)" className="object-cover object-left max-lg:hidden" />
      <div className="relative lg:mx-auto lg:grid lg:min-h-[max(100svh,680px)] lg:w-[calc(100%-6rem)] lg:max-w-[1280px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] lg:gap-10 lg:pb-20 lg:pt-28">
        <div className="relative text-black overflow-clip max-lg:h-[calc(168px+64vw)] max-lg:max-h-[640px] lg:overflow-visible max-lg:w-full">
          <Image src={dental.t} alt="" fill sizes="100vw" className="object-cover object-bottom max-sm:!-bottom-5 max-sm:!top-auto lg:hidden" />
          <div className={`${WRAP} relative pt-12 lg:w-auto lg:pt-0`}>
            <h2 className={`${HEAD} lg:max-xl:text-[44px] lg:max-xl:leading-[49px]`}>It answers when you can&apos;t</h2>
            <p className="mt-2">
              <a href="/ai" className="group inline-flex min-h-11 items-center gap-2 text-[17px]">
                See AI services
                <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
                  →
                </span>
              </a>
            </p>
          </div>
        </div>
        <div className="lg:self-center">
          <Receptionist />
        </div>
      </div>
    </Floor>
  );
}
