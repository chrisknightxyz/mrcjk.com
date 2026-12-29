"use client";

import { useEffect, useRef } from "react";

// One of the services. Plain <details>, so it works without JavaScript; a link to its id opens it.
export function Drawer({ id, open, children }: { id: string; open?: boolean; children: React.ReactNode }) {
  const el = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const check = () => {
      if (location.hash !== `#${id}` || !el.current) return;
      el.current.open = true;
      el.current.scrollIntoView();
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [id]);
  return (
    <details ref={el} id={id} name="service" open={open} className="group rule last:border-b">
      {children}
    </details>
  );
}

export function Mark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path d="M1 8h14" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1v14" stroke="currentColor" strokeWidth="1.5" className="origin-center transition-transform duration-300 group-open:scale-y-0" />
    </svg>
  );
}
