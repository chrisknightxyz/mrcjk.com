import { AskAi } from "@/components/ask-ai";
import { LitWords } from "@/components/lit-words";
import { ThemeToggle } from "@/components/theme-toggle";
import { WRAP } from "@/components/ui";
import { Wordmark } from "@/components/wordmark";
import { caseStudies, contact, mailto, site, social } from "@/content/site";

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

// Four lists of four, so no column runs on.
const websites = ["londongrooming", "hackhouse", "theprivateclubs", "creatorbrands"].map((shot) => caseStudies.find((c) => c.shot === shot)!);
const columns = [
  {
    title: "Pages",
    links: [
      { label: "Work", href: "/work" },
      { label: "Services", href: "/services" },
      { label: "AI automation", href: "/ai" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Start",
    links: [
      { label: "Build my website", href: "/start" },
      { label: "Book a call", href: contact.calUrl },
      { label: "WhatsApp", href: `https://wa.me/${contact.whatsapp}` },
      { label: site.email, href: mailto("Hello") },
    ],
  },
  { title: "Websites", links: websites.map((w) => ({ label: w.name.replace("The London Grooming Company", "London Grooming"), href: w.url })) },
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
        <LitWords lines={["Websites that make money"]} className="mt-32 text-[9.42cqw] leading-[1.15] max-sm:hidden lg:mt-52" />
        <LitWords lines={["Websites", "that make", "money"]} className="mt-28 text-[22.5cqw] leading-[0.98] sm:hidden" />
        <div className="relative mt-24 flex flex-wrap items-center gap-x-6 border-t border-ink/10 py-4 text-[14px] text-muted max-lg:pb-24 lg:py-6 lg:mt-24">
          <Wordmark />
          <a href="/login" className={small}>
            Log in
          </a>
          <a href="/privacy" className={small}>
            Privacy
          </a>
          <ThemeToggle />
          <span className="flex min-h-11 items-center">
            © {new Date().getFullYear()} {site.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
