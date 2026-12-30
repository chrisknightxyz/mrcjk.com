import { AskAi } from "@/components/ask-ai";
import { ThemeToggle } from "@/components/theme-toggle";
import { WRAP } from "@/components/ui";
import { Wordmark } from "@/components/wordmark";
import { contact, mailto, projects, site, social } from "@/content/site";

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="inline-flex min-h-11 items-center text-ink transition sm:min-h-6 hover:text-muted">
      {children}
    </a>
  );
}

export function Footer() {
  const whatsapp = contact.whatsapp ? `https://wa.me/${contact.whatsapp}` : "";
  const columns = [
    {
      title: "Contact",
      links: [
        { label: site.email, href: mailto("Hello") },
        ...(whatsapp ? [{ label: "WhatsApp", href: whatsapp }] : []),
        ...(contact.calUrl ? [{ label: "Book a call", href: contact.calUrl }] : []),
      ],
    },
    { title: "Follow", links: social.filter((s) => s.url).map((s) => ({ label: s.name, href: s.url })) },
    { title: "Projects", links: projects.map((p) => ({ label: p.name, href: p.url })) },
    {
      title: "Site",
      links: [
        { label: "Work", href: "/work" },
        { label: "Services", href: "/services" },
        { label: "AI automation", href: "/ai" },
        { label: "Retainer", href: "/pricing#retainer" },
        { label: "Pricing", href: "/pricing" },
        { label: "Build my website", href: "/start" },
        { label: "Log in", href: "/login" },
        { label: "Privacy", href: "/privacy" },
      ],
    },
  ].filter((c) => c.links.length);

  return (
    <footer className="border-t border-ink/10">
      <div className={WRAP}>
        <div className="grid grid-cols-2 gap-10 pb-16 pt-20 lg:pt-[110px] md:grid-cols-4 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Wordmark />
            <p className="mt-3 max-w-xs text-[16px] text-muted">Websites that make money</p>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <p className="text-[14px] text-muted">{c.title}</p>
              <ul className="mt-1 text-[16px] sm:mt-3 sm:space-y-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <FooterLink href={l.href}>{l.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <AskAi />
        <div className="flex items-center justify-between border-t border-ink/5 py-6 text-[13px] text-muted">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
