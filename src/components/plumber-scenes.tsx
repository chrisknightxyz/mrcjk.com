import Image from "next/image";
import { Anton } from "next/font/google";
import { In, LIT, Stage } from "@/components/stage";

// The six jobs AI can take over, for one example plumber: an old faucet drips, a new one is fitted, from the call to the report.
// In its turn each picture tells its job again (`at`, see turns.tsx).

const poster = Anton({ subsets: ["latin"], weight: "400", preload: false });
const H = 440;
const SKY = "radial-gradient(100% 120% at 20% 0%, #a9d9f1, #5aa8d6 55%, #2a739f)";
const NAVY = "radial-gradient(90% 110% at 80% 0%, #235078, #0e2a45 55%, #071625)";
const ICE = "radial-gradient(90% 110% at 25% 0%, #ffffff, #dcebf4 60%, #b4d2e4)";
const ORANGE = "radial-gradient(100% 120% at 25% 0%, #ff9a55, #f9691f 50%, #c94407)";

const Big = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <p className={`${poster.className} uppercase ${className}`}>{children}</p>;
const Bubble = "rounded-[28px] px-7 py-4 text-[27px] leading-9";

// The old one, dripping. The end of its spout is 12.5% across.
const Old = ({ className }: { className: string }) => <Image src="/examples/tap.webp" alt="" width={1091} height={923} sizes="(min-width: 1024px) 300px, 60vw" className={`absolute h-auto max-w-none drop-shadow-[10px_22px_18px_rgb(4_30_52/0.4)] ${className}`} />;

function Calls() {
  return (
    <Stage plain height={H} label="a call about a dripping faucet, answered and booked" ground={SKY}>
      <Old className="left-[322px] top-[22px] w-[372px]" />
      <svg viewBox="0 0 20 28" className="drip absolute left-[368px] top-[334px] w-[30px] -translate-x-1/2" style={{ "--fall": "74px" } as React.CSSProperties}>
        <path d="M10 1C14 9 19 13 19 19a9 8.5 0 0 1-18 0C1 13 6 9 10 1Z" fill="#d8f0fc" stroke="#1d6a99" strokeWidth="1.2" />
        <path d="M5 19a5 5 0 0 0 4 5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <In at={0.3} className="left-8 top-8">
        <Big className="text-[72px] leading-[80px] text-[#06213a]">
          My faucet
          <br />
          won&apos;t stop
          <br />
          dripping
        </Big>
      </In>
      <In i={2} at={2} className={`bottom-8 left-8 rounded-bl-[10px] bg-[#f9691f] text-[#1c0b02] shadow-[-1px_-1px_0_#ffc7a3,0_18px_30px_-12px_rgb(7_30_50/0.6)] ${Bubble}`}>
        We&apos;ll be there by 8
      </In>
    </Stage>
  );
}

function Estimates() {
  const rows = [
    ["New faucet", "$240"],
    ["Fitting", "$160"],
  ];
  return (
    <Stage plain height={H} label="a written estimate for $400, sent the same morning" ground={NAVY}>
      {/* The new one, close up: a handle, with its pipe running behind the estimate. */}
      <Image src="/examples/chrome.webp" alt="" width={1700} height={1472} sizes="(min-width: 1024px) 700px, 160vw" style={{ left: -84, top: 62, width: 980 }} className="absolute h-auto max-w-none drop-shadow-[14px_26px_20px_rgb(0_0_0/0.5)]" />
      <In className="left-9 top-9">
        <div className={`relative h-[440px] w-[366px] bg-[linear-gradient(135deg,#fff,#eaf1f5)] p-8 text-[26px] leading-8 text-[#0e2740] ${LIT}`}>
          <Big className="text-[50px] leading-[58px]">Estimate</Big>
          {rows.map(([a, b], i) => (
            <In key={a} i={1 + i} at={0.4 + i * 0.7} className="inset-x-8 flex justify-between border-b border-[#0e2740]/20 pb-3" style={{ top: 112 + i * 58 }}>
              <span>{a}</span>
              <span>{b}</span>
            </In>
          ))}
          <In i={3} at={2} how="land" className="left-8 top-[232px] origin-left">
            <Big className="text-[118px] leading-[136px] text-[#d94b08]">$400</Big>
          </In>
        </div>
      </In>
    </Stage>
  );
}

