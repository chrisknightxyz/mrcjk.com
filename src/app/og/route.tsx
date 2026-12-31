import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { WORD } from "@/components/wordmark";
import { pillars } from "@/content/site";

// Draws the share card for WhatsApp, iMessage, LinkedIn and X: the logo, the headline and the
// three names, as on the homepage. The site serves a JPEG copy, public/og.jpg, because WhatsApp drops previews over
// about 300 KB. After changing this card, open /og and save it over public/og.jpg as a JPEG.
export const dynamic = "force-static"; // Drawn once at build, where its fonts and images are on disk.

export async function GET() {
  const body = await readFile(join(process.cwd(), "src/assets/og-fonts/inter-latin-400-normal.woff"));
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "60px 72px 56px", background: "#0a0a0a", color: "#fff", fontFamily: "Inter" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, color: "#b4b4b4" }}>
          <svg width="154" height="65" viewBox="4.4 -77 231 97.5">
            <path d={WORD} fill="#fff" />
          </svg>
          <span>Independent AI product engineering studio</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 122, lineHeight: 0.98, letterSpacing: -6.5 }}>
          <span>Websites that</span>
          <span>make you money</span>
        </div>
        <div style={{ display: "flex", borderTop: "2px solid #4a4a4a", paddingTop: 22, fontSize: 34, letterSpacing: -0.8 }}>
          {pillars.map((p) => (
            <span key={p.id} style={{ display: "flex", flexDirection: "column", width: 352 }}>
              {p.title}
              <span style={{ color: "#a3a3a3", fontSize: 26, letterSpacing: -0.3 }}>{p.plain}</span>
            </span>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Inter", data: body, weight: 400, style: "normal" }] },
  );
}
