"use client";

import { useEffect, useState } from "react";
import { StartFlow } from "@/components/start-flow";

// The request form on the homepage itself. It starts blank on the server, then picks up anything
// already answered in this tab.
export function HomeForm({ checkout }: { checkout: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    // These sections moved to the pricing page.
    if (["#pricing", "#faq", "#how-it-works"].includes(location.hash)) location.replace(`/pricing${location.hash}`);
  }, []);
  return <div className="min-h-[660px]">{ready && <StartFlow inline need={null} services={[]} bundle={null} checkout={checkout} />}</div>;
}