function Invoices() {
  return (
    <Stage plain height={H} label="an invoice, reminded twice and now paid" ground={ORANGE}>
      {[
        ["Reminder, day 7", 34, 28],
        ["Reminder, day 14", 74, 86],
      ].map(([t, x, y], i) => (
        <In key={t} i={i} at={0.3 + i * 0.8} style={{ left: Number(x), top: Number(y) }}>
          <div className="h-[290px] w-[470px] bg-[linear-gradient(135deg,#fff3ea,#f6cfb4)] px-8 pt-3 text-[24px] text-[#4a1a04] shadow-[-1px_-1px_0_#fff,0_18px_34px_-10px_rgb(90_26_0/0.6)]">{t}</div>
        </In>
      ))}
      <div className={`absolute left-[114px] top-[144px] h-[320px] w-[492px] bg-[linear-gradient(135deg,#fff,#f4f0ec)] p-8 text-[#0e2740] ${LIT}`}>
        <p className="text-[25px] leading-8">New faucet, fitted</p>
        <Big className="mt-1 text-[92px] leading-[108px]">$400</Big>
      </div>
      <In i={4} at={2.2} how="land" className="bottom-[26px] right-[56px]">
        <Big className="-rotate-[7deg] rounded-[20px] bg-[#0e2a45] px-9 py-1 text-[104px] leading-[128px] text-white shadow-[-1px_-1px_0_#5f93bb,0_28px_38px_-10px_rgb(60_16_0/0.75)]">Paid</Big>
      </In>
    </Stage>
  );
}

function SiteChat() {
  return (
    <Stage plain height={H} label="a customer sends a photo of a faucet and asks if it can be fitted, and gets an answer with two days to pick" ground={ICE}>
      <In at={0.2} className="left-8 top-8">
        <div className="relative h-[376px] w-[292px] overflow-hidden rounded-[34px] rounded-bl-[10px] shadow-[-1px_-1px_0_#fff,0_30px_44px_-16px_rgb(7_40_66/0.6)]">
          <Image src="/examples/faucet-photo.webp" alt="" width={900} height={942} sizes="(min-width: 1024px) 240px, 60vw" className="absolute -left-[34px] top-0 h-[376px] w-auto max-w-none" />
          <Big className="absolute bottom-4 left-6 text-[46px] leading-[52px] text-white">
            Can you
            <br />
            fit this?
          </Big>
        </div>
      </In>
      <In i={2} at={1.4} className={`left-[350px] top-8 w-[258px] rounded-tr-[10px] bg-[#0e2740] text-white shadow-[0_24px_34px_-14px_rgb(7_30_50/0.6)] ${Bubble}`}>
        Yes. It takes about an hour. Which day?
      </In>
      <In i={3} at={2.5} className={`bottom-[114px] left-[350px] w-[258px] bg-white text-center text-[#0e2740] shadow-[0_18px_30px_-12px_rgb(7_30_50/0.4)] ${Bubble}`}>
        Friday, 2 PM
      </In>
      <In i={4} at={2.8} className={`bottom-8 left-[350px] w-[258px] bg-[#f9691f] text-center text-[#1c0b02] shadow-[-1px_-1px_0_#ffc7a3,0_18px_30px_-12px_rgb(7_30_50/0.5)] ${Bubble}`}>
        Saturday, 9 AM
      </In>
    </Stage>
  );
}

