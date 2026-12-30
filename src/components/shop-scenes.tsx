import Image from "next/image";
import { Gloock } from "next/font/google";
import { Marks } from "@/components/logos";
import { In, Stage } from "@/components/stage";
import { discoveredBy, type LogoId } from "@/content/site";

// One month on the retainer, for one example flower shop: what it asked for, and what it got.
// Every picture is drawn on a 640px square and scaled as one piece, so no text in it may be under 21px.
// The same bouquet, or one rose, is in all nine. `at` is the bouquet's left, top, size and turn; `rose` is the rose's left, top and width;
// `behind` and `front` are what's either side of them.

const serif = Gloock({ subsets: ["latin"], weight: "400", preload: false });
const WINE = "#4a0d23";

export function Bouquet({ sizes }: { sizes: string }) {
  return <Image src="/examples/bouquet.webp" alt="" width={940} height={1097} sizes={sizes} className="h-auto w-full max-w-none" />;
}
const Rose = ({ sizes }: { sizes: string }) => <Image src="/examples/peach-rose.webp" alt="" width={1000} height={1032} sizes={sizes} className="h-auto w-full max-w-none" />;

// What travels between the pictures: the bouquet standing on something, or a single rose. The bouquet shrinks into the
// rose, or grows out of it, and both stay solid all the way.
export function Carried({ job, sizes }: { job: Job; sizes: string }) {
  const [x, y, size, turn] = job.at;
  const r = job.rose;
  return (
    <>
      <div data-gone={r && ""} className="carry absolute left-0 top-0 z-[5] w-[470px] origin-top-left" style={{ transform: r ? `translate(${r[0] + r[2] / 2 - 12}px, ${r[1] + r[2] / 2 - 14}px) scale(0.05)` : `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size})` }}>
        <span className="absolute left-[150px] top-[508px] h-[52px] w-[230px] rounded-[50%] bg-[rgb(30_4_12/0.55)] blur-[12px]" />
        <span className="absolute left-[186px] top-[528px] h-[20px] w-[130px] rounded-[50%] bg-[rgb(20_2_8/0.6)] blur-[4px]" />
        <div className="relative">
          <Bouquet sizes={sizes} />
        </div>
      </div>
      <div data-gone={r ? undefined : ""} className="carry absolute left-0 top-0 z-[6] w-[400px] origin-top-left drop-shadow-[10px_24px_18px_rgb(40_5_18/0.4)]" style={{ transform: r ? `translate(${r[0]}px, ${r[1]}px) scale(${r[2] / 400})` : `translate(${x + 122 * size}px, ${y + 160 * size}px) rotate(-70deg) scale(${size * 0.24})` }}>
        <Rose sizes={sizes} />
      </div>
    </>
  );
}
// What the vase stands on.
const Table = ({ y, tone }: { y: number; tone: string }) => <div className="absolute inset-x-0 bottom-0 border-t border-white/15" style={{ top: y, background: tone }} />;

