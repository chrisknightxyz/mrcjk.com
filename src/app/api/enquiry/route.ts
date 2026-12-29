import { NextResponse } from "next/server";
import { isSaved, markFlood, markTold, readEnquiry, saveEnquiry, tellOwner, tellVisitor } from "@/lib/enquiries";
import { overLimit, overToday, visitor } from "@/lib/limit";
import { storeReady } from "@/lib/store";

// Takes a request from the site: saves it, emails Chris, then emails the visitor a confirmation.
// Answers ok only if it was saved or emailed. Otherwise 503, and the form offers WhatsApp or email.

const MAX_BYTES = 20_000;
const DAY = 24 * 60 * 60;

export async function POST(req: Request) {
  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return NextResponse.json({ error: "Too long" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const input = body as Record<string, unknown>;

  // Honeypot: people never see this field, bots fill it in.
  if (typeof input.leaveBlank === "string" && input.leaveBlank.trim()) return NextResponse.json({ ok: true });

  const read = readEnquiry(input);
  if ("field" in read) return NextResponse.json({ error: "Missing or invalid", field: read.field }, { status: 400 });
  const { enquiry } = read;

  const who = visitor(req.headers);
  if ((await overLimit(`enquiry:${who}`, 5, 600)) || (await overLimit(`enquiry-day:${who}`, 20, DAY))) {
    // Trying again because the answer to an earlier try got lost: it did arrive, so say so.
    if (storeReady() && (await isSaved(enquiry.id))) return NextResponse.json({ ok: true, confirmed: false });
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let saved: Awaited<ReturnType<typeof saveEnquiry>> | null = null;
  if (storeReady()) {
    try {
      saved = await saveEnquiry(enquiry);
    } catch (e) {
      console.error("Enquiry not saved", e instanceof Error ? e.message : "");
    }
  }
  // The same request sent twice (a double click, or a retry after a dropped connection).
  if (saved === "told") return NextResponse.json({ ok: true, confirmed: false });

  // Far more in a day than this site gets: keep saving them, and let the retry job send them together.
  if (saved && (await overToday("enquiry:all", 50))) {
    await markFlood().catch(() => {});
    return NextResponse.json({ ok: true, confirmed: false });
  }
  // Nowhere to keep them, so past this the form offers WhatsApp or email instead of using up the day's emails.
  if (!saved && (await overToday("enquiry:unsaved", 60))) return NextResponse.json({ error: "Could not take this request" }, { status: 503 });

  const told = await tellOwner(enquiry);
  if (!saved && !told) return NextResponse.json({ error: "Could not take this request" }, { status: 503 });
  if (saved && told) await markTold(enquiry.id).catch(() => {});
  if (saved && !told) console.error("Enquiry saved but not emailed; it will be sent again");

  return NextResponse.json({ ok: true, confirmed: await tellVisitor(enquiry) });
}
