import type { Metadata } from "next";
import Link from "next/link";
import { Shell, Title } from "@/components/shell";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <Shell>
      <Title small="Page not found">Nothing behind this door</Title>
      <div className="wrap pb-24">
        <p className="t-md max-w-[46ch] text-body">The link may be old or mistyped. Try one of the four tabs above, or start at the homepage.</p>
        <Link href="/" className="btn btn-main mt-8">
          Go to the homepage
        </Link>
      </div>
    </Shell>
  );
}
