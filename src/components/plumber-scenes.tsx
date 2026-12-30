import Image from "next/image";
import { Anton } from "next/font/google";
import { In, LIT, Stage } from "@/components/stage";

// The six jobs AI can take over, for one example plumber: one dripping faucet, from the call to the report.
// The same faucet is in all six. In its turn each one moves (`beat`, `drip`), see turns.tsx.

const poster = Anton({ subsets: ["latin"], weight: "400", preload: false });
const H = 440;
const SKY = "radial-gradient(90% 110% at 25% 0%, #a5d6ef, #5ba9d6 55%, #2f7aa9)";
const NAVY = "radial-gradient(90% 110% at 80% 0%, #235078, #0e2a45 55%, #071625)";
const ICE = "radial-gradient(90% 110% at 25% 0%, #ffffff, #dcebf4 60%, #b4d2e4)";

const Big = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <p className={`${poster.className} uppercase ${className}`}>{children}</p>;
const Bubble = "rounded-[28px] px-6 py-4 text-[26px] leading-8";
const White = `bg-white text-[#0e2740] shadow-[0_18px_30px_-12px_rgb(7_30_50/0.5)] ${Bubble}`;
const Orange = `bg-[#f9691f] text-[#1c0b02] shadow-[-1px_-1px_0_#ffc7a3,0_18px_30px_-12px_rgb(7_30_50/0.6)] ${Bubble}`;

