import { ExampleShot } from "@/components/example-shot";
import { names, Scene } from "@/components/scenes";
import { logos, quoted, type LogoId } from "@/content/site";
import { usd } from "@/lib/basket";

// One picture for each step. Together they follow one example restaurant, from its request to its first booking.

const Step = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Scene label={`Example: ${label}`} className="aspect-[4/5] max-sm:aspect-square">
    {children}
    <span className="absolute right-3 top-3 z-10 rounded-full bg-canvas/80 px-2.5 py-1 text-[13px] leading-4 text-body">Example</span>
  </Scene>
);
const Edge = "bg-gradient-to-br from-surface to-stone shadow-[-1px_-1px_0_rgb(255_255_255/0.28),0_24px_50px_-10px_#000]";

export function RequestScene() {
  return (
    <Step label="a restaurant asks for a website and pays half to start">
      <div className={`absolute inset-x-5 top-14 rounded-2xl p-5 ${Edge}`}>
        <p className="text-[17px] leading-6">Your website</p>
        <dl className="mt-3 text-[14px] leading-5">
          {[["Business", "Your Restaurant"], ["City", "Nashville"], ["Pages", "5"], ["Needs", "Table bookings"]].map(([q, a]) => (
            <div key={q} className="flex justify-between gap-3 border-t border-ink/10 py-2.5">
              <dt className="text-muted">{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 rounded-full bg-ink py-2.5 text-center text-[14px] font-medium leading-5 text-canvas">Pay {usd(quoted.website / 2)}</p>
      </div>
    </Step>
  );
}

export function DraftScene() {
  return (
    <Step label="the restaurant's homepage draft, the next day">
      <div className="absolute inset-x-[17%] top-14 h-full overflow-hidden rounded-t-[28px] bg-black p-1.5 pb-0 shadow-[-1px_-1px_0_rgb(255_255_255/0.4),0_24px_50px_#000]">
        <div className="h-full overflow-hidden rounded-t-[23px]">
          <ExampleShot name="restaurants" phone sizes="240px" />
        </div>
      </div>
      <p className={`absolute inset-x-5 bottom-5 rounded-2xl px-4 py-3 text-[14px] leading-5 ${Edge}`}>
        Your homepage is ready
        <span className="block text-muted">Tuesday, 9:12 AM</span>
      </p>
    </Step>
  );
}

const tools: [LogoId, string, string][] = [
  ["googlecalendar", "Table for four", "Saturday, 10:30 AM"],
  ["stripe", "$40 deposit", "Paid"],
  ["whatsapp", "Is there parking?", "Answered"],
  ["googlemaps", "Directions", "Open until 3 PM"],
];

export function ConnectScene() {
  return (
    <Step label={`the restaurant's tools, connected: ${names(tools.map(([id]) => id))}`}>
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
    <Step label="the restaurant's website, live, with its first booking">
      <div className="absolute left-5 top-14 h-full w-[150%] overflow-hidden rounded-tl-xl shadow-[-1px_-1px_0_rgb(255_255_255/0.4),0_24px_50px_#000]">
        <p className="flex h-9 items-center gap-2 bg-surface px-3.5 text-[13px]">
          <span className="h-2 w-2 rounded-full bg-[#3ecf8e]" />
          yourrestaurant.com
        </p>
        <ExampleShot name="restaurants" sizes="460px" className="object-left" />
      </div>
      <p className="absolute inset-x-5 bottom-5 rounded-2xl bg-white px-4 py-3 text-[14px] leading-5 text-[#111] shadow-[0_20px_40px_-8px_#000]">
        First table booked
        <span className="block text-[#555]">Saturday 10:30 AM, four people</span>
      </p>
    </Step>
  );
}
