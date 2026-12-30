import { NextResponse } from "next/server";
import { readBody } from "@/lib/clean";
import { readLead, saveLead } from "@/lib/leads";
import { overLimit, overToday, visitor } from "@/lib/limit";
import { storeReady } from "@/lib/store";

// Saves the email someone gave to start an order. The page doesn't wait for this or show if it fails:
// losing a lead is better than losing the order.
export async function POST(req: Request) {
  const body = await readBody(req, 5000);
  const lead = body && readLead(body);
  if (!lead) return NextResponse.json({ ok: false }, { status: 400 });
  if (typeof body.leaveBlank === "string" && body.leaveBlank.trim()) return NextResponse.json({ ok: true });
  if (!storeReady() || (await overLimit(`lead:${visitor(req.headers)}`, 10, 600)) || (await overToday("lead:all", 300))) return NextResponse.json({ ok: false }, { status: 202 });
  try {
    await saveLead(lead);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Lead not saved", e instanceof Error ? e.message : "");
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}
