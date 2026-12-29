"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StartFlow } from "@/components/start-flow";
import { findService } from "@/lib/basket";
import { track } from "@/lib/track";

// Reads what the link already says (/start?need=…, or services and a bundle from the menu). What was typed
// before is kept in this tab, which only the browser knows, so the questions appear once it's running.
export function StartPage() {
  const q = useSearchParams();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    track("start_opened");
  }, []);
  if (!ready) return null;
  const services = q.get("services")?.split("|").filter((t) => findService(t)) ?? [];
  return <StartFlow key={services.join("|")} need={q.get("need")} services={services} bundle={q.get("bundle")} />;
}
