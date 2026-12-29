"use client";

import { usePathname } from "next/navigation";

// The page you're on is white; the others are grey.
export function NavLinks({ links }: { links: string[][] }) {
  const path = usePathname();
  return links.map(([label, href]) => (
    <a key={href} href={href} aria-current={path === href ? "page" : undefined} className={`inline-flex h-11 items-center px-3 transition-colors hover:text-ink ${path === href ? "text-ink" : "text-muted"}`}>
      {label}
    </a>
  ));
}
