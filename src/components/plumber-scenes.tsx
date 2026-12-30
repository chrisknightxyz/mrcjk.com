import Image from "next/image";
import { Anton } from "next/font/google";
import { In, LIT, Stage } from "@/components/stage";

// The six jobs AI can take over, for one example plumber: one leaking heater, from the call to the report.

const poster = Anton({ subsets: ["latin"], weight: "400", preload: false });
const H = 440;
const NAVY = "radial-gradient(90% 110% at 80% 0%, #21466b, #0e2740 55%, #071625)";
const ORANGE = "radial-gradient(90% 110% at 20% 0%, #ff9a52, #f9691f 60%, #d94b08)";
const ICE = "radial-gradient(90% 110% at 25% 0%, #ffffff, #dbe8f0 65%, #bdd2df)";

const Big = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <p className={`${poster.className} uppercase ${className}`}>{children}</p>;
const Bubble = "rounded-[28px] px-6 py-4 text-[26px] leading-8";

function Calls() {
  return (
    <Stage plain height={H} label="a call about a leaking heater, answered and booked" ground="#071625">
      <Image src="/examples/sink.webp" alt="" width={1100} height={825} sizes="(min-width: 1024px) 480px, 100vw" className="absolute left-0 top-0 h-full w-full object-cover object-[50%_40%]" />
      <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(7_22_37/0.85),transparent_70%)]" />
      <In i={1} className={`bottom-[112px] left-8 rounded-bl-[10px] bg-white text-[#0e2740] ${Bubble}`}>My heater&apos;s leaking</In>
      <In i={3} className={`bottom-8 right-8 rounded-br-[10px] bg-[#f9691f] text-[#1c0b02] ${Bubble}`}>We can be there at 8 AM</In>
    </Stage>
  );
}