// The faucet, this wide, with the drop that falls from it. 1000 x 1090; the spout ends at 65% across.
function Faucet({ x, y, width, turn = 0, fall = 0 }: { x: number; y: number; width: number; turn?: number; fall?: number }) {
  return (
    <div className="absolute" style={{ left: x, top: y, width, rotate: `${turn}deg` }}>
      {fall > 0 && (
        <svg viewBox="0 0 20 28" className="drip absolute left-[65.5%] w-[24px] -translate-x-1/2" style={{ top: width * 1.075, "--fall": `${fall}px` } as React.CSSProperties}>
          <path d="M10 1C14 9 19 13 19 19a9 8.5 0 0 1-18 0C1 13 6 9 10 1Z" fill="#d8f0fc" stroke="#1d6a99" strokeWidth="1.2" />
          <path d="M5 19a5 5 0 0 0 4 5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
      <Image src="/examples/faucet.webp" alt="" width={1000} height={1090} sizes="(min-width: 1024px) 320px, 70vw" className="relative h-auto w-full max-w-none drop-shadow-[10px_18px_14px_rgb(4_24_42/0.45)]" />
    </div>
  );
}

function Calls() {
  return (
    <Stage plain height={H} label="a call about a dripping faucet, answered and booked" ground={SKY}>
      <Faucet x={330} y={14} width={282} fall={70} />
      <In className="left-8 top-9">
        <Big className="text-[62px] leading-[70px] text-[#06213a]">
          My faucet
          <br />
          won&apos;t stop
          <br />
          dripping
        </Big>
      </In>
      <In i={2} className="bottom-9 left-8">
        <p className={`beat rounded-bl-[10px] ${Orange}`}>We can be there at 8 AM</p>
      </In>
    </Stage>
  );
}

function Estimates() {
  return (
    <Stage plain height={H} label="a written estimate for $400, sent the same morning" ground={NAVY}>
      <In className="left-9 top-9">
        <div className={`h-[430px] w-[384px] -rotate-2 bg-[linear-gradient(135deg,#fff,#eaf1f5)] p-8 text-[25px] leading-8 text-[#0e2740] ${LIT}`}>
          <Big className="text-[50px] leading-[58px]">Estimate</Big>
          <dl className="mt-5 grid gap-3">
            {[["New faucet", "$240"], ["Fitting", "$160"]].map(([a, b]) => (
              <div key={a} className="flex justify-between border-b border-[#0e2740]/20 pb-3">
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
          </dl>
          <Big className="beat mt-3 w-fit origin-left text-[104px] leading-[120px] text-[#d94b08]">$400</Big>
        </div>
      </In>
      <Faucet x={396} y={58} width={222} turn={8} />
      <In i={3} className="bottom-8 right-8 text-[24px] leading-8 text-white">Sent at 9:04 AM</In>
    </Stage>
  );
}

function Invoices() {
  return (
    <Stage plain height={H} label="an invoice, reminded twice and now paid" ground={SKY}>
      {[["Reminder, day 7", -5, 34, 30], ["Reminder, day 14", -2, 72, 84]].map(([t, turn, x, y], i) => (
        <In key={t} i={i} style={{ left: x, top: y }}>
          <div className="h-[290px] w-[470px] bg-[linear-gradient(135deg,#f3f9fc,#c3d9e6)] px-7 pt-3 text-[24px] text-[#0e2740] shadow-[0_18px_30px_-10px_rgb(4_24_42/0.6)]" style={{ rotate: `${turn}deg` }}>
            {t}
          </div>
        </In>
      ))}
      <In i={2} className="left-[112px] top-[140px]">
        <div className={`h-[264px] w-[492px] rotate-1 bg-[linear-gradient(135deg,#fff,#edf3f6)] p-8 text-[#0e2740] ${LIT}`}>
          <p className="text-[25px] leading-8">New faucet, fitted</p>
          <Big className="mt-1 text-[108px] leading-[124px]">$400</Big>
        </div>
      </In>
      <Faucet x={404} y={120} width={184} turn={1} />
      <In i={4} className="bottom-6 left-[132px]">
        <Big className="beat -rotate-[6deg] rounded-[16px] bg-[#f9691f] px-7 py-1 text-[62px] leading-[80px] text-[#1c0b02] shadow-[-1px_-1px_0_#ffc7a3,0_24px_34px_-10px_rgb(4_24_42/0.8)]">Paid</Big>
      </In>
    </Stage>
  );
}

function SiteChat() {
  return (
    <Stage plain height={H} label="a question asked on the website, answered with two times to pick" ground={ICE}>
      <Faucet x={14} y={142} width={208} />
      <In className="left-9 right-9 top-7">
        <Big className="text-right text-[68px] leading-[78px] text-[#0e2740]">Do you fit faucets?</Big>
      </In>
      <In i={2} className="right-9 top-[150px] w-[372px] rounded-br-[10px] rounded-[28px] bg-[#0e2740] px-7 py-5 text-[26px] leading-9 text-white">Yes, any make. It takes an hour. Which day suits you?</In>
      <In i={3} className="bottom-9 right-9 flex gap-4">
        <span className={White}>Friday</span>
        <span className={`beat ${Orange}`}>Saturday</span>
      </In>
    </Stage>
  );
}

function FollowUp() {
  const days = [
    ["Mon", "Estimate sent"],
    ["Wed", "Still dripping?"],
    ["Thu", "Yes, come today"],
  ];
  return (
    <Stage plain height={H} label="an estimate sent on Monday, followed up on Wednesday and won on Thursday" ground={NAVY}>
      <Faucet x={202} y={22} width={184} fall={160} />
      {days.map(([d, t], i) => (
        <In key={d} i={i} className="left-9 right-9 flex items-center justify-between" style={{ top: 34 + i * 128 }}>
          <Big className={`text-[92px] leading-[116px] ${i === 2 ? "text-[#ff8a42]" : "text-[#9cc3de]"}`}>{d}</Big>
          <span className={i === 2 ? `beat ${Orange}` : White}>{t}</span>
        </In>
      ))}
    </Stage>
  );
}

function Report() {
  const bars = [
    ["M", 5],
    ["T", 3],
    ["W", 6],
    ["T", 4],
    ["F", 7],
  ] as const;
  return (
    <Stage plain height={H} label="a weekly report: 25 calls, all answered, 14 booked" ground={ICE}>
      <In className="left-9 top-4 text-[#0e2740]">
        <Big className="text-[190px] leading-[212px]">25</Big>
        <p className="text-[27px] leading-8">calls last week</p>
      </In>
      <In i={2} className="bottom-9 left-9 text-[27px] leading-9 text-[#0e2740]">
        All answered
        <br />
        14 booked
      </In>
      <Faucet x={493} y={2} width={118} fall={22} />
      <div className="absolute bottom-8 right-9 flex items-end gap-3 text-[24px] text-[#0e2740]">
        {bars.map(([d, n], i) => (
          <div key={i} className="w-[54px] text-center leading-8">
            <span className="relative flex h-[238px] w-full items-end overflow-hidden rounded-[12px] bg-white/70 shadow-[inset_0_0_0_1.5px_rgb(14_39_64/0.18),0_14px_22px_-12px_rgb(7_30_50/0.5)]">
              <span className="bar flex w-full justify-center bg-[linear-gradient(180deg,#6cbbe4,#256f9f)] pt-1.5 text-[#04192b]" style={{ height: n * 30, animationDelay: `${300 + i * 90}ms` }}>
                {n}
              </span>
            </span>
            <span className="mt-1.5 block">{d}</span>
          </div>
        ))}
      </div>
    </Stage>
  );
}

export const jobArt = [<Calls key="calls" />, <Estimates key="estimates" />, <Invoices key="invoices" />, <SiteChat key="chat" />, <FollowUp key="follow" />, <Report key="report" />];
