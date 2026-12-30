import { ExampleShot } from "@/components/example-shot";
import { designTools, discoveredBy, logos, type LogoId } from "@/content/site";

// The site's pictures: dark, drawn in code, always the same in light and dark mode.
// They are pictures of screens, so their text is small and hidden from screen readers; the label says what they show.

const Edge = "border-l border-t border-white/40 shadow-[-1px_-1px_0_rgba(255,255,255,0.12),-24px_30px_60px_rgba(0,0,0,0.6)]";

export function Scene({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`dark relative overflow-hidden rounded-xl bg-[radial-gradient(120%_90%_at_70%_0%,rgb(var(--surface)),rgb(var(--canvas))_60%)] text-ink ring-1 ring-inset ring-ink/5 ${className}`}>
      <div aria-hidden="true" className="contents">
        {children}
      </div>
    </div>
  );
}

// The real marks along the bottom of a picture: what it's made with, or where it's found.
const Tiles = ({ ids }: { ids: LogoId[] }) => (
  <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-2 bg-gradient-to-t from-canvas via-canvas/80 to-transparent p-4 pt-14 lg:p-5 lg:pt-16">
    {ids.map((id) => (
      <span key={id} className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-surface ring-1 ring-inset ring-ink/10 lg:h-10 lg:w-10 lg:rounded-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logos[id].src} alt="" className={`h-4 w-4 object-contain lg:h-5 lg:w-5 ${logos[id].mono ? "invert" : ""}`} />
      </span>
    ))}
  </div>
);
export const names = (ids: LogoId[]) => ids.map((id) => logos[id].name).join(", ");

// The three pictures below loop (globals.css), all from a resting frame: paused, or with reduced
// motion, they show that frame. `at` is how far into its loop, in seconds, a part starts.
const at = (seconds: number) => ({ animationDelay: `${-seconds}s` });

// Pages of one example website, dealt one after the other from the back to the front.
export function DesignScene() {
  const pages: [string, string, number, number][] = [
    ["Visit", "restaurants", 100, 1.5],
    ["Menu", "restaurants", 52, 4.5],
    ["Home", "restaurants", 0, 7.5],
  ];
  return (
    <Scene label={`Example: the pages of a restaurant's website, one after the other. Made with ${names(designTools)}`} className="aspect-square md:aspect-[4/5]">
      <div className="absolute inset-0 [perspective:900px]">
        <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(18deg)_rotateY(-28deg)_rotateZ(8deg)]">
          {pages.map(([name, shot, down, start]) => (
            <div key={name} style={at(start)} className={`deal absolute left-[24%] top-[7%] h-[62%] w-[92%] overflow-hidden rounded-2xl bg-surface ${Edge}`}>
              <p className="flex h-9 items-center px-4 text-[14px]">{name}</p>
              <ExampleShot name={shot} at={down} sizes="420px" className="!h-[calc(100%-36px)] object-left" />
            </div>
          ))}
        </div>
      </div>
      <Tiles ids={designTools} />
    </Scene>
  );
}

// Search results, with yours climbing to the front.
export function SearchScene() {
  const card = "absolute left-[10%] top-[47%] h-[27cqh] w-[84%] rounded-2xl p-4 lg:p-5";
  const result = (url: string, title: string, text: string) => (
    <>
      <p className="truncate text-[12px] leading-4 text-body">{url}</p>
      <p className="mt-1 whitespace-nowrap text-[17px] leading-6 md:max-lg:text-[14px]">{title}</p>
      <p className="mt-1 text-[13px] leading-[18px] text-body md:max-lg:hidden">{text}</p>
    </>
  );
  const others: [string, [string, string, string]][] = [
    ["slip-3", ["a-directory.com", "10 plumbers near you", "Compare local companies and leave your number."]],
    ["slip-2", ["a-forum.com", "Burst pipe, who do I call?", "Six replies. Turn the water off first, then call."]],
    ["slip-1", ["another-plumber.com", "Plumbing services", "Repairs, drains and water heaters. Office hours only."]],
  ];
  return (
    <Scene label="Example: a plumber climbs to the front of a list of Google search results" className="aspect-square md:aspect-[4/5]">
      <div className="absolute inset-0 [container-type:size] [perspective:800px]">
        <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(24deg)_rotateY(22deg)_rotateZ(-6deg)]">
          {others.map(([n, r]) => (
            <div key={n} style={at(6.5)} className={`${n} ${card} bg-[rgb(var(--surface))] ${Edge}`}>
              {result(...r)}
            </div>
          ))}
          <div style={at(6.5)} className={`climb ${card} bg-ink text-canvas shadow-[-24px_30px_60px_rgba(0,0,0,0.6)] [&_p]:text-canvas`}>
            {result("yourplumbingco.com", "Burst pipe repair in Austin", "Open now, day and night. One price, agreed before we start.")}
          </div>
        </div>
      </div>
      <Tiles ids={["google"]} />
    </Scene>
  );
}

