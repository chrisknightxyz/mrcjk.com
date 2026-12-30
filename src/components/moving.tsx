"use client";

import { useEffect, useRef, useState } from "react";
import { Pause } from "@/components/flow";

// Plays the looping pictures inside it while they're on screen, with a pause button. Still for reduced motion.
export function Moving({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-moving data-playing={playing && seen ? "" : undefined} className={className}>
      <div className="mb-2 flex items-center justify-end gap-1 text-[13px] text-muted">
        Example
        <Pause playing={playing} onChange={setPlaying} what="the pictures" />
      </div>
      {children}
    </div>
  );
}
