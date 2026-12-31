"use client";

import { useEffect, useState } from "react";
import { saidNo, setNo, startStats, track, type Step } from "@/lib/track";

export function Stats() {
  useEffect(() => {
    startStats();
    // Which page sends people on to the order, and which service their link names.
    const click = (e: MouseEvent) => {
      const to = (e.target as Element).closest?.("a")?.getAttribute("href");
      if (to?.startsWith("/start")) track("cta", { page: location.pathname, pick: new URLSearchParams(to.split("?")[1]).get("pick") ?? "none" });
    };
    addEventListener("click", click);
    return () => removeEventListener("click", click);
  }, []);
  return null;
}

// Counts a page's step once per tab, so a refresh doesn't count it again.
export function CountOnce({ step }: { step: Step }) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(step)) return;
      sessionStorage.setItem(step, "1");
    } catch {}
    track(step);
  }, [step]);
  return null;
}

// The way to say no, on /privacy. The page reloads so a script already running stops too.
export function StatsSwitch() {
  const [no, setIt] = useState<boolean | null>(null);
  useEffect(() => setIt(saidNo()), []);
  if (no === null) return null;
  return (
    <button
      type="button"
      onClick={() => {
        setNo(!no);
        location.reload();
      }}
      className="mt-4 inline-flex h-11 items-center rounded-full bg-card px-5 text-[16px] shadow-pill hover:bg-surface"
    >
      {no ? "You're not counted. Count my visits" : "Don't count my visits"}
    </button>
  );
}
