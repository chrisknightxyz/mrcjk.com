"use client";

import { useState } from "react";

const PILL = "inline-flex h-11 items-center justify-center rounded-full px-4 text-[16px] text-ink";

// A link to send to someone: copy it, or open it to check.
export function CopyLink({ url, label }: { url: string; label: string }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(url, window.location.href).href);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  return (
    <div className="flex items-center gap-1">
      <a href={url} className={`${PILL} underline underline-offset-4 hover:text-muted`} aria-label={`Open ${label.toLowerCase()}`}>
        Open
      </a>
      <button type="button" onClick={copy} aria-label={`Copy ${label.toLowerCase()} link`} className={`${PILL} bg-card shadow-[0_0_0_0.5px_rgb(var(--ink)/0.2),0_1px_2px_rgb(var(--ink)/0.06)] transition hover:bg-surface`}>
        {state === "copied" ? "Copied" : "Copy link"}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Link copied" : state === "failed" ? "Couldn't copy. Open the link and copy its address." : ""}
      </span>
    </div>
  );
}
