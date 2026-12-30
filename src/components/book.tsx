import { Calendar } from "@/components/cal-modal";
import { GAP, Head, WRAP } from "@/components/ui";
import { contact } from "@/content/site";

// The booking calendar, open on the page. The link above it works even if the calendar doesn't.
export function Book({ sub }: { sub: string }) {
  return (
    <section id="book" className={`${WRAP} ${GAP}`}>
      <Head
        title="Pick a time"
        sub={sub}
        link={
          <a href={contact.calUrl} data-tab target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[16px] text-muted underline underline-offset-4 hover:text-ink">
            Open in a new tab
          </a>
        }
      />
      {/* Cal.com draws its own box, so there's none around it. On a phone it lists every open time in one long column, so this scrolls. */}
      <div data-main className="mt-10 rounded-xl max-md:max-h-[720px] max-md:overflow-y-auto lg:mt-14">
        <Calendar />
      </div>
    </section>
  );
}