// The shop's mark: a peony in three rings.
function Bloom({ className = "", drawn }: { className?: string; drawn?: boolean }) {
  const ring = (n: number, r: number, rx: number, ry: number, turn: number) =>
    Array.from({ length: n }, (_, i) => <ellipse key={`${n}-${i}`} cx="50" cy={50 - r} rx={rx} ry={ry} pathLength={1} transform={`rotate(${(360 / n) * i + turn} 50 50)`} style={drawn ? { animationDelay: `${500 + i * 60 + n * 30}ms` } : undefined} />);
  return (
    <svg viewBox="0 0 100 100" className={`${drawn ? "ink-in" : ""} ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6">
      {ring(8, 30, 13, 17, 0)}
      {ring(6, 17, 9, 12, 15)}
      <circle cx="50" cy="50" r="5" fill="currentColor" stroke="none" />
    </svg>
  );
}

const Serif = ({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) => (
  <p className={`${serif.className} tracking-[-0.025em] ${className}`} style={style}>
    {children}
  </p>
);
const Card = "rounded-[28px] shadow-[-1px_-1px_0_rgb(255_255_255/0.7),0_36px_60px_-18px_rgb(40_5_18/0.45)]";
const Wordmark = ({ className = "" }: { className?: string }) => (
  <p className={`flex items-center gap-3 text-[25px] leading-none ${serif.className} ${className}`}>
    <Bloom className="h-10 w-10" /> Your Flower Shop
  </p>
);

export type Job = { ask: string; what: string; got: string; day: number; logos: LogoId[]; ground: string; at: [number, number, number, number]; rose?: [number, number, number]; behind?: React.ReactNode; front: React.ReactNode };

export const jobs: Job[] = [
  {
    ask: "We need a proper logo",
    what: "Branding",
    got: "a logo on a printed tag, tied to a bouquet",
    day: 2,
    logos: ["figma"],
    ground: `radial-gradient(90% 90% at 30% 10%, #7d1f3f, ${WINE} 60%, #2c0614)`,
    at: [176, 40, 0.95, 0],
    behind: (
      <>
        <Bloom drawn className="absolute -left-[150px] -top-[130px] h-[760px] w-[760px] text-[#f6b7a3]/25 [stroke-width:0.5]" />
        <Table y={500} tone="linear-gradient(180deg, #5e1530, #2a0512)" />
      </>
    ),
    front: (
      <>
        <svg viewBox="0 0 640 640" className="absolute inset-0" fill="none" stroke="#e9cdbb" strokeWidth="2.5">
          <path d="M186 262C240 214 336 360 402 404" className="arrive" style={{ animationDelay: "380ms" }} />
        </svg>
        <In className="left-[44px] top-[214px]">
          <div className="flex h-[362px] w-[268px] -rotate-[5deg] flex-col items-center bg-[linear-gradient(135deg,#fffaf4,#f0dfd2)] pt-[72px] text-[#4a0d23] shadow-[-1px_-1px_0_#fff,0_40px_60px_-16px_rgb(0_0_0/0.65)] [clip-path:polygon(18%_0,82%_0,100%_13%,100%_100%,0_100%,0_13%)]">
            <span className="absolute top-[24px] h-[22px] w-[22px] rounded-full bg-[#5a1730] shadow-[inset_2px_3px_4px_rgb(0_0_0/0.6)]" />
            <Bloom drawn className="h-[132px] w-[132px]" />
            <Serif className="mt-5 text-center text-[37px] leading-[38px]">
              Your
              <br />
              Flower Shop
            </Serif>
            <p className="mt-4 text-[21px] leading-6">Chicago</p>
          </div>
        </In>
      </>
    ),
  },
  {
    ask: "Can we have a page for weddings?",
    what: "New pages",
    got: "a wedding page with a form to check the date",
    day: 4,
    logos: ["nextjs", "vercel"],
    ground: `linear-gradient(150deg, #fffaf5, #f6e2d9)`,
    at: [0, 0, 1, 0],
    rose: [330, 270, 288],
    front: (
      <div className="text-[#4a0d23]">
        <In className="inset-x-9 top-8 flex items-center justify-between">
          <Wordmark />
          <p className="text-[21px]">Weddings</p>
        </In>
        <In i={1} className="left-9 top-[106px]">
          <Serif className="text-[92px] leading-[84px]">Say yes</Serif>
        </In>
        <In i={2} className="left-9 top-[190px]">
          <Serif className="text-[92px] leading-[84px]">to peach</Serif>
        </In>
        <In i={3} className={`bottom-9 left-9 w-[286px] bg-white p-6 ${Card}`}>
          <dl className="grid gap-3 text-[21px] leading-6">
            <div className="flex justify-between border-b border-[#4a0d23]/15 pb-3">
              <dt className="opacity-65">Date</dt>
              <dd>June 12</dd>
            </div>
            <div className="flex justify-between">
              <dt className="opacity-65">Guests</dt>
              <dd>80</dd>
            </div>
          </dl>
          <p className="mt-5 rounded-full bg-[#4a0d23] py-3.5 text-center text-[21px] leading-6 text-white">Check my date</p>
        </In>
      </div>
    ),
  },
  {
    ask: "Can people buy online?",
    what: "Online stores",
    got: "a store page selling the peach vase",
    day: 7,
    logos: ["shopify", "stripe"],
    ground: "radial-gradient(80% 80% at 40% 20%, #ffd3bd, #f0a184 75%)",
    at: [208, 104, 0.71, 0],
    behind: <Table y={462} tone="linear-gradient(180deg, #ffc4a8, #e98f70)" />,
    front: (
      <div className="text-[#4a0d23]">
        <In className="left-9 top-8">
          <Serif className="text-[76px] leading-[70px]">
            Peach
            <br />
            vase
          </Serif>
        </In>
        <In i={1} className="right-9 top-10 text-right">
          <Serif className="text-[58px] leading-[60px]">$69</Serif>
          <p className="text-[21px] leading-6">Delivered</p>
        </In>
        <In i={2} className={`inset-x-9 bottom-9 flex items-center justify-between bg-white p-4 pl-7 ${Card}`}>
          <p className="flex gap-6 text-[21px]">
            <span className="opacity-60">Small</span>
            <span className="underline decoration-2 underline-offset-8">Medium</span>
            <span className="opacity-60">Large</span>
          </p>
          <p className="rounded-full bg-[#4a0d23] px-8 py-4 text-[21px] leading-6 text-white">Add to bag</p>
        </In>
      </div>
    ),
  },
  {
    ask: "The peach vase is $74 now",
    what: "Fixes and changes",
    got: "the new price, changed everywhere",
    day: 8,
    logos: ["shopify", "googlemaps"],
    ground: "radial-gradient(80% 80% at 70% 10%, #f17a5d, #cf4631 75%)",
    at: [4, 214, 0.66, 0],
    behind: <Table y={532} tone="linear-gradient(180deg, #e2563f, #a92f1d)" />,
    front: (
      <div className="text-white">
        <In className="left-[372px] top-10">
          <Serif className="relative w-fit text-[88px] leading-[88px] text-[#ffe6dc]">
            $69
            <span className="strike absolute -left-2 -right-2 top-[48px] h-[7px] origin-left -rotate-6 rounded-full bg-[#4a0d23]" />
          </Serif>
        </In>
        <In i={4} className="left-[352px] top-[126px]">
          <Serif className="text-[184px] leading-[200px]">$74</Serif>
        </In>
        <In i={6} className="bottom-10 left-[376px] grid gap-2.5 text-[23px] leading-7">
          {["Website", "Store", "Google"].map((x) => (
            <p key={x} className="flex items-center gap-3">
              <svg viewBox="0 0 16 16" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 8.5l3.3 3L13 4.5" />
              </svg>
              {x}
            </p>
          ))}
        </In>
      </div>
    ),
  },
  {
    ask: "We're open Sundays now",
    what: "Google Business Profile",
    got: "the shop on the map, with its new Sunday hours",
    day: 10,
    logos: ["google", "googlemaps"],
    ground: "#e9e4da",
    at: [44, 306, 0.54, 0],
    behind: (
      <>
      <svg viewBox="0 0 640 640" className="absolute inset-0">
        <rect width="640" height="640" fill="#e9e4da" />
        <path d="M470-10C440 120 560 190 520 330S600 560 570 650H650V-10Z" fill="#a9cfe0" />
        <path d="M-10 60 170 20l40 150L30 215-10 190Z" fill="#bcd6b0" />
        <path d="M250 330l120-30 30 110-120 34Z" fill="#bcd6b0" />
        <g stroke="#fff" fill="none">
          <path d="M-20 262 660 96M-20 452 660 300M60-20 200 660M262-20 420 660" strokeWidth="22" />
          <path d="M-20 130 480 10M-20 352 540 224M150-20 300 660M360-20 500 560M-20 560 600 420" strokeWidth="9" />
        </g>
        <path d="M-20 262 660 96" stroke="#f6d27c" strokeWidth="13" />
        <g fill="#6d675c" fontSize="21" fontFamily="inherit">
          <text transform="translate(28 236) rotate(-13.7)">Clark St</text>
          <text transform="translate(504 356) rotate(76)" fill="#3f7f99">
            River
          </text>
        </g>
      </svg>
      <div className={`absolute inset-x-8 bottom-8 h-[270px] bg-white ${Card}`} />
      </>
    ),
    front: (
      <>
        <In i={1} className="left-[318px] top-[44px]">
          <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full bg-[#4a0d23] text-[#ffd9c9] shadow-[-1px_-1px_0_rgb(255_255_255/0.5),0_26px_34px_-8px_rgb(40_5_18/0.6)] after:absolute after:-bottom-[13px] after:h-8 after:w-8 after:rotate-45 after:bg-[#4a0d23]">
            <Bloom className="relative z-10 h-[78px] w-[78px]" />
          </div>
        </In>
        <In i={2} className="bottom-8 left-[312px] right-8 h-[270px] pr-6 pt-7 text-[#1c1c1c]">
          <Serif className="text-[33px] leading-9 text-[#4a0d23]">Your Flower Shop</Serif>
          <p className="mt-1 text-[21px] leading-7 text-[#5c5c5c]">Florist, Clark St</p>
          <p className="mt-3 text-[21px] leading-7">
            <span className="text-[#137333]">Open Sunday</span>
            <br />
            10 AM to 4 PM
          </p>
          <p className="mt-4 flex gap-2.5 text-[21px] leading-6">
            <span className="rounded-full bg-[#1a56c4] px-5 py-2.5 text-white">Directions</span>
            <span className="rounded-full bg-[#e6eefc] px-5 py-2.5 text-[#174ea6]">Call</span>
          </p>
        </In>
      </>
    ),
  },
  {
    ask: "Can ChatGPT find us?",
    what: "SEO and AEO",
    got: "an AI assistant's answer that names the shop",
    day: 13,
    logos: ["google", "chatgpt", "claude", "gemini", "perplexity"],
    ground: "radial-gradient(90% 80% at 75% 10%, #2c5140, #14281f 60%, #0a1510)",
    at: [0, 0, 1, 0],
    rose: [316, 256, 300],
    front: (
      <div className="text-[#f3efe6]">
        <In className="right-9 top-9 rounded-[30px] rounded-br-[8px] bg-[#f3efe6] px-7 py-5 text-[25px] leading-8 text-[#14281f]">Who does wedding flowers in Chicago?</In>
        <In i={3} className="left-9 top-[150px] w-[330px]">
          <Serif className="text-[62px] leading-[58px] text-[#ffc7ae]">Your Flower Shop</Serif>
        </In>
        <In i={5} className="left-9 top-[288px] w-[270px] text-[25px] leading-[34px]">Weddings of up to 120 guests, with dates open in June. They deliver across the city.</In>
        <In i={7} className="bottom-9 left-9 flex gap-4">
          {discoveredBy.slice(0, 5).map((id) => (
            <span key={id} className="flex h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-white">
              <span className="contents [&_img]:!invert-0">
                <Marks ids={[id]} className="h-7 w-7" />
              </span>
            </span>
          ))}
        </In>
      </div>
    ),
  },
  {
    ask: "We need a Mother's Day poster",
    what: "Design",
    got: "a printed poster that says Call mom, with a rose for the o",
    day: 15,
    logos: ["figma", "instagram"],
    ground: "radial-gradient(80% 80% at 30% 10%, #ffd27a, #f0a932 80%)",
    at: [0, 0, 1, 0],
    rose: [213, 316, 150],
    front: (
      <div className="text-[#4a0d23]">
        <In className="inset-x-9 top-8 flex justify-between text-[24px] leading-8">
          <Wordmark />
          <p>Sunday, May 9</p>
        </In>
        <In i={1} className="left-9 top-[92px]">
          <Serif className="text-[188px] leading-[180px]">Call</Serif>
        </In>
        <In i={2} className="left-9 top-[272px]">
          <Serif className="whitespace-nowrap text-[188px] leading-[180px]">
            m<span className="inline-block w-[148px]" />
            m.
          </Serif>
        </In>
        <In i={4} className="inset-x-9 bottom-9 flex items-center justify-between border-t-2 border-[#4a0d23] pt-6 text-[27px] leading-8">
          <p>Or send her the peach vase</p>
          <p>$74</p>
        </In>
      </div>
    ),
  },
  {
    ask: "Now run ads for it",
    what: "Ads",
    got: "the same ad in two sizes, for Instagram and Google",
    day: 17,
    logos: ["googleads", "meta", "instagram"],
    ground: `radial-gradient(90% 90% at 80% 10%, #8c2547, ${WINE} 60%, #2c0614)`,
    at: [66, 214, 0.55, 0],
    behind: (
      <>
        <div className="absolute left-9 top-9 h-[562px] w-[322px] overflow-hidden rounded-[36px] bg-[linear-gradient(160deg,#ffd9c6,#f0a184)] shadow-[-1px_-1px_0_rgb(255_255_255/0.7),0_40px_70px_-14px_#000]" />
        <div className="absolute right-9 top-[150px] h-[300px] w-[222px] overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#ffd98f,#f0a932)] shadow-[-1px_-1px_0_rgb(255_255_255/0.7),0_40px_70px_-14px_#000]">
          <div className="absolute left-[33px] top-[122px] w-[156px]">
            <Rose sizes="220px" />
          </div>
        </div>
      </>
    ),
    front: (
      <div className="text-[#4a0d23]">
        <In className="left-[64px] top-[62px] w-[270px]">
          <p className="text-[21px] leading-6">Ad</p>
          <Serif className="mt-2 text-[56px] leading-[52px]">There by five today</Serif>
        </In>
        <In i={3} className="bottom-[62px] left-[64px] w-[266px] rounded-full bg-[#4a0d23] py-4 text-center text-[22px] leading-6 text-white">Order by 2 PM</In>
        <In i={2} className="right-[52px] top-[170px] w-[190px]">
          <p className="text-[21px] leading-5">Ad</p>
          <Serif className="mt-1 text-[34px] leading-[34px]">Mom said peach</Serif>
        </In>
        <In i={4} className="bottom-[74px] right-9 flex w-[222px] items-center justify-center gap-5">
          <Marks ids={["instagram", "meta", "googleads"]} className="h-10 w-10" />
        </In>
      </div>
    ),
  },
  {
    ask: "Can something answer texts for me?",
    what: "AI automation",
    got: "a customer's text answered, and a bouquet sold",
    day: 21,
    logos: ["claude", "whatsapp", "googlecalendar"],
    ground: "linear-gradient(160deg, #f9e9e2, #eccabc)",
    at: [314, 164, 0.52, 0],
    behind: <div className={`absolute right-9 top-[160px] h-[310px] w-[338px] bg-[#4a0d23] ${Card} !rounded-br-[10px]`} />,
    front: (
      <div className="text-[24px] leading-8 text-[#2c0614]">
        <In className="left-9 top-5 rounded-[30px] rounded-bl-[10px] bg-white px-7 py-5">Do you deliver today?</In>
        <In i={3} className="right-9 top-[104px] rounded-[30px] rounded-br-[10px] bg-[#4a0d23] px-7 py-5 text-white">Yes, this one can be there by 5</In>
        <In i={4} className="left-10 top-[262px]">
          <Serif className="text-[62px] leading-[60px] text-[#4a0d23]">
            6:50
            <br />
            AM
          </Serif>
        </In>
        <In i={5} className="left-9 top-[396px] rounded-[30px] rounded-bl-[10px] bg-white px-7 py-5">Perfect, sold</In>
        <In i={7} className={`inset-x-9 bottom-9 flex items-center justify-between bg-[#1f3a2c] px-8 py-6 text-white ${Card}`}>
          <p>
            New order
            <span className="block text-[21px] leading-7 opacity-75">Answered before you opened</span>
          </p>
          <Serif className="text-[52px] leading-[56px]">$74</Serif>
        </In>
      </div>
    ),
  },
];

// One of them on its own.
export function ShopPicture({ n }: { n: number }) {
  const job = jobs[n];
  return (
    <Stage label={job.got} ground={job.ground}>
      {job.behind}
      <Carried job={job} sizes="(min-width: 1024px) 400px, 90vw" />
      <div className="absolute inset-0 z-10">{job.front}</div>
    </Stage>
  );
}
