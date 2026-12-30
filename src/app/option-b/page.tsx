import type { Metadata } from "next";
import { Home } from "@/components/home";

// A second homepage to compare with the first. Not for search engines, and linked from nowhere.
export const metadata: Metadata = { title: "Homepage, option B", robots: { index: false, follow: false } };

export default function OptionB() {
  return <Home full />;
}
