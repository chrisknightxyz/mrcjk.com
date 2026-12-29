// The site's pictures: dark, drawn in code, always the same in light and dark mode.
// They are pictures of screens, so their text is small and hidden from screen readers; the label says what they show.

const Edge = "border-l border-t border-white/40 shadow-[-1px_-1px_0_rgba(255,255,255,0.12),-24px_30px_60px_rgba(0,0,0,0.6)]";

function Scene({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`dark relative overflow-hidden rounded-xl bg-[radial-gradient(120%_90%_at_70%_0%,rgb(var(--surface)),rgb(var(--canvas))_60%)] text-ink ring-1 ring-inset ring-ink/5 ${className}`}>
      <div aria-hidden="true" className="contents">
        {children}
      </div>
    </div>
  );
}

const Bars = ({ widths }: { widths: string[] }) => (
  <>
    {widths.map((w, i) => (
      <span key={i} className={`mt-2 block h-1.5 rounded-full bg-ink/10 ${w}`} />
    ))}
  </>
);

// Three pages of a website, fanned out.
export function DesignScene() {
  const pages: [string, string][] = [
    ["Contact", "left-[-6%] top-[52%] opacity-40 blur-[1.5px]"],
    ["Services", "left-[14%] top-[30%] opacity-75"],
    ["Home", "left-[36%] top-[8%]"],
  ];
  return (
    <Scene label="Example: three pages of a website" className="aspect-square md:aspect-[4/5]">
      <div className="absolute inset-0 [perspective:900px]">
        <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(18deg)_rotateY(-28deg)_rotateZ(8deg)]">
          {pages.map(([name, at]) => (
            <div key={name} className={`absolute h-[58%] w-[74%] rounded-2xl bg-gradient-to-br from-surface to-canvas p-5 ${Edge} ${at}`}>
              <p className="text-[18px]">{name}</p>
              <div className="mt-4 h-[38%] rounded-lg bg-gradient-to-br from-ink/20 to-ink/5" />
              <Bars widths={["w-4/5", "w-3/5"]} />
              <span className="mt-4 block h-6 w-20 rounded-full bg-ink/90" />
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}

// Search results, one behind the other, with yours in front.
export function SearchScene() {
  return (
    <Scene label="Example: your business in front in a list of search results" className="aspect-square md:aspect-[4/5]">
      <div className="absolute inset-0 [perspective:800px]">
        <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(24deg)_rotateY(22deg)_rotateZ(-6deg)]">
          {[4, 3, 2, 1].map((n) => (
            <div key={n} className={`absolute left-[16%] w-[76%] rounded-xl bg-gradient-to-br from-surface to-canvas px-5 pb-10 pt-4 ${Edge}`} style={{ top: `${56 - n * 13}%`, opacity: 0.85 - n * 0.17, transform: `translateZ(${-n * 46}px)` }}>
              <Bars widths={["w-1/3", "w-3/5"]} />
            </div>
          ))}
          <div className={`absolute left-[16%] top-[56%] w-[76%] rounded-xl bg-gradient-to-br from-line to-stone p-5 ${Edge}`}>
            <p className="text-[12px] text-body">yourbusiness.com</p>
            <p className="mt-1.5 text-[19px] leading-6">Plumber in Austin, TX</p>
            <Bars widths={["w-full", "w-4/5"]} />
          </div>
        </div>
      </div>
    </Scene>
  );
}

// A question to an AI assistant, and an answer that names you.
export function AnswerScene() {
  return (
    <Scene label="Example: an AI assistant names your business in its answer" className="aspect-square md:aspect-[4/5]">
      <div className="absolute inset-0 [perspective:900px]">
        <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(14deg)_rotateY(-20deg)_rotateZ(3deg)]">
          <div className={`absolute left-[14%] top-[14%] h-[90%] w-[92%] rounded-3xl bg-gradient-to-br from-surface to-canvas p-6 ${Edge}`}>
            <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-ink/15 px-4 py-2.5 text-[15px] leading-5">Who can fix a burst pipe tonight?</p>
            <Bars widths={["w-4/5", "w-2/3"]} />
            <p className="mt-5 text-[22px] leading-7">Your Plumbing Co.</p>
            <p className="text-[13px] text-body">Austin, TX · Open now</p>
            <Bars widths={["w-11/12", "w-4/5", "w-1/2"]} />
            <span className="mt-6 block h-10 rounded-full border border-ink/15" />
          </div>
        </div>
      </div>
    </Scene>
  );
}

// A homepage, filling the middle of the moving picture.
export function SiteScreen({ biz, nav, tag, title, ctas, tone }: { biz: string; nav: string[]; tag: string; title: string; ctas: [string, string]; tone: string }) {
  return (
    <div className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between pb-4 text-[13px]">
        <p className="text-[17px]">{biz}</p>
        <p className="flex gap-5 text-muted">
          {nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </p>
      </div>
      <div className={`flex h-[250px] flex-col justify-end rounded-xl p-7 ${tone}`}>
        <p className="text-[13px] text-body">{tag}</p>
        <p className="mt-2 max-w-[380px] text-balance text-[38px] leading-[42px] tracking-[-0.02em]">{title}</p>
        <p className="mt-5 flex gap-2.5 text-[14px] font-medium">
          <span className="rounded-full bg-ink px-5 py-2 text-canvas">{ctas[0]}</span>
          <span className="rounded-full bg-ink/10 px-5 py-2">{ctas[1]}</span>
        </p>
      </div>
      <div className="mt-4 grid flex-1 grid-cols-3 gap-4 text-[15px]">
        {nav.map((n) => (
          <p key={n} className="rounded-xl bg-ink/5 p-4">
            {n}
            <Bars widths={["w-4/5", "w-3/5"]} />
          </p>
        ))}
      </div>
    </div>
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
      <div className="mt-4 flex items-center justify-between rounded-xl bg-ink/5 px-5 py-4 text-[15px]">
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
