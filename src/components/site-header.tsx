import { Button } from "@/components/button";
import { NavLinks } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { contact } from "@/content/site";

const links = [
  ["Work", "/work"],
  ["Services", "/services"],
  ["AI", "/ai"],
  ["Retainer", "/retainer"],
  ["Pricing", "/pricing"],
];

// The header on every page: the wordmark, the section links in the middle, Book a call and Build my website. Phones get the wordmark and a menu.
// `quiet` turns its Build my website button white, for a page whose own main button is something else.
export function SiteHeader({ quiet = false }: { quiet?: boolean }) {
  const whatsapp = `https://wa.me/${contact.whatsapp}`;
  return (
    <header className="sticky top-0 z-20 bg-canvas/85 backdrop-blur-md">
      <nav className="relative mx-auto flex h-16 w-[calc(100%-2.5rem)] max-w-[1280px] items-center justify-between lg:w-[calc(100%-6rem)]">
        <div className="flex items-center">
          <Wordmark />
          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center text-[16px] lg:flex">
            <NavLinks links={links} />
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Phones: the section links and WhatsApp in a small menu. */}
          <details className="group relative -mr-[14px] sm:mr-0 lg:hidden">
            <summary
              aria-label="Menu"
              className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full text-[16px] sm:w-auto sm:px-4"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4 sm:hidden" aria-hidden="true">
                <path d="M2 4.5h12M2 8h12M2 11.5h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              <span className="hidden sm:inline">Menu</span>
            </summary>
            {/* A full-height sheet under the bar, with the two buttons at the foot.
                Sized with a height, not bottom-0: the header's blur makes it the sheet's containing block. */}
            <div className="fixed inset-x-0 top-16 z-30 flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto bg-canvas px-5 pt-2 text-[17px]">
              {links.map(([label, href]) => (
                <a key={href} href={href} className="border-b border-ink/5 py-4">
                  {label}
                </a>
              ))}
              <a href="/login" className="border-b border-ink/5 py-4">
                Log in
              </a>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="border-b border-ink/5 py-4">
                WhatsApp
              </a>
              <span className="flex items-center justify-between border-b border-ink/5 py-3">
                Theme <ThemeToggle />
              </span>
              <div className="mt-auto flex flex-col-reverse gap-3 pb-6 pt-6">
                <Button href={contact.calUrl} variant="secondary">
                  Book a call
                </Button>
                <Button href="/start">Build my website</Button>
              </div>
            </div>
          </details>
          <a href="/login" className="hidden h-11 items-center whitespace-nowrap px-3 text-[16px] text-muted transition-colors hover:text-ink lg:inline-flex">
            Log in
          </a>
          <a
            href={contact.calUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-11 items-center whitespace-nowrap rounded-full px-4 text-[16px] font-medium transition hover:text-muted md:inline-flex"
          >
            Book a call
          </a>
          <a href="/start" className={`hidden h-11 items-center whitespace-nowrap rounded-full px-4 text-[16px] font-medium transition sm:inline-flex ${quiet ? "bg-surface text-ink hover:bg-line" : "bg-ink text-canvas hover:bg-ink/80"}`}>
            Build my website
          </a>
        </div>
      </nav>
    </header>
  );
}
