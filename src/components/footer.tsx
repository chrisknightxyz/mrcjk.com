import { AskAi } from "@/components/ask-ai";
import { ThemeToggle } from "@/components/theme-toggle";
import { WRAP } from "@/components/ui";
import { WordmarkShape } from "@/components/wordmark";
import { contact, mailto, site, social } from "@/content/site";

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="group inline-flex min-h-11 items-center gap-1.5 text-[16px] text-ink sm:min-h-9 sm:text-[17px]">
      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-[0_100%] bg-no-repeat pb-0.5 transition-[background-size] duration-150 group-hover:bg-[length:100%_1px]">{children}</span>
      {external && (
        <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 text-muted transition duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink">
          <path d="M3.5 8.5l5-5M4.5 3.5h4v4" fill="none" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      )}
    </a>
  );
}

// Lists of four, so no column runs on.
const columns = [
  {
    title: "What I do",
    links: [
      { label: "Websites", href: "/websites" },
      { label: "Search", href: "/search" },
      { label: "AI automation", href: "/ai" },
      { label: "Services and prices", href: "/services" },
    ],
  },
  {
    title: "Look around",
    links: [
      { label: "Work", href: "/work" },
      { label: "Pricing", href: "/pricing" },
      { label: "Guides", href: "/guides" },
      { label: "Start a project", href: "/start" },
    ],
  },
  {
    title: "Talk to me",
    links: [
      { label: "Book a call", href: contact.calUrl },
      { label: "WhatsApp", href: `https://wa.me/${contact.whatsapp}` },
      { label: site.email, href: mailto("Hello") },
    ],
  },
  { title: "Follow", links: social.filter((s) => s.url).map((s) => ({ label: s.name, href: s.url })) },
];

// The question to ask an assistant is on the homepage only (`ask`), so every other page ends sooner.
export function Footer({ ask }: { ask?: boolean }) {
  const small = "inline-flex min-h-11 items-center transition hover:text-ink";
  return (
    <footer className="overflow-hidden">
      <div className={`${WRAP} [container-type:inline-size]`}>
        {ask && (
          <div className="pt-24 lg:pt-36">
            <AskAi />
          </div>
        )}
        <nav aria-label="Footer" className={`grid grid-cols-2 gap-x-6 gap-y-10 pt-10 md:grid-cols-4 ${ask ? "mt-24 border-t border-ink/10 lg:mt-36" : "mt-8 lg:mt-14"}`}>
          {columns.map((c) => (
            <div key={c.title}>
              <p className="text-[14px] text-muted">{c.title}</p>
              <ul className="mt-2 sm:mt-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <FooterLink href={l.href}>{l.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <WordmarkShape className="mt-24 w-full lg:mt-44" />
        <div className="relative mt-10 flex flex-wrap items-center gap-x-6 py-4 text-[14px] text-muted max-lg:pb-24 lg:py-6">
          <a href="/login" className={small}>
            Log in
          </a>
          <a href="/privacy" className={small}>
            Privacy
          </a>
          <ThemeToggle />
          <span className="flex min-h-11 items-center">
            © {new Date().getFullYear()} {site.brand}
          </span>
        </div>
      </div>
    </footer>
  );
}
