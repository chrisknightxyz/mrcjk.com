// Pill buttons: 44px tall, 15px medium. Primary is ink, with a small chevron when it moves the visitor on; secondary is a quiet grey. External links open in a new tab.
export function Button({
  href,
  children,
  variant = "primary",
  className = "",
  pick,
  arrow,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
  // A service to tick in the checklist when clicked (read by the Catalogue).
  pick?: string;
  arrow?: boolean;
}) {
  const styles = {
    primary: "bg-ink text-canvas hover:bg-ink/80",
    secondary: "bg-surface text-ink ring-1 ring-inset ring-ink/5 hover:bg-line",
  }[variant];
  const external = href.startsWith("http");
  return (
    <a
      data-main
      href={href}
      {...(pick && { "data-pick": pick })}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className={`inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-5 text-[15px] font-medium transition ${styles} ${className}`}
    >
      {children}
      {arrow && (
        <svg viewBox="0 0 16 16" aria-hidden="true" className="-mr-1 ml-2 h-4 w-4">
          <path d="m6.5 4.5 3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </a>
  );
}
