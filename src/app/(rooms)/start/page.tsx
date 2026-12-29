import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { StartPage } from "@/components/start-page";
import { mailto, site } from "@/content/site";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Start",
  description: "Answer four short questions about your business. If it's a website you need, your homepage draft arrives within 24 hours.",
  path: "/start",
});

export default function Start() {
  return (
    <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 pb-20 pt-10 sm:pt-16 lg:grid-cols-12 lg:pb-32 lg:pt-24">
      <div className="lg:col-span-5">
        <h1 className="text-[16px] text-muted">Start a website or AI project</h1>
        <p className="t-lg mt-3 lg:max-w-[12ch]">Tell me about your business</p>
        <div className="mt-10 flex items-end gap-5 max-lg:hidden">
          <Image src="/chris-knight.jpg" alt="Chris Knight" width={360} height={450} sizes="180px" className="aspect-[4/5] w-[180px] object-cover object-[50%_20%]" />
          <p className="max-w-[22ch] text-body">I&apos;m Chris. Your answers come straight to me, and I write back myself. Or email <a href={mailto("Hello")} className="link text-ink">{site.email}</a>.</p>
        </div>
      </div>
      <div className="min-h-[520px] lg:col-span-7 xl:col-span-6 xl:col-start-7">
        <Suspense>
          <StartPage />
        </Suspense>
      </div>
    </div>
  );
}
