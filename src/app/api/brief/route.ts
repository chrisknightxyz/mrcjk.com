import { NextResponse } from "next/server";
import { readBrief, saveBrief, tellBrief } from "@/lib/briefs";
import { readBody } from "@/lib/clean";
import { rowsHtml, rowsText, sendEmail } from "@/lib/email";
import { overLimit, visitor } from "@/lib/limit";
import { unseal } from "@/lib/pay-link";
import { site } from "@/content/site";

// Takes a brief from its private link. Says ok only once it's saved or emailed.
export async function POST(req: Request) {
  const body = await readBody(req, 40_000);
  const brief = body && unseal("brief", body.token);
  if (!brief) return NextResponse.json({ error: "Bad link" }, { status: 400 });
  const read = readBrief(body.answers);
  if ("field" in read) return NextResponse.json({ error: "Missing", field: read.field }, { status: 400 });
  if (await overLimit(`brief:${visitor(req.headers)}`, 20, 600)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  try {
    const saved = await saveBrief(brief, read.answers);
    if (!(await tellBrief(saved))) console.error("Brief saved but not emailed; it will be sent again");
    return NextResponse.json({ ok: true, due: saved.due });
  } catch (e) {
    console.error("Brief not saved", e instanceof Error ? e.message : "");
  }
  // The store is down. Emailing it still gets it there; the clock starts now all the same.
  const due = brief.rush ? Date.now() + 24 * 60 * 60 * 1000 : null;
  const rows = [["Not saved", "The store was down, so keep this email"] as [string, string], ...(brief.rush ? ([["Promised", "24-hour rush, from the time of this email"]] as [string, string][]) : []), ...read.answers, ["Order", brief.id] as [string, string]];
  if (await sendEmail({ id: `brief-unsaved-${brief.id}`, to: site.email, subject: "Brief", text: rowsText(rows), html: rowsHtml(rows) })) return NextResponse.json({ ok: true, due });
  return NextResponse.json({ error: "Could not take this" }, { status: 503 });
}
