import { Scene } from "@/components/scenes";

// What each service hands over, as a finished picture: real words, no empty shapes. Dark in both modes, labelled "Example".

const Card = "rounded-xl bg-surface ring-1 ring-inset ring-ink/10";
const Label = () => <span className="absolute right-4 top-4 z-10 text-[13px] leading-none text-body">Example</span>;
const Done = ({ on = true }: { on?: boolean }) => <span className={`h-2 w-2 shrink-0 rounded-full ${on ? "bg-[#3ecf8e]" : "bg-[#f5b94a]"}`} />;

export function WebsiteScene() {
  return (
    <Scene label="Example: a plumber's website" className="h-[300px]">
      <Label />
      <div className="absolute inset-x-5 bottom-0 top-12 rounded-t-xl border border-b-0 border-ink/15 bg-canvas p-3">
        <p className="px-1 pb-3 text-[13px] leading-4">Your Plumbing Co.</p>
        <div className="rounded-lg bg-[radial-gradient(90%_130%_at_85%_10%,#3f63d6,#16234f_45%,#0c0f1a_80%)] p-4 pt-6">
          <p className="max-w-[190px] text-[20px] leading-6">Burst pipe? We&apos;re on our way</p>
          <span className="mt-4 inline-block rounded-full bg-ink px-3 py-1.5 text-[13px] font-medium leading-4 text-canvas">Call now</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[13px] leading-4">
          {["Leaks", "Drains", "Heaters"].map((s) => (
            <p key={s} className="rounded-lg bg-surface px-2.5 py-3">
              {s}
            </p>
          ))}
        </div>
      </div>
    </Scene>
  );
}

export function AutomationScene() {
  return (
    <Scene label="Example: a missed call gets a text back, and a booking" className="h-[300px]">
      <Label />
      <div className="absolute inset-x-5 top-12 grid gap-2.5 text-[14px] leading-5">
        <p className={`px-3.5 py-2.5 ${Card}`}>
          Missed call
          <span className="block text-[13px] text-body">7:42 PM</span>
        </p>
        <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-ink/15 px-4 py-2.5">Can you come Thursday morning?</p>
        <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-canvas">Yes, 9:30 is open. Shall I book it?</p>
        <p className={`flex items-center gap-2.5 px-3.5 py-3 ${Card}`}>
          <Done /> Booked for Thursday, 9:30 AM
        </p>
      </div>
    </Scene>
  );
}

const list: [string, string, boolean][] = [
  ["Online booking page", "Wednesday", true],
  ["New prices on the site", "Thursday", true],
  ["Text back missed calls", "In progress", false],
];

export function RetainerScene() {
  return (
    <Scene label="Example: a week of requests, two done and one in progress" className="h-[300px]">
      <Label />
      <div className="absolute inset-x-5 top-12 text-[14px] leading-5">
        <p className="pb-3 text-[17px] leading-6">This week</p>
        <div className="grid gap-2.5">
          {list.map(([what, when, done]) => (
            <p key={what} className={`flex items-center gap-2.5 px-3.5 py-3 ${Card}`}>
              <Done on={done} />
              <span>
                {what}
                <span className="block text-[13px] text-body">{done ? `Done ${when}` : when}</span>
              </span>
            </p>
          ))}
        </div>
      </div>
    </Scene>
  );
}

// One request on the retainer, from the message to the finished page.
export function RequestToDone() {
  const time = "font-mono text-[13px] leading-5 text-body";
  return (
    <Scene label="Example: a request sent on Monday morning comes back finished on Wednesday afternoon" className="p-5 pt-12 sm:p-10 sm:pt-14 lg:p-14">
      <Label />
      <div className="grid items-center gap-5 md:grid-cols-[1fr_72px_1.25fr] md:gap-6">
        <div>
          <p className={time}>Monday, 9:12 AM</p>
          <p className="mt-2 rounded-2xl rounded-bl-md bg-ink/15 px-5 py-4 text-[16px] leading-6">Can people book online? I keep missing calls when I&apos;m on a job.</p>
        </div>
        <svg viewBox="0 0 72 12" className="h-3 w-[72px] text-ink/60 max-md:hidden">
          <path d="M0 6h70M65 1.5 70 6l-5 4.5" fill="none" stroke="currentColor" />
        </svg>
        <div>
          <p className={time}>Wednesday, 2:40 PM</p>
          <div className={`mt-2 p-4 sm:p-5 ${Card}`}>
            <p className="flex items-center gap-2.5 text-[16px] leading-6">
              <Done /> Your booking page is live
            </p>
            <div className="mt-4 rounded-lg bg-[radial-gradient(90%_130%_at_85%_10%,#3f63d6,#16234f_45%,#0c0f1a_80%)] p-4 sm:p-5">
              <p className="text-[20px] leading-6">Book a visit</p>
              <p className="mt-1 text-[14px] leading-5 text-body">Thursday</p>
              <p className="mt-4 flex flex-wrap gap-2 text-[14px] leading-5">
                {["9:30 AM", "11:00 AM", "2:00 PM"].map((t, i) => (
                  <span key={t} className={`rounded-full px-3.5 py-1.5 ${i ? "bg-ink/15" : "bg-ink text-canvas"}`}>
                    {t}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Scene>
  );
}
