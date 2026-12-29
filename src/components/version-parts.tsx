import { MUTED } from "@/components/band";
import { contact, faqs, servicesFaq } from "@/content/site";

// Pieces shared by the two homepage versions under review (/version-a and /version-b).

export const DISPLAY = "font-display font-light tracking-[-0.03em]";
export const homeFaqs = faqs.filter((f) => !servicesFaq(f.q));

const paths = {
  clock: "M24 10a14 14 0 1 0 0 28 14 14 0 0 0 0-28Zm0 6v8l6 4",
  price: "M12 24 24 12h12v12L24 36 12 24Zm19-7h.01",
  person: "M24 23a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-12 14c1-7 6-10 12-10s11 3 12 10",
  pen: "m13 35 2-8 16-16 6 6-16 16-8 2Zm15-21 6 6",
  search: "M22 12a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm7 17 8 8",
  key: "M17 19a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm6 6h14v5m-6-5v4",
};
export function Icon({ name, className = "h-20 w-20" }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type Reason = { icon: keyof typeof paths; title: string; body: string };
export const reasons: Reason[] = [
  { icon: "clock", title: "Draft first", body: "Your homepage draft arrives within 24 hours, before you pay anything." },
  { icon: "price", title: "One fixed price", body: "Agreed before the work starts, in US dollars." },
  { icon: "person", title: "One person", body: "I design it, write it and build it. Nothing is outsourced." },
  { icon: "pen", title: "Written for you", body: "Every word is about your business and your customers." },
  { icon: "search", title: "Ready to be found", body: "Built with the basics that Google and AI assistants look for." },
  { icon: "key", title: "Yours to keep", body: "The website and everything on it belongs to you." },
];

export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`mt-1 h-4 w-4 shrink-0 ${className}`}>
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Faqs() {
  return (
    <div>
      {homeFaqs.map((f) => (
        <details key={f.q} className="group border-b border-ink/10">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px]">
            {f.q}
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-180">
              <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <p className={`pb-5 pr-10 ${MUTED}`}>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

// A white pill, for gradient cards that stay the same in light and dark.
export function WhitePill({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={href}
      {...(href === contact.calUrl && { target: "_blank", rel: "noopener noreferrer" })}
      className={`inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full bg-white px-5 text-[16px] text-[#000] transition hover:bg-white/90 ${className}`}
    >
      {children}
    </a>
  );
}
