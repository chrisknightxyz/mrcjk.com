import { NextResponse } from "next/server";
import { retryUntold } from "@/lib/enquiries";
import { same } from "@/lib/secret";
import { redis } from "@/lib/store";

export const dynamic = "force-dynamic";

// Every 15 minutes (vercel.json): emails Chris any enquiry he hasn't been told about yet, and notes
// that it ran so /api/health can spot it stopping. Vercel sends CRON_SECRET with each call.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !same(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  try {
    const waiting = await retryUntold();
    await redis("SET", "health:cron", Date.now());
    return NextResponse.json({ ok: waiting === 0, waiting }, { status: waiting ? 500 : 200 });
  } catch (e) {
    console.error("Enquiry retry failed", e instanceof Error ? e.message : "");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
