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
const Plate = ({ first, className = "", style }: { first?: boolean; className?: string; style?: React.CSSProperties }) => (
  <Image src="/examples/pancakes.webp" alt="" width={1200} height={663} priority={first} sizes="(min-width: 1024px) 560px, 80vw" className={`plate absolute h-auto max-w-none drop-shadow-[14px_34px_26px_rgb(0_0_0/0.45)] ${className}`} style={style} />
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
    <Stage first label="a diner's website, with its menu and a button to book a table" ground="radial-gradient(90% 80% at 25% 5%, #2f659f, #17406f 55%, #0b2444)">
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

export function SeoArt({ bare }: { bare?: boolean }) {
  return (
    <Stage bare={bare} plain label="a search for eggs nearby, answered with the diner" ground={bare ? undefined : `radial-gradient(90% 90% at 25% 10%, #ffe9b8, ${BUTTER} 55%, #f4b94f)`}>
      <In className={`inset-x-8 top-7 flex items-center gap-5 rounded-full bg-white px-8 py-5 text-[30px] leading-9 text-[#1f1f1f] ${LIT}`}>
        <svg viewBox="0 0 24 24" className="h-9 w-9 shrink-0" fill="none" stroke="#5f6368" strokeWidth="2">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <span className="relative block h-9 flex-1">
          <In at={0} how="typed" className="inset-0 whitespace-nowrap">
            eggs and coffee near me
          </In>
        </span>
      </In>
      <In i={1} at={0.45} className={`inset-x-8 top-[126px] rounded-[30px] bg-white px-8 pb-7 pt-6 text-[#1f1f1f] ${LIT}`}>
        <Big className="text-[56px] leading-[64px] text-[#c81e27]">Your Diner</Big>
        <p className="mt-2 text-[26px] leading-9">Eggs any way, all day, and coffee on the table. Four minutes from you, with a table at 10:30.</p>
        <p className="mt-2 text-[24px] leading-8 text-[#1a56c4]">Menu, hours and booking</p>
      </In>
      <In i={2} className={bare ? "left-[90px] top-[374px]" : "left-[238px] top-[374px]"}>
        <Egg className={bare ? "w-[460px]" : "w-[440px]"} />
      </In>
      {!bare && (
        <In i={4} className="bottom-9 left-9 grid w-[178px] gap-3.5">
          <Tiles ids={["google", "chatgpt", "claude"]} />
          <Tiles ids={["gemini", "perplexity", "copilot"]} />
        </In>
      )}
    </Stage>
  );
}

export function ProfileArt({ bare }: { bare?: boolean }) {
  return (
    <Stage bare={bare} plain label="the diner on Google Maps, open, with buttons for directions, calls and reviews" ground={bare ? undefined : "#dfe7ee"}>
      <svg viewBox="0 0 640 640" className={`absolute inset-0 ${bare ? "overflow-visible" : ""}`}>
        {/* Without edges, the map runs on across the whole section. */}
        {bare && (
          <>
            <path d="M650 650V230C900 270 1200 120 1500 200V1300H-1900V700C-1300 560 -700 640 -10 430V650Z" fill="#d3e6cd" />
            <path d="M-10 120C-300 60-700 260-1200 160S-1900 200-1900 200V-900H700C500-400 420-200 340-20H-10Z" fill="#a7cfe6" />
            <g stroke="#fff" fill="none" strokeWidth="24">
              <path d="M-20 300-1900 963M660 60 1500-236M110-20-140-792M330 660 560 1370M430-20 240-780M600 660 780 1380M-700-900-420 1300M1050-800 1230 1300" />
            </g>
            <g stroke="#fff" fill="none" strokeWidth="10">
              <path d="M-20 200-1900 898M520 10 1500-340M-20 400-1900 1063M660 160 1500-136M-20 520-1900 1184M660 280 1500-16M190 660 420 1370M520 660 730 1370M700 620 900 1370M-250-800 60 1300M-1000-800-760 1300M-1350-800-1100 1300M10-20-197-800M330-20 112-800M540-20 345-800M880-800 1080 1300" />
            </g>
          </>
        )}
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
      <In i={2} at={0.35} how="land" className="left-[345px] top-[14px]">
        <div className="relative h-[206px] w-[206px]">
          <span className="absolute left-[62px] top-[150px] h-[82px] w-[82px] rotate-45 bg-[#c81e27]" />
          <span className="absolute inset-0 rounded-full bg-[#c81e27] shadow-[-1px_-1px_0_rgb(255_255_255/0.7),0_30px_40px_-10px_rgb(0_0_0/0.5)]" />
          <span className="absolute left-[9px] top-[9px]">
            <Egg className="w-[188px] !drop-shadow-none" />
          </span>
        </div>
      </In>
      <In i={3} className={`inset-x-8 bottom-8 rounded-[30px] bg-white p-8 text-[#1f1f1f] ${LIT}`}>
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

// In a frame, a picture drawn to its edges stands a little inside.
const Inset = ({ on, children }: { on?: boolean; children: React.ReactNode }) => <div className={`absolute inset-0 ${on ? "scale-[0.89]" : ""}`}>{children}</div>;

// An assistant is asked the same thing, and names the diner.
export function AnswerArt({ framed }: { framed?: boolean }) {
  return (
    <Stage bare={!framed} plain label="an AI assistant asked where to eat breakfast, answering with the diner" ground={framed ? "radial-gradient(90% 90% at 75% 10%, #cf2a2c, #a81522 55%, #7d0c19)" : undefined}>
      <Inset on={framed}>
      <In className="right-0 top-6 max-w-[520px] rounded-[34px] rounded-br-[10px] bg-[#5f0a14] px-9 py-6 text-[32px] leading-[42px] text-white">
        <span className="relative block">Where&apos;s good for breakfast near me?</span>
      </In>
      <In i={3} className={`inset-x-0 top-[196px] rounded-[34px] rounded-tl-[10px] bg-white px-10 pb-11 pt-9 text-[#1f1f1f] ${LIT}`}>
        <Big className="text-[72px] leading-[82px] text-[#c81e27]">Your Diner</Big>
        <p className="mt-3 text-[30px] leading-[42px]">Eggs any way, all day. It&apos;s four minutes away, with a table at 10:30.</p>
      </In>
      <In i={5} className="left-[250px] top-[462px]">
        <Plate className="left-0 top-0 w-[470px]" />
      </In>
      <In i={6} className="left-0 top-[500px]">
        <span className="grid gap-3.5">
          <Tiles ids={["chatgpt", "claude", "gemini"]} />
          <Tiles ids={["perplexity", "copilot", "grok"]} />
        </span>
      </In>
      </Inset>
    </Stage>
  );
}

// And the table is booked, straight into the diner's calendar.
export function BookedArt({ framed }: { framed?: boolean }) {
  return (
    <Stage bare={!framed} plain label="a table for two booked on the diner's website, in its calendar" ground={framed ? "radial-gradient(90% 90% at 75% 10%, #2f659f, #17406f 55%, #0b2444)" : undefined}>
      <Inset on={framed}>
      <In className={`left-0 top-6 w-[430px] rounded-[34px] bg-[#fff3dc] px-10 pb-10 pt-9 text-[#0b2444] ${LIT}`}>
        <p className="flex items-center justify-between text-[28px] leading-9">
          Sunday <Marks ids={["googlecalendar"]} className="h-11 w-11" />
        </p>
        <Big className="mt-3 text-[132px] leading-[132px] text-[#c81e27]">10:30</Big>
        <p className="mt-3 text-[30px] leading-10">Table for two</p>
      </In>
      <In i={2} className="left-[70px] top-[300px]">
        <Plate className="left-0 top-0 w-[640px]" />
      </In>
      <In i={4} how="land" className="right-0 top-[212px] rounded-[34px] rounded-bl-[10px] bg-[#ffd98a] px-9 py-6 text-[30px] leading-10 text-[#3d0a0c] shadow-[0_24px_36px_-14px_rgb(0_10_30/0.7)]">
        See you then
      </In>
      </Inset>
    </Stage>
  );
}

// The diner's website in a window, with breakfast too big to stay inside it.
export function WebsiteHero() {
  return (
    <>
      <Stage first bare width={1200} height={660} label="a diner's website, with its menu and a button to book a table" className="max-sm:hidden">
        <div className="absolute inset-0 rounded-[28px] shadow-[-1px_-1px_0_rgb(255_255_255/0.4)]" style={{ background: "radial-gradient(90% 90% at 25% 5%, #2f659f, #17406f 55%, #0b2444)" }} />
        <In className="inset-x-14 top-10 flex items-center justify-between text-[24px] text-white">
          <Big className="text-[40px] text-[#ffd98a]">Your Diner</Big>
          <span className="flex items-center gap-12">
            <span>Menu</span>
            <span>Find us</span>
            <span className="rounded-full bg-[#c81e27] px-8 py-4 leading-7">Book a table</span>
          </span>
        </In>
        <In i={1} className="left-14 top-[168px]">
          <Big className="text-[170px] leading-[152px] text-[#fff3dc]">
            Breakfast,
            <br />
            all day
          </Big>
        </In>
        <In i={3} className="bottom-14 left-14 text-[28px] leading-9 text-white">
          Open now, until 3 PM
        </In>
        <In i={2} className="left-[520px] top-[318px]">
          <div className="spin-by w-[800px]">
            <Plate first className="!relative w-full" />
          </div>
        </In>
      </Stage>
      <Stage first bare height={720} label="a diner's website on a phone" className="sm:hidden">
        <div className="absolute inset-0 rounded-[44px] shadow-[-1px_-1px_0_rgb(255_255_255/0.4)]" style={{ background: "radial-gradient(90% 80% at 25% 5%, #2f659f, #17406f 55%, #0b2444)" }} />
        <In className="inset-x-9 top-9 flex items-center justify-between text-[26px] text-white">
          <Big className="text-[36px] text-[#ffd98a]">Your Diner</Big>
          <span className="rounded-full bg-[#c81e27] px-7 py-3.5 leading-8">Book a table</span>
        </In>
        <In i={1} className="left-9 top-[136px]">
          <Big className="text-[102px] leading-[96px] text-[#fff3dc]">
            Breakfast,
            <br />
            all day
          </Big>
        </In>
        <In i={2} className="left-[20px] top-[368px]">
          <div className="spin-by w-[720px]">
            <Plate first className="!relative w-full" />
          </div>
        </In>
      </Stage>
    </>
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
        <In i={2} at={0.2} className="left-9 top-[392px] rounded-[32px] rounded-bl-[10px] bg-white px-8 py-5">
          Table for six on Sunday?
        </In>
        <In i={3} at={1.1} className="bottom-9 right-9 flex items-center gap-5 rounded-[32px] rounded-br-[10px] bg-[#ffd98a] py-5 pl-6 pr-8">
          <Marks ids={["googlecalendar"]} className="h-11 w-11" />
          Booked for 10 AM
        </In>
      </div>
    </Stage>
  );
}

export const serviceArt: Partial<Record<ServiceId, React.ReactNode>> = { website: <WebsiteArt />, seo: <SeoArt />, profile: <ProfileArt />, automation: <AutomationArt /> };
