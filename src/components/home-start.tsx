"use client";

import { useEffect, useState } from "react";
import { StartFlow, keptBusiness } from "@/components/start-flow";
import { track } from "@/lib/track";

// The homepage: the name, one line, and the first question. Answering it opens the rest of the
// form in the same place, then the prices and the order.
export function HomeStart({ checkout, children }: { checkout: boolean; children: React.ReactNode }) {
  const [started, setStarted] = useState(false);
  const [business, setBusiness] = useState("");

  useEffect(() => {
    setBusiness(keptBusiness());
    // These sections used to be on the homepage.
    if (["#pricing", "#faq", "#how-it-works"].includes(location.hash)) location.replace(`/pricing${location.hash}`);
  }, []);

  if (started) {
    return (
      <div className="flex w-full flex-1 flex-col">
        <StartFlow
          inline
          need={null}
          services={[]}
          bundle={null}
          business={business}
          checkout={checkout}
          onClose={() => {
            setBusiness(keptBusiness());
            setStarted(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="my-auto flex w-full flex-col items-center py-10 text-center">
      {children}
      <form
        className="rise mt-10 w-full max-w-[420px] [animation-delay:240ms] sm:mt-12"
        onSubmit={(e) => {
          e.preventDefault();
          track("start_opened");
          setStarted(true);
          window.scrollTo(0, 0);
        }}
      >
        <div className="flex items-center gap-3 border-b border-ink/30 transition focus-within:border-ink">
          <input
            aria-label="Your business name"
            placeholder="Your business name"
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            maxLength={120}
            autoComplete="organization"
            className="h-14 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted"
          />
          <button type="submit" className="inline-flex h-11 shrink-0 items-center whitespace-nowrap text-[15px] hover:text-muted max-sm:hidden">
            Build my website →
          </button>
        </div>
        <button type="submit" className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[16px] text-canvas sm:hidden">
          Build my website
        </button>
      </form>
    </div>
  );
}
