import { NextResponse } from "next/server";
import { emailReady } from "@/lib/email";
import { untoldCount } from "@/lib/enquiries";
import { redis } from "@/lib/store";

export const dynamic = "force-dynamic";

// 200 when an enquiry sent now would be saved and reach Chris, 503 when it wouldn't. The monitor in
// .github/workflows/monitor.yml checks it. Says yes or no only, never what is stored.
let last: { at: number; checks: Record<string, boolean> } | null = null;

export async function GET() {
  if (!last || Date.now() - last.at > 30_000) {
    const checks = { email: emailReady(), store: false, retries: false, delivered: false };
    try {
      const [ran, waiting] = await Promise.all([redis<string | null>("GET", "health:cron"), untoldCount()]);
      checks.store = true;
      checks.retries = !!ran && Date.now() - Number(ran) < 60 * 60 * 1000;
      checks.delivered = waiting === 0;
    } catch {}
    last = { at: Date.now(), checks };
  }
  const ok = Object.values(last.checks).every(Boolean);
  return NextResponse.json({ ok, ...last.checks }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
