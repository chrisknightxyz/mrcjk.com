import Image from "next/image";
import "./drip.css";

// The top of the AI page: an old faucet, dripping out of hours, and the call that gets it fixed. The faucet runs in from
// the edge of the screen. A drop falls a few times by itself, then only as the page is scrolled.
export function Drip({ children }: { children: React.ReactNode }) {
  return (
    <div className="drip-top">
      <div className="relative z-10">{children}</div>
      <div role="img" aria-label="Example: a customer calls a plumber at 7:42 PM about a dripping faucet. AI answers and books the visit." className="drip-art">
        <Image src="/examples/tap.webp" alt="" width={1091} height={923} priority sizes="(min-width: 1024px) 50vw, 100vw" className="h-auto w-full drop-shadow-[10px_40px_30px_rgb(4_30_52/0.35)]" />
        <span className="drop">
          <svg viewBox="0 0 20 28" className="drop-now w-full">
            <path d="M10 1C14 9 19 13 19 19a9 8.5 0 0 1-18 0C1 13 6 9 10 1Z" fill="#d8f0fc" stroke="#1d6a99" strokeWidth="1" />
            <path d="M5 19a5 5 0 0 0 4 5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <div className="drip-talk text-[17px] leading-6 lg:text-[20px] lg:leading-7">
          <p className="text-[14px] leading-5 text-[#06213a]">7:42 PM, you&apos;re closed</p>
          <p className="drip-say mt-3 w-fit rounded-[22px] rounded-bl-[6px] bg-white px-5 py-3.5 text-[#06213a] [animation-delay:500ms]">My faucet won&apos;t stop dripping</p>
          <p className="drip-say ml-auto mt-2 w-fit rounded-[22px] rounded-br-[6px] bg-[#f9691f] px-5 py-3.5 text-[#1c0b02] [animation-delay:1300ms]">We&apos;ll be there by 8 AM</p>
          <p className="mt-3 text-[13px] leading-5 text-[#06213a]">Example</p>
        </div>
      </div>
    </div>
  );
}
