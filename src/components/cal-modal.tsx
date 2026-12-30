"use client";

import { useEffect, useRef, useState } from "react";
import { contact, site } from "@/content/site";
import { track } from "@/lib/track";

const embed = (link: string) => {
  const url = new URL(link);
  url.searchParams.set("embed", "true");
  url.searchParams.set("embedType", "inline");
  url.searchParams.set("layout", "month_view");
  url.searchParams.set("theme", document.documentElement.classList.contains("dark") ? "dark" : "light");
  return url.toString();
};

// The Cal.com calendar itself, in the dialog below or straight on a page. It reports its height by
// postMessage, so it fits with no blank bands. The calendar says hello once it's running. If it doesn't,
// it's blocked or down: offer another way.
export function Calendar({ link = contact.calUrl }: { link?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);

  useEffect(() => {
    const origin = new URL(link).origin;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.data?.originator !== "CAL") return;
      setReady(true);
      const h = e.data.type === "__dimensionChanged" ? e.data.data?.iframeHeight : null;
      if (typeof h === "number" && h > 200) setHeight(Math.ceil(h));
    };
    addEventListener("message", onMessage);
    setSrc(embed(link));
    return () => removeEventListener("message", onMessage);
  }, [link]);
  useEffect(() => {
    if (!loaded || ready) return;
    const t = setTimeout(() => setLate(true), 8000);
    return () => clearTimeout(t);
  }, [loaded, ready]);

  return (
    <div className="relative min-h-[420px]">
      {late && !ready && (
        <div className="p-5">
          <p role="alert" className="relative rounded-2xl bg-stone p-4 text-[16px] text-body">
            The calendar isn&apos;t showing.{" "}
            <a href={link} data-tab target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-2">
              Open it in a new tab
            </a>{" "}
            or email{" "}
            <a href={`mailto:${site.email}`} className="text-ink underline underline-offset-2">
              {site.email}
            </a>
            .
          </p>
        </div>
      )}
      {!loaded && !late && <p className="absolute inset-0 grid place-items-center rounded-xl text-[16px] text-muted ring-1 ring-inset ring-ink/10">Loading the calendar…</p>}
      {src && (
        <iframe src={src} loading="lazy" title="Book a call with Chris Knight" className="relative block w-full border-0" style={{ height: height ?? 600, opacity: loaded ? 1 : 0 }} onLoad={() => setLoaded(true)} allow="payment" />
      )}
    </div>
  );
}

// Every link to the Cal.com booking page opens the calendar in a dialog over the page instead of
// a new tab. Any query on the link carries over to the booking.
export function CalModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [link, setLink] = useState<string | null>(null);

  useEffect(() => {
    if (!contact.calUrl) return;
    const base = new URL(contact.calUrl);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.dataset.tab !== undefined) return;
      const url = new URL(a.href);
      if (url.origin !== base.origin || url.pathname !== base.pathname) return;
      e.preventDefault();
      track("call_opened");
      setLink(url.toString());
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (link && d && !d.open) d.showModal();
    if (link) document.documentElement.style.overflow = "hidden";
  }, [link]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label="Book a call"
      onClose={() => {
        setLink(null);
        if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = "";
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-0 h-full max-h-full w-full max-w-full overflow-hidden border-0 bg-card p-0 outline-none text-ink backdrop:bg-black/40 backdrop:backdrop-blur-sm sm:m-auto sm:h-fit sm:max-h-[90dvh] sm:w-[calc(100%-3rem)] sm:max-w-4xl sm:rounded-[28px] sm:shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_24px_64px_rgba(30,20,10,0.25)]"
    >
      <div className="flex h-full flex-col sm:h-auto sm:max-h-[90dvh]">
        <header className="flex items-center justify-between gap-4 border-b border-ink/5 px-5 py-3 sm:px-6">
          <p className="whitespace-nowrap text-[17px]">Book a call</p>
          <div className="flex items-center gap-2">
            <a href={link ?? contact.calUrl} data-tab target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center whitespace-nowrap px-2 text-[14px] text-muted underline underline-offset-4 hover:text-ink">
              Open in a new tab
            </a>
            <button type="button" onClick={close} aria-label="Close" autoFocus className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-muted hover:text-ink">
              ✕
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto bg-card">{link && <Calendar link={link} />}</div>
      </div>
    </dialog>
  );
}
