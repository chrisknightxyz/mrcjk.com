import { NextResponse } from "next/server";
import { retryBriefs } from "@/lib/briefs";
import { retryUntold } from "@/lib/enquiries";
import { followUp } from "@/lib/leads";
import { same } from "@/lib/secret";
import { redis } from "@/lib/store";

export const dynamic = "force-dynamic";

// Every 15 minutes (vercel.json): emails Chris any request or brief he hasn't been told about yet, tells him
// who left before ordering, sends reminders if they're switched on (lib/leads.ts), and notes
// that it ran so /api/health can spot it stopping. Vercel sends CRON_SECRET with each call.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !same(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  try {
    const waiting = (await retryUntold()) + (await retryBriefs());
    await followUp().catch((e) => console.error("Follow-up failed", e instanceof Error ? e.message : ""));
    await redis("SET", "health:cron", Date.now());
    return NextResponse.json({ ok: waiting === 0, waiting }, { status: waiting ? 500 : 200 });
  } catch (e) {
    console.error("Enquiry retry failed", e instanceof Error ? e.message : "");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