// A question to an AI assistant, and an answer that arrives and names you.
export function AnswerScene() {
  const say = (i: number, className: string, children: React.ReactNode) => (
    <span style={at(6.5 - i * 0.35)} className={`say block ${className}`}>
      {children}
    </span>
  );
  return (
    <Scene label={`Example: an AI assistant names a plumber in its answer. For ${names(discoveredBy)}`} className="aspect-square md:aspect-[4/5]">
      <div className="absolute inset-0 [perspective:900px]">
        <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(14deg)_rotateY(-20deg)_rotateZ(3deg)]">
          <div className={`absolute left-[8%] top-[8%] h-[100%] w-[92%] rounded-3xl bg-gradient-to-br from-surface to-canvas p-5 lg:p-6 ${Edge}`}>
            <p style={at(6.5)} className="ask ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[16px] leading-6 text-canvas">Who can fix a burst pipe tonight?</p>
            <div className="relative mt-5 text-[16px] leading-6 text-body">
              <span style={at(6.5)} className="think absolute left-0 top-0 flex gap-1.5">
                {[0, 1, 2].map((n) => (
                  <span key={n} className="h-2 w-2 rounded-full bg-ink/60" />
                ))}
              </span>
              {say(0, "", "One in Austin is open now:")}
              {say(1, "mt-2 text-[24px] leading-8 text-ink", "Your Plumbing Co.")}
              {say(2, "mt-2", "They answer day and night, and agree the price before they start.")}
              {say(3, "mt-2 text-ink", "Call 512-555-0142")}
            </div>
          </div>
        </div>
      </div>
      <Tiles ids={discoveredBy} />
    </Scene>
  );
}

// An assistant answering a customer, for the AI page's moving picture.
export function CallScreen() {
  const talk = ["Hi, do you have anything Thursday morning?", "Yes. 9:30 or 11:00. Which suits you?", "9:30 please."];
  return (
    <div className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between pb-5 text-[13px]">
        <p className="text-[17px]">Your assistant</p>
        <p className="font-mono text-muted">On a call 0:42</p>
      </div>
      <div className="flex-1 space-y-3 rounded-xl bg-[radial-gradient(90%_130%_at_85%_10%,#5a5fc0,#24265a_45%,#0e0e18_80%)] p-7 text-[17px] leading-6">
        {talk.map((t, i) => (
          <p key={t} className={`w-fit max-w-[80%] rounded-2xl px-5 py-3 ${i === 1 ? "ml-auto rounded-br-md bg-ink text-canvas" : "rounded-bl-md bg-ink/15"}`}>
            {t}
          </p>
        ))}
        <span className="flex h-16 items-end gap-1.5 pt-6">
          {[10, 22, 34, 18, 40, 26, 14, 30, 38, 20, 12, 28, 36, 16, 24, 10, 32, 20, 12, 26].map((h, i) => (
            <span key={i} className="w-1.5 rounded-full bg-ink/40" style={{ height: h }} />
          ))}
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-ink/5 px-5 py-4 text-[16px]">
        <p>Booked for Thursday, 9:30 AM</p>
        <p className="text-muted">Text sent</p>
      </div>
    </div>
  );
}

// Line drawings: many calls to one answer, a job that runs itself, one brain across a business.
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, pathLength: 1 } as const;
export const drawings: Record<string, React.ReactNode> = {
  calls: (
    <>
      {[-56, -40, -24, -8, 8, 24, 40, 56].map((y) => (
        <path key={y} d={`M20 ${80 + y}C60 ${80 + y} 70 80 104 80`} {...line} opacity={0.5} />
      ))}
      <circle cx="110" cy="80" r="6" {...line} />
      <path d="M116 80h40" {...line} />
      <circle cx="158" cy="80" r="3" fill="currentColor" />
    </>
  ),
  loop: (
    <>
      <circle cx="90" cy="80" r="50" {...line} />
      {[[90, 30], [140, 80], [90, 130], [40, 80]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="6" {...line} fill="rgb(var(--canvas))" />
      ))}
    </>
  ),
  network: (
    <>
      <rect x="80" y="20" width="20" height="20" {...line} />
      <path d="M90 40v20M40 80V60h100v20M40 100v14M140 100v14M20 128v-14h40v14M120 128v-14h40v14" {...line} opacity={0.6} />
      <rect x="30" y="80" width="20" height="20" {...line} />
      <rect x="130" y="80" width="20" height="20" {...line} />
      {[13, 53, 113, 153].map((x) => (
        <rect key={x} x={x} y="128" width="14" height="14" {...line} />
      ))}
    </>
  ),
  form: (
    <>
      <path d="M50 20h56l24 24v96H50zM106 20v24h24" {...line} />
      <path d="M64 64h36M64 84h50M64 104h28" {...line} opacity={0.6} />
    </>
  ),
  draft: (
    <>
      <rect x="26" y="34" width="128" height="92" {...line} />
      <path d="M26 52h128" {...line} />
      <path d="M42 72h46M42 88h60M42 104h28" {...line} opacity={0.6} />
      <rect x="116" y="70" width="24" height="40" fill="currentColor" opacity={0.85} />
    </>
  ),
  launch: (
    <>
      <path d="M20 126h140" {...line} pathLength={undefined} className="still" opacity={0.6} strokeDasharray="2 4" />
      <path d="M20 118h32v-18h32V76h32V44h36" {...line} />
      <circle cx="154" cy="44" r="6" {...line} fill="rgb(var(--canvas))" />
    </>
  ),
};
export function Drawing({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 180 160" aria-hidden="true" className={`draw ${className}`}>
      {drawings[name]}
    </svg>
  );
}
