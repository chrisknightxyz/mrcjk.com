import { Calendar } from "@/components/cal-modal";
import { Floor, type Tone } from "@/components/floor";
import { Head, WRAP } from "@/components/ui";
import { contact } from "@/content/site";

// The booking calendar, open on the page. The link above it works even if the calendar doesn't.
export function Book({ sub, tone, color, after, children }: { after?: React.ReactNode; sub: string; tone?: Tone; color?: string; children?: React.ReactNode }) {
  return (
    <Floor id="book" tone={tone} color={color}>
      <div className={WRAP}>
      <Head
        title="Pick a time"
        sub={sub}
        link={
          <a href={contact.calUrl} data-tab target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[16px] text-muted underline underline-offset-4 hover:text-ink">
            Open in a new tab
          </a>
        }
      />
      {children}
      {/* On a phone Cal.com lists every open time in one long column, so this scrolls. */}
      <div data-main className="mt-10 overflow-hidden rounded-xl ring-1 ring-ink/10 max-md:max-h-[720px] max-md:overflow-y-auto lg:mt-14">
        <Calendar />
      </div>
      {after}
      </div>
    </Floor>
  );
}
