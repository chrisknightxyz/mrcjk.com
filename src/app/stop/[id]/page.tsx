import type { Metadata } from "next";
import { Button } from "@/components/button";
import { SiteHeader } from "@/components/site-header";
import { PageTop } from "@/components/ui";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Reminder emails", robots: { index: false, follow: false } };

export default async function StopPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = id === "done" ? ["No more reminders", "You're off the list"] : id === "problem" ? ["That didn't work", `Email ${site.email} and I'll do it`] : ["Stop reminder emails?", "One tap and you're off the list"];
  return (
    <>
      <SiteHeader quiet />
      <main className="break-words pb-28 lg:pb-52">
        <PageTop eyebrow="Reminder emails" title={view[0]} sub={view[1]}>
          {id === "done" || id === "problem" ? (
            <Button href="/" variant="secondary">
              Back to the homepage
            </Button>
          ) : (
            <form action="/api/stop" method="post" className="grid">
              <input type="hidden" name="id" value={id} />
              <button type="submit" className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-5 text-[15px] font-medium text-canvas transition hover:bg-ink/80">
                Stop reminders
              </button>
            </form>
          )}
        </PageTop>
      </main>
    </>
  );
}
