import { PageShot } from "@/components/example-shot";
import { names, Scene } from "@/components/scenes";
import { logos, type LogoId } from "@/content/site";

// The two steps after the homepage draft, for the same example flower shop (one-day.tsx).

const Step = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Scene label={`Example: ${label}`} className="aspect-[4/5] max-sm:aspect-square">
    {children}
    <span className="absolute right-3 top-3 z-10 rounded-full bg-canvas/80 px-2.5 py-1 text-[13px] leading-4 text-body">Example</span>
  </Scene>
);
const Edge = "bg-gradient-to-br from-surface to-stone shadow-[-1px_-1px_0_rgb(255_255_255/0.28),0_24px_50px_-10px_#000]";

const tools: [LogoId, string, string][] = [
  ["googlecalendar", "Delivery to Lincoln Park", "Today by 5 PM"],
  ["stripe", "20 tulips, $88", "Paid"],
  ["whatsapp", "Can you add a card?", "Answered"],
  ["googlemaps", "Directions", "Open until 6 PM"],
];

export function ConnectScene() {
  return (
    <Step label={`the flower shop's tools, connected: ${names(tools.map(([id]) => id))}`}>
      <div className="absolute inset-x-5 top-14 grid gap-2.5 text-[14px] leading-5">
        {tools.map(([id, what, note]) => (
          <div key={id} className={`flex items-center gap-3.5 rounded-2xl px-4 py-3 ${Edge}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logos[id].src} alt="" className={`h-6 w-6 object-contain ${logos[id].mono ? "invert" : ""}`} />
            <p>
              {what}
              <span className="block text-muted">{note}</span>
            </p>
          </div>
        ))}
      </div>
    </Step>
  );
}

export function LaunchScene() {
  return (
    <Step label="the flower shop's website, live, with its first order">
      <div className="absolute left-5 top-14 h-full w-[150%] overflow-hidden rounded-tl-xl shadow-[-1px_-1px_0_rgb(255_255_255/0.4),0_24px_50px_#000]">
        <p className="flex h-9 items-center gap-2 bg-surface px-3.5 text-[13px]">
          <span className="h-2 w-2 rounded-full bg-[#3ecf8e]" />
          yourflowershop.com
        </p>
        <PageShot page="flowers-front" sizes="460px" className="object-left-top" />
      </div>
      <p className="absolute inset-x-5 bottom-5 rounded-2xl bg-white px-4 py-3 text-[14px] leading-5 text-[#111] shadow-[0_20px_40px_-8px_#000]">
        First order
        <span className="block text-[#555]">20 tulips, today by 5 PM</span>
      </p>
    </Step>
  );
}
