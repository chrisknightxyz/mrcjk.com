"use client";

import { useEffect, useRef, useState } from "react";
import { contact, site } from "@/content/site";
import { track } from "@/lib/track";

// Every link to the Cal.com booking page opens the calendar in a dialog over the page instead of
// a new tab. Any query on the link (name, notes from the start flow) carries over to the booking.
// The booker reports its height by postMessage, so the dialog fits the calendar with no blank bands.
export function CalModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [link, setLink] = useState(contact.calUrl);
  const [height, setHeight] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  // The calendar says hello once it's running. If it doesn't, it's blocked or down: offer another way.
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!src || ready) return;
    const t = setTimeout(() => setLate(true), 8000);
    return () => clearTimeout(t);
  }, [src, ready]);

  useEffect(() => {
    if (!contact.calUrl) return;
    const base = new URL(contact.calUrl);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href);
      if (url.origin !== base.origin || url.pathname !== base.pathname) return;
      e.preventDefault();
      track("call_opened");
      setLink(url.toString());
      url.searchParams.set("embed", "true");
      url.searchParams.set("embedType", "inline");
      url.searchParams.set("layout", "month_view");
      url.searchParams.set("theme", "light");
      setSrc(url.toString());
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!contact.calUrl) return;
    const origin = new URL(contact.calUrl).origin;
    const onMessage = (e: MessageEvent) => {
      if (e.origin === origin && e.data?.originator === "CAL") setReady(true);
      const h = e.origin === origin && e.data?.originator === "CAL" && e.data?.type === "__dimensionChanged" ? e.data.data?.iframeHeight : null;
      if (typeof h === "number" && h > 200) setHeight(Math.ceil(h));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (src && d && !d.open) d.showModal();
    if (src) document.documentElement.style.overflow = "hidden";
  }, [src]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label="Book a call"
      onClose={() => {
        setSrc(null);
        setHeight(null);
        setLoaded(false);
        setReady(false);
        setLate(false);
        if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = "";
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="lit m-0 h-full max-h-full w-full max-w-full overflow-hidden border-0 p-0 outline-none backdrop:bg-[rgb(12_18_24)]/70 sm:m-auto sm:h-fit sm:max-h-[90dvh] sm:w-[calc(100%-3rem)] sm:max-w-4xl"
    >
      <div className="flex h-full flex-col sm:h-auto sm:max-h-[90dvh]">
        <header className="flex items-center justify-between gap-4 border-b border-ink/15 px-5 py-3 sm:px-6">
          <p className="whitespace-nowrap font-medium">Book a call</p>
          <div className="flex items-center gap-2">
            <a href={link} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center whitespace-nowrap px-2">
              Open in a new tab
            </a>
            <button type="button" onClick={close} aria-label="Close" autoFocus className="grid h-11 w-11 place-items-center">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4">
                <path d="m2 2 12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
        </header>
        <div className="relative min-h-[420px] flex-1 overflow-y-auto bg-card">
          {late && !ready && (
            <p role="alert" className="relative m-5 text-body">
              The calendar isn&apos;t showing.{" "}
              <a href={link} target="_blank" rel="noopener noreferrer" className="link text-ink">
                Open it in a new tab
              </a>{" "}
              or email{" "}
              <a href={`mailto:${site.email}`} className="link text-ink">
                {site.email}
              </a>
              .
            </p>
          )}
          {!loaded && !late && <p className="absolute inset-0 grid place-items-center text-muted">Loading the calendar…</p>}
          {src && (
            <iframe
              src={src}
              title="Book a call with Chris Knight"
              className="relative block w-full border-0"
              style={{ height: height ?? 600, opacity: loaded ? 1 : 0 }}
              onLoad={() => setLoaded(true)}
              allow="payment"
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
