import Image from "next/image";
import { Shrikhand } from "next/font/google";
import { Marks } from "@/components/logos";
import { In, LIT, Stage } from "@/components/stage";
import type { LogoId, ServiceId } from "@/content/site";

// One example diner, and what each service does for it.

const slab = Shrikhand({ subsets: ["latin"], weight: "400", preload: false });
const RED = "#c81e27";
const BUTTER = "#ffd98a";

const Big = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <p className={`${slab.className} tracking-[-0.01em] ${className}`}>{children}</p>;
const Plate = ({ className = "", style }: { className?: string; style?: React.CSSProperties }) => (
  <Image src="/examples/pancakes.webp" alt="" width={1200} height={663} sizes="(min-width: 1024px) 560px, 110vw" className={`plate absolute h-auto max-w-none drop-shadow-[14px_34px_26px_rgb(0_0_0/0.45)] ${className}`} style={style} />
);
const Egg = ({ className = "" }: { className?: string }) => <Image src="/examples/egg.webp" alt="" width={1000} height={1000} sizes="(min-width: 1024px) 420px, 80vw" className={`plate absolute left-0 top-0 h-auto max-w-none drop-shadow-[12px_26px_22px_rgb(0_0_0/0.35)] ${className}`} />;
// Logos on white, as they're drawn to be seen.
export const Tiles = ({ ids }: { ids: LogoId[] }) => (
  <span className="flex gap-3.5">
    {ids.map((id) => (
      <span key={id} className="flex h-[50px] w-[50px] items-center justify-center rounded-[14px] bg-white shadow-[0_10px_18px_-8px_rgb(0_0_0/0.4)] [&_img]:!invert-0">
        <Marks ids={[id]} className="h-[30px] w-[30px]" />
      </span>
    ))}
  </span>
);

function WebsiteArt() {
  return (
    <Stage label="a diner's website, with its menu and a button to book a table" ground="radial-gradient(90% 80% at 25% 5%, #2f659f, #17406f 55%, #0b2444)">
      <In className="inset-x-9 top-8 flex items-center justify-between text-[24px] text-white">
        <Big className="text-[30px] text-[#ffd98a]">Your Diner</Big>
        <span className="rounded-full bg-[#c81e27] px-6 py-3 leading-7">Book a table</span>
      </In>
      <In i={1} className="left-9 top-[116px]">
        <Big className="text-[100px] leading-[92px] text-[#fff3dc]">
          Breakfast,
          <br />
          all day
        </Big>
      </In>
      <In i={2} className="-left-[22px] top-[312px]">
        <Plate className="left-0 top-0 w-[690px]" />
      </In>
    </Stage>
  );
}

// The same website, wide, for the first step of an order.
export function WebsiteWide() {
  return (
    <Stage height={440} label="a diner's website, with its menu and a button to book a table" ground="radial-gradient(90% 90% at 25% 5%, #2f659f, #17406f 55%, #0b2444)">
      <In className="inset-x-9 top-7 flex items-center justify-between text-[24px] text-white">
        <Big className="text-[30px] text-[#ffd98a]">Your Diner</Big>
        <span className="rounded-full bg-[#c81e27] px-6 py-3 leading-7">Book a table</span>
      </In>
      <In i={1} className="left-9 top-[104px]">
        <Big className="text-[84px] leading-[78px] text-[#fff3dc]">
          Breakfast,
          <br />
          all day
        </Big>
      </In>
      <In i={2} className="left-[250px] top-[222px]">
        <Plate className="left-0 top-0 w-[376px]" />
      </In>
      <In i={3} className="bottom-9 left-9 text-[25px] leading-8 text-white">
        Open now
        <br />
        until 3 PM
      </In>
    </Stage>
  );
}

function SeoArt() {
  return (
    <Stage label="a search for eggs nearby, answered with the diner" ground={`radial-gradient(90% 90% at 25% 10%, #ffe9b8, ${BUTTER} 55%, #f4b94f)`}>
      <In className={`inset-x-8 top-7 flex items-center gap-5 rounded-full bg-white px-8 py-5 text-[30px] leading-9 text-[#1f1f1f] ${LIT}`}>
        <svg viewBox="0 0 24 24" className="h-9 w-9 shrink-0" fill="none" stroke="#5f6368" strokeWidth="2">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <span className="relative block h-9 flex-1">
          <In at={0.2} how="typed" className="inset-0 whitespace-nowrap">
            eggs and coffee near me
          </In>
        </span>
      </In>
      <In i={1} at={1.6} className={`inset-x-8 top-[126px] rounded-[30px] bg-white px-8 pb-7 pt-6 text-[#1f1f1f] ${LIT}`}>
        <Big className="text-[56px] leading-[64px] text-[#c81e27]">Your Diner</Big>
        <p className="mt-2 text-[26px] leading-9">Eggs any way, all day, and coffee on the table. Four minutes from you, with a table at 10:30.</p>
        <p className="mt-2 text-[24px] leading-8 text-[#1a56c4]">Menu, hours and booking</p>
      </In>
      <In i={2} className="left-[238px] top-[374px]">
        <Egg className="w-[440px]" />
      </In>
      <In i={4} className="bottom-9 left-9 grid w-[178px] gap-3.5">
        <Tiles ids={["google", "chatgpt", "claude"]} />
        <Tiles ids={["gemini", "perplexity", "copilot"]} />
      </In>
    </Stage>
  );
}