function Estimates() {
  return (
    <Stage plain height={H} label="a written estimate for $1,850, sent the same morning" ground={ORANGE}>
      <In className="left-[92px] top-10">
        <div className={`h-[460px] w-[456px] -rotate-3 bg-[linear-gradient(135deg,#fff,#eef2f4)] p-9 text-[25px] leading-8 text-[#0e2740] ${LIT}`}>
          <div className="flex items-start justify-between">
            <Big className="text-[46px] leading-[54px]">Estimate</Big>
            <span className="pt-3 text-[22px] text-[#4d6375]">9:04 AM</span>
          </div>
          <dl className="mt-5 grid gap-3">
            {[["New heater", "$1,450"], ["Fitting", "$400"]].map(([a, b]) => (
              <div key={a} className="flex justify-between border-b border-[#0e2740]/20 pb-3">
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
          </dl>
          <Big className="mt-5 text-right text-[84px] leading-[96px] text-[#d94b08]">$1,850</Big>
        </div>
      </In>
    </Stage>
  );
}

function Invoices() {
  return (
    <Stage plain height={H} label="an invoice, reminded twice and now paid" ground={NAVY}>
      {[["Reminder, day 7", -5, 36, 34], ["Reminder, day 14", -2, 82, 88]].map(([t, turn, x, y], i) => (
        <In key={t} i={i} style={{ left: x, top: y }}>
          <div className="h-[300px] w-[430px] bg-[linear-gradient(135deg,#dbe8f0,#a9c2d3)] px-7 pt-3 text-[24px] text-[#0e2740] shadow-[0_20px_34px_-10px_#000]" style={{ rotate: `${turn}deg` }}>
            {t}
          </div>
        </In>
      ))}
      <In i={2} className="left-[128px] top-[146px]">
        <div className={`h-[250px] w-[450px] rotate-1 bg-[linear-gradient(135deg,#fff,#e8eff3)] p-8 text-[#0e2740] ${LIT}`}>
          <p className="text-[25px] leading-8">Invoice, new heater</p>
          <Big className="mt-2 text-[92px] leading-[106px]">$1,850</Big>
        </div>
      </In>
      <In i={5} className="bottom-9 right-10">
        <Big className="-rotate-[9deg] rounded-[16px] bg-[#f9691f] px-8 py-1 text-[76px] leading-[98px] text-[#1c0b02] shadow-[-1px_-1px_0_#ffc7a3,0_24px_34px_-10px_#000]">Paid</Big>
      </In>
    </Stage>
  );
}

function SiteChat() {
  return (
    <Stage plain height={H} label="a question asked on the website at 11:16 PM, answered with two times to pick" ground={ICE}>
      <In className="left-9 top-7">
        <Big className="text-[96px] leading-[112px] text-[#0e2740]">11:16 PM</Big>
      </In>
      <In i={1} className={`left-9 top-[158px] rounded-bl-[10px] bg-white text-[#0e2740] shadow-[0_18px_30px_-12px_rgb(14_39_64/0.4)] ${Bubble}`}>Do you work Saturdays?</In>
      <In i={3} className={`right-9 top-[240px] rounded-br-[10px] bg-[#0e2740] text-white ${Bubble}`}>Yes. Which time suits you?</In>
      <In i={4} className="bottom-9 right-9 flex gap-4 text-[26px] leading-8">
        <span className="rounded-full bg-white px-7 py-4 text-[#0e2740] shadow-[0_18px_30px_-12px_rgb(14_39_64/0.4)]">9 AM</span>
        <span className="rounded-full bg-[#f9691f] px-7 py-4 text-[#1c0b02] shadow-[-1px_-1px_0_#ffc7a3,0_18px_30px_-12px_rgb(14_39_64/0.6)]">11 AM</span>
      </In>
    </Stage>
  );
}

function FollowUp() {
  const days = [
    ["Mon", "Estimate sent"],
    ["Wed", "Still leaking?"],
    ["Thu", "Yes, come today"],
  ];
  return (
    <Stage plain height={H} label="an estimate sent on Monday, followed up on Wednesday and won on Thursday" ground={NAVY}>
      {days.map(([d, t], i) => (
        <In key={d} i={i * 2} className="left-9 right-9 flex items-center justify-between" style={{ top: 34 + i * 128 }}>
          <Big className={`text-[104px] leading-[116px] ${i === 2 ? "text-[#ff8a42]" : "text-[#8fb0c9]"}`}>{d}</Big>
          <span className={`${Bubble} ${i === 2 ? "bg-[#f9691f] text-[#1c0b02]" : "bg-white text-[#0e2740]"}`}>{t}</span>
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
    <Stage plain height={H} label="a weekly report: 25 calls, all answered, 14 booked" ground={ORANGE}>
      <In className="left-9 top-4 text-[#1c0b02]">
        <Big className="text-[196px] leading-[218px]">25</Big>
        <p className="text-[27px] leading-8">calls last week</p>
      </In>
      <In i={3} className="bottom-9 left-9 text-[27px] leading-9 text-[#1c0b02]">
        All answered
        <br />
        14 booked
      </In>
      <div className="absolute bottom-9 right-9 flex h-[372px] items-end gap-3.5 text-[24px] text-[#1c0b02]">
        {bars.map(([d, n], i) => (
          <div key={i} className="w-[52px] text-center leading-8">
            <span className="bar flex w-full justify-center rounded-[14px] bg-[#0e2740] pt-2.5 text-white shadow-[-1px_-1px_0_rgb(255_255_255/0.5)]" style={{ height: n * 44, animationDelay: `${300 + i * 90}ms` }}>
              {n}
            </span>
            <span className="mt-2 block">{d}</span>
          </div>
        ))}
      </div>
    </Stage>
  );
}

export const jobArt = [<Calls key="calls" />, <Estimates key="estimates" />, <Invoices key="invoices" />, <SiteChat key="chat" />, <FollowUp key="follow" />, <Report key="report" />];
