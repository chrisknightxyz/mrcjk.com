import { Bars, names, Scene } from "@/components/scenes";
import { logos, type LogoId } from "@/content/site";

// One picture for each step, from the request to launch. Still, dark in both modes, and labelled "Example".

const Step = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Scene label={`Example: ${label}`} className="h-[280px] lg:h-[300px]">
    <span className="absolute right-4 top-4 z-10 text-[13px] leading-none text-muted">Example</span>
    {children}
  </Scene>
);
const Card = "rounded-xl bg-surface ring-1 ring-inset ring-ink/10";

export function RequestScene() {
  return (
    <Step label="a short request form">
      <div className="absolute inset-x-6 top-14 text-[14px]">
        {[["Your business", "Your Plumbing Co."], ["What you need", "Website, 5 pages"]].map(([q, a]) => (
          <div key={q} className="mb-3">
            <p className="text-[13px] text-muted">{q}</p>
            <p className={`mt-1 px-3 py-2 ${Card}`}>{a}</p>
          </div>
        ))}
        <span className="mt-4 inline-block rounded-full bg-ink px-4 py-2 font-medium text-canvas">Send request</span>
      </div>
    </Step>
  );
}

export function DraftScene() {
  return (
    <Step label="a homepage draft, ready to look at">
      <div className="absolute left-6 top-14 h-full w-full rounded-tl-xl border-l border-t border-white/40 bg-canvas p-3">
        <div className="rounded-lg bg-[radial-gradient(90%_130%_at_85%_10%,#3f63d6,#16234f_45%,#0c0f1a_80%)] p-4 pb-6 pt-8">
          <p className="max-w-[170px] text-[20px] leading-6">Burst pipe? We&apos;re on our way</p>
          <span className="mt-4 inline-block rounded-full bg-ink px-3 py-1.5 text-[13px] font-medium text-canvas">Call now</span>
        </div>
        <Bars widths={["w-3/5", "w-2/5"]} />
      </div>
    </Step>
  );
}

const tools: [LogoId, string][] = [["googlecalendar", "Booking"], ["stripe", "Payments"], ["whatsapp", "Messages"]];

export function ConnectScene() {
  return (
    <Step label={`tools connected to a website: ${names(tools.map(([id]) => id))}`}>
      <div className="absolute inset-x-6 top-14 grid gap-2.5 text-[14px]">
        {tools.map(([id, what]) => (
          <div key={id} className={`flex items-center gap-3 px-3 py-2.5 ${Card}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logos[id].src} alt="" className={`h-5 w-5 object-contain ${logos[id].mono ? "invert" : ""}`} />
            {what}
            <span className="ml-auto h-2 w-2 rounded-full bg-[#3ecf8e]" />
          </div>
        ))}
      </div>
    </Step>
  );
}

export function LaunchScene() {
  return (
    <Step label="a website that is live, with a new call">
      <div className="absolute inset-x-6 top-14 text-[14px]">
        <p className={`flex items-center gap-2.5 px-3 py-2.5 ${Card}`}>
          <span className="h-2 w-2 rounded-full bg-[#3ecf8e]" />
          yourbusiness.com
          <span className="ml-auto text-muted">Live</span>
        </p>
        <span className="mx-auto block h-7 w-px bg-ink/20" />
        <p className={`px-3 py-2.5 ${Card}`}>
          New call
          <span className="block text-[13px] text-muted">From Google, just now</span>
        </p>
      </div>
    </Step>
  );
}