function FollowUp() {
  const drops = [
    ["Mon", "Estimate sent", "#c9ecfd", "#3b93c6", "#06213a"],
    ["Wed", "Still dripping?", "#c9ecfd", "#3b93c6", "#06213a"],
    ["Thu", "Yes, come today", "#ffc08f", "#f9691f", "#1c0b02"],
  ];
  return (
    <Stage plain height={H} label="an estimate sent on Monday, followed up on Wednesday and won on Thursday" ground={NAVY}>
      {drops.map(([d, t, light, deep, ink], i) => (
        <In key={d} i={i} at={0.3 + i * 1} how="land" className="top-[24px] w-[200px] origin-[50%_65%] text-center" style={{ left: 20 + i * 200 }}>
          <svg viewBox="0 0 200 300" className="w-full overflow-visible drop-shadow-[0_26px_26px_rgb(0_8_20/0.55)]">
            <defs>
              <radialGradient id={`drop-${d}`} cx="0.34" cy="0.42" r="0.75">
                <stop offset="0" stopColor={light} />
                <stop offset="1" stopColor={deep} />
              </radialGradient>
            </defs>
            <path d="M100 6C126 78 188 128 188 204a88 88 0 0 1-176 0C12 128 74 78 100 6Z" fill={`url(#drop-${d})`} />
            <path d="M98 14C76 80 18 130 14 198" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M44 246c10 18 22 28 40 34" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="8" strokeLinecap="round" />
          </svg>
          <span className="absolute inset-x-0 top-[148px]" style={{ color: ink }}>
            <Big className="text-[74px] leading-[92px]">{d}</Big>
          </span>
          <span className="block whitespace-nowrap pt-5 text-[25px] leading-8 text-white">{t}</span>
        </In>
      ))}
    </Stage>
  );
}

function Report() {
  return (
    <Stage plain height={H} label="a weekly report: 25 calls, all answered, 14 booked" ground={SKY}>
      <div className="pouring absolute left-[409px] top-[196px] h-[150px] w-[52px] bg-[url(/examples/water.webp)] bg-[length:52px_520px]" />
      <Old className="left-[380px] -top-[74px] w-[372px]" />
      <In className="left-8 top-3 text-[#06213a]">
        <Big className="text-[214px] leading-[236px]">25</Big>
      </In>
      <In i={1} className="left-[254px] top-[46px] w-[110px] text-[28px] leading-9 text-[#06213a]">calls last week</In>
      <div className="absolute inset-x-0 bottom-0 h-[158px] overflow-hidden">
        <div className="rising absolute inset-0">
          <svg viewBox="0 0 640 158" className="absolute inset-0">
            <defs>
              <linearGradient id="pool" x2="0" y2="1">
                <stop stopColor="#1f6fa3" />
                <stop offset="1" stopColor="#0a2c4a" />
              </linearGradient>
            </defs>
            <path d="M0 26C70 12 130 34 210 24S350 10 405 30 470 34 520 18 600 26 640 18V158H0Z" fill="url(#pool)" />
            <path d="M0 26C70 12 130 34 210 24S350 10 405 30 470 34 520 18 600 26 640 18" fill="none" stroke="#e8f7ff" strokeWidth="3" />
            <g fill="none" stroke="#e8f7ff" strokeOpacity="0.7" strokeWidth="2.5">
              <ellipse cx="436" cy="40" rx="44" ry="8" />
              <ellipse cx="436" cy="42" rx="78" ry="14" strokeOpacity="0.4" />
            </g>
          </svg>
          <div className="absolute inset-x-8 bottom-6 flex justify-between text-white">
            <Big className="text-[52px] leading-[60px]">All answered</Big>
            <Big className="text-[52px] leading-[60px] text-[#ffb27d]">14 booked</Big>
          </div>
        </div>
      </div>
    </Stage>
  );
}

export const jobArt = [<Calls key="calls" />, <Estimates key="estimates" />, <Invoices key="invoices" />, <SiteChat key="chat" />, <FollowUp key="follow" />, <Report key="report" />];
