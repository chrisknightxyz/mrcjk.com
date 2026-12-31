import { Reveal } from "@/components/reveal";

// What every website comes with, as eight line drawings from one drawing board: flat slabs seen from the same corner.
// Each draws itself as it arrives, and again when it's pointed at while the others step back.
type P = [number, number];
const C = Math.cos(Math.PI / 6);
const at = (x: number, y: number, z = 0): P => [(x - y) * C, (x + y) / 2 - z];
const path = (pts: P[], open = false) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}${open ? "" : "Z"}`;

// A rounded rectangle lying flat at height z.
function flat(x: number, y: number, w: number, d: number, z: number, r: number): P[] {
  const pts: P[] = [];
  const n = 5;
  for (const [cx, cy, a0] of [[x + w - r, y + d - r, 0], [x + r, y + d - r, 90], [x + r, y + r, 180], [x + w - r, y + r, 270]]) {
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + (90 * i) / n) * Math.PI) / 180;
      pts.push(at(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
    }
  }
  return pts;
}
// The outline around a set of points.
function hull(pts: P[]): P[] {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P[]) => {
    const h: P[] = [];
    for (const p of list) {
      while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop();
      h.push(p);
    }
    return h.slice(0, -1);
  };
  return [...half(s), ...half([...s].reverse())];
}

function Slab({ x, y, z = 0, w, d, h = 5, r = 7, solid }: { x: number; y: number; z?: number; w: number; d: number; h?: number; r?: number; solid?: boolean }) {
  const top = flat(x, y, w, d, z + h, r);
  return (
    <>
      <path pathLength={1} d={path(hull([...top, ...flat(x, y, w, d, z, r)]))} className={solid ? "solid" : "face"} />
      <path pathLength={1} d={path(top)} className={solid ? "solid" : "face"} />
    </>
  );
}
const Bar = ({ x, y, z, w, d = 5, solid }: { x: number; y: number; z: number; w: number; d?: number; solid?: boolean }) => <path pathLength={1} d={path(flat(x, y, w, d, z, d / 2))} className={solid ? "solid" : ""} />;
const Line = ({ pts }: { pts: [number, number, number][] }) => <path pathLength={1} d={path(pts.map((p) => at(...p)), true)} />;
const ring = (cx: number, cy: number, r: number, z: number, a = 0, b = 360) => Array.from({ length: 41 }, (_, i): [number, number, number] => [cx + r * Math.cos(((a + ((b - a) * i) / 40) * Math.PI) / 180), cy + r * Math.sin(((a + ((b - a) * i) / 40) * Math.PI) / 180), z]);
const Lift = ({ children }: { children: React.ReactNode }) => <g className="lift">{children}</g>;

const pin = () => {
  const [x, y] = at(8, -6, 6);
  return `M${x} ${y}C${x - 4} ${y - 14} ${x - 17} ${y - 24} ${x - 17} ${y - 37}a17 17 0 0 1 34 0c0 13-13 23-17 37Z`;
};
const [px, py] = at(8, -6, 6);

const items: { title: string; line: string; art: React.ReactNode }[] = [
  {
    title: "Up to 5 pages",
    line: "Need more? A price first",
    art: (
      <>
        {[0, 1, 2, 3].map((i) => (
          <Slab key={i} x={-42} y={-52} w={84} d={104} z={i * 15 - 34} h={3} />
        ))}
        <Lift>
          <Slab x={-42} y={-52} w={84} d={104} z={30} h={3} />
          <path pathLength={1} d={path(flat(-32, -40, 64, 42, 33, 4))} />
          <Bar x={-32} y={13} z={33} w={46} />
          <Bar x={-32} y={26} z={33} w={26} d={9} solid />
        </Lift>
      </>
    ),
  },
  {
    title: "Your own design",
    line: "Drawn for you, not a template",
    art: (
      <>
        <Slab x={-56} y={-56} w={112} d={112} z={-14} h={5} />
        {[-28, 0, 28].flatMap((k) => [<Line key={`x${k}`} pts={[[k, -56, -9], [k, 56, -9]]} />, <Line key={`y${k}`} pts={[[-56, k, -9], [56, k, -9]]} />]).map((l, i) => (
          <g key={i} opacity={0.35}>{l}</g>
        ))}
        <Lift>
          <path pathLength={1} d={`M${at(-40, 34, 6)}C${at(-40, -50, 6)} ${at(34, 46, 6)} ${at(40, -36, 6)}`} strokeWidth={2.2} />
          <Line pts={[[-40, 34, 6], [-40, -28, 6]]} />
          <Line pts={[[40, -36, 6], [34, 24, 6]]} />
          {([[-40, 34], [40, -36]] as const).map(([x, y]) => (
            <path pathLength={1} key={x} d={path(flat(x - 5, y - 5, 10, 10, 6, 1))} className="solid" />
          ))}
          {([[-40, -28], [34, 24]] as const).map(([x, y]) => (
            <path pathLength={1} key={x} d={path(ring(x, y, 5, 6).map((p) => at(...p)))} className="face" />
          ))}
        </Lift>
      </>
    ),
  },
  {
    title: "Every word",
    line: "Written for you",
    art: (
      <>
        <Slab x={-44} y={-58} w={88} d={116} z={-12} h={5} />
        <Bar x={-32} y={-6} z={-7} w={64} />
        <Bar x={-32} y={8} z={-7} w={64} />
        <Bar x={-32} y={22} z={-7} w={56} />
        <Bar x={-32} y={36} z={-7} w={34} />
        <Lift>
          <Slab x={-40} y={-50} w={70} d={32} z={12} h={5} r={6} />
          <Bar x={-32} y={-39} z={17} w={48} d={10} solid />
          <Line pts={[[24, -44, 17], [24, -24, 17]]} />
          <Line pts={[[20, -44, 17], [28, -44, 17]]} />
          <Line pts={[[20, -24, 17], [28, -24, 17]]} />
        </Lift>
      </>
    ),
  },
  {
    title: "SEO and AEO",
    line: "So Google and AI can read you",
    art: (
      <>
        <Slab x={-50} y={-60} w={100} d={120} z={-16} h={5} />
        {[-14, 14, 42].map((y) => (
          <g key={y}>
            <Bar x={-38} y={y - 4} z={-11} w={52} />
            <Bar x={-38} y={y + 6} z={-11} w={74} d={3} />
          </g>
        ))}
        <Lift>
          <Slab x={-58} y={-56} w={116} d={30} z={14} h={6} r={8} />
          <Bar x={-46} y={-48} z={20} w={48} d={6} solid />
          <Bar x={-46} y={-37} z={20} w={84} d={4} />
        </Lift>
      </>
    ),
  },
  {
    title: "Google Business Profile",
    line: "Set up for Maps",
    art: (
      <>
        <Slab x={-56} y={-56} w={112} d={112} z={-14} h={5} />
        <Line pts={[[-56, 24, -9], [-10, 18, -9], [20, 34, -9], [56, 28, -9]]} />
        <Line pts={[[-24, -56, -9], [-18, -10, -9], [-30, 20, -9], [-22, 56, -9]]} />
        <Line pts={[[34, -56, -9], [30, -14, -9], [38, 32, -9]]} />
        <Line pts={[[-56, -26, -9], [-20, -28, -9], [31, -24, -9], [56, -30, -9]]} />
        <path pathLength={1} d={path(ring(8, -6, 9, -9).map((p) => at(...p)))} />
        <Lift>
          <path pathLength={1} d={pin()} className="solid" />
          <circle cx={px} cy={py - 37} r={6.5} className="face" />
        </Lift>
      </>
    ),
  },
  {
    title: "One tool connected",
    line: "Forms, booking or your CRM",
    art: (
      <>
        <Slab x={-62} y={-8} w={56} d={56} z={-10} h={8} r={12} />
        <path pathLength={1} d={path(flat(-50, 4, 32, 32, -2, 6))} />
        <path pathLength={1} d={`M${at(-6, 20, -6)}C${at(30, 20, -6)} ${at(-6, -34, -6)} ${at(24, -34, -6)}`} strokeWidth={2.2} />
        <Lift>
          <Slab x={14} y={-62} w={56} d={56} z={0} h={8} r={12} solid />
          <path pathLength={1} d={path([at(30, -34, 8), at(39, -25, 8), at(56, -44, 8)], true)} className="cut" strokeWidth={2.6} />
        </Lift>
      </>
    ),
  },
  {
    title: "Two rounds of changes",
    line: "Until it reads like you",
    art: (
      <>
        <Slab x={-24} y={-30} w={48} d={60} z={-6} h={5} r={5} />
        <Bar x={-16} y={-20} z={-1} w={32} d={14} />
        <Bar x={-16} y={2} z={-1} w={30} d={4} />
        <Bar x={-16} y={12} z={-1} w={20} d={4} />
        <Line pts={ring(0, 0, 50, -6, 20, 330)} />
        <Line pts={[[34, -36, -6], [43, -25, -6], [54, -34, -6]]} />
        <Lift>
          <path pathLength={1} d={path(ring(0, 0, 66, 10, 200, 510).map((p) => at(...p)), true)} strokeWidth={2.2} />
          <Line pts={[[-46, 30, 10], [-57, 33, 10], [-60, 45, 10]]} />
        </Lift>
      </>
    ),
  },
  {
    title: "Yours to keep",
    line: "The site, the words, the lot",
    art: (
      <>
        <Slab x={-50} y={-50} w={100} d={100} z={-22} h={16} r={14} />
        <path pathLength={1} d={path(flat(-38, -38, 76, 76, -6, 8))} />
        <Lift>
          <path pathLength={1} fillRule="evenodd" className="solid" d={`${path(ring(-20, 0, 19, 14).map((p) => at(...p)))}${path(ring(-20, 0, 9, 14).map((p) => at(...p)))}`} />
          <path pathLength={1} className="solid" d={path([[-2, -4], [46, -4], [46, 16], [38, 16], [38, 4], [30, 4], [30, 12], [22, 12], [22, 4], [-2, 4]].map(([x, y]) => at(x, y, 14)))} />
        </Lift>
      </>
    ),
  },
];

export function Included() {
  return (
    <ul tabIndex={0} aria-label="What every website includes" className="included respond swipe after-head">
      {items.map((x, i) => (
        <Reveal as="li" key={x.title} delay={(i % 4) * 90}>
          <span className="font-mono text-[13px] leading-5 text-muted">0{i + 1}</span>
          <svg viewBox="-110 -80 220 160" aria-hidden="true" className="draw iso my-4 w-full" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round">
            {x.art}
          </svg>
          <h3 className="text-[20px] leading-7 tracking-[-0.01em]">{x.title}</h3>
          <p className="text-[16px] leading-6 text-muted">{x.line}</p>
        </Reveal>
      ))}
    </ul>
  );
}
