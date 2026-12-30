import { NextResponse } from "next/server";
import { site } from "@/content/site";
import { stopReminders } from "@/lib/leads";
import { overLimit, visitor } from "@/lib/limit";

// The button on /stop. A button, not the link itself, because email scanners open links.
export async function POST(req: Request) {
  const id = (await req.formData().catch(() => null))?.get("id");
  const origin = process.env.VERCEL_ENV === "production" ? site.url : new URL(req.url).origin;
  const done = !(await overLimit(`stop:${visitor(req.headers)}`, 20, 600)) && (await stopReminders(id).catch(() => false));
  return NextResponse.redirect(`${origin}/stop/${done ? "done" : "problem"}`, 303);
}