function ProfileArt() {
  return (
    <Stage label="the diner on Google Maps, open, with buttons for directions, calls and reviews" ground="#dfe7ee">
      <svg viewBox="0 0 640 640" className="absolute inset-0">
        <path d="M-10 430C120 380 150 300 290 320S470 200 650 230V650H-10Z" fill="#d3e6cd" />
        <path d="M-10 120C90 150 130 60 230 70S330-10 340-20H-10Z" fill="#a7cfe6" />
        <g stroke="#fff" fill="none" strokeWidth="24">
          <path d="M-20 300 660 60M110-20 330 660M430-20 600 660" />
        </g>
        <g stroke="#fff" fill="none" strokeWidth="10">
          <path d="M-20 200 520 10M-20 400 660 160M10-20 190 660M330-20 520 660M540-20 700 620M-20 520 660 280" />
        </g>
        <path d="M148 112 224 344 448 263" fill="none" stroke="#1a66e0" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="route" />
        <circle cx="148" cy="112" r="17" fill="#1a66e0" stroke="#fff" strokeWidth="6" />
      </svg>
      <In i={2} at={1.7} how="land" className="left-[345px] top-[14px]">
        <div className="relative h-[206px] w-[206px]">
          <span className="absolute left-[62px] top-[150px] h-[82px] w-[82px] rotate-45 bg-[#c81e27]" />
          <span className="absolute inset-0 rounded-full bg-[#c81e27] shadow-[-1px_-1px_0_rgb(255_255_255/0.7),0_30px_40px_-10px_rgb(0_0_0/0.5)]" />
          <span className="absolute left-[9px] top-[9px]">
            <Egg className="w-[188px] !drop-shadow-none" />
          </span>
        </div>
      </In>
      <In i={3} at={2.3} className={`inset-x-8 bottom-8 rounded-[30px] bg-white p-8 text-[#1f1f1f] ${LIT}`}>
        <div className="flex items-start justify-between">
          <Big className="text-[44px] leading-[48px] text-[#c81e27]">Your Diner</Big>
          <Marks ids={["googlemaps"]} className="h-12 w-12" />
        </div>
        <p className="mt-1 text-[25px] leading-8">
          <span className="text-[#137333]">Open</span> until 3 PM, 4 minutes away
        </p>
        <p className="mt-5 flex gap-3 text-[24px] leading-7">
          <span className="rounded-full bg-[#1a56c4] px-6 py-3.5 text-white">Directions</span>
          <span className="rounded-full bg-[#e6eefc] px-6 py-3.5 text-[#174ea6]">Call</span>
          <span className="rounded-full bg-[#e6eefc] px-6 py-3.5 text-[#174ea6]">Leave a review</span>
        </p>
      </In>
    </Stage>
  );
}

const voice = [34, 62, 48, 96, 70, 128, 88, 150, 112, 64, 134, 92, 52, 118, 76, 44, 86, 58, 30];
function AutomationArt() {
  return (
    <Stage label="a call to the diner after closing time, answered by AI and booked in the calendar" ground={`radial-gradient(90% 90% at 75% 5%, #ee4b3f, ${RED} 50%, #8d0f1c)`}>
      <In className="left-9 top-6">
        <Big className="text-[118px] leading-[128px] text-[#ffd98a]">7:42 PM</Big>
        <p className="mt-1 text-[27px] leading-8 text-white">Your Diner is closed, and still answering</p>
      </In>
      <In i={1} className="inset-x-9 top-[216px] flex h-[150px] items-center justify-between">
        {voice.map((h, i) => (
          <span key={i} className="voice w-[13px] rounded-full bg-[linear-gradient(180deg,#ffe9b8,#ffc65c)] shadow-[0_14px_18px_-6px_rgb(70_0_8/0.6)]" style={{ height: h, animationDelay: `${(i % 7) * 110}ms` }} />
        ))}
      </In>
      <div className="text-[29px] leading-9 text-[#3d0a0c]">
        <In i={2} at={0.5} className="left-9 top-[392px] rounded-[32px] rounded-bl-[10px] bg-white px-8 py-5">
          Table for six on Sunday?
        </In>
        <In i={3} at={1.8} className="bottom-9 right-9 flex items-center gap-5 rounded-[32px] rounded-br-[10px] bg-[#ffd98a] py-5 pl-6 pr-8">
          <Marks ids={["googlecalendar"]} className="h-11 w-11" />
          Booked for 10 AM
        </In>
      </div>
    </Stage>
  );
}

export const serviceArt: Partial<Record<ServiceId, React.ReactNode>> = { website: <WebsiteArt />, seo: <SeoArt />, profile: <ProfileArt />, automation: <AutomationArt /> };
