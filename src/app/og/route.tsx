import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { quoted, site } from "@/content/site";
import { usd } from "@/lib/basket";

// Draws the share card for WhatsApp, iMessage, LinkedIn and X: the headline, the price
// and the picture from the homepage. The site serves a JPEG copy, public/og.jpg, because WhatsApp drops previews over
// about 300 KB. After changing this card, open /og and save it over public/og.jpg as a JPEG.
export const dynamic = "force-static"; // Drawn once at build, where its fonts and images are on disk.

export async function GET() {
  const body = await readFile(join(process.cwd(), "src/assets/og-fonts/inter-latin-400-normal.woff"));
  // Searches come in from the left and run into a website, like the picture on the homepage.
  const y = [60, 150, 240, 390, 480, 570];
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0a0a0a", color: "#fff", fontFamily: "Inter" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" style={{ position: "absolute", left: 0, top: 0 }}>
          {y.map((v) => (
            <path key={v} d={`M700 ${v}C800 ${v} 790 315 880 315`} stroke="#5a5a5a" strokeWidth="1.5" />
          ))}
          <rect x="880" y="115" width="400" height="400" rx="16" fill="#111" stroke="#6b6b6b" strokeWidth="1.5" />
          <path d="M908 150h70M1100 150h100" stroke="#8c8c8c" strokeWidth="6" strokeLinecap="round" />
          <rect x="908" y="182" width="372" height="190" rx="10" fill="#1e3a9a" />
          <path d="M936 262h190M936 292h140" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
          <rect x="930" y="322" width="96" height="30" rx="15" fill="#fff" />
          <rect x="908" y="392" width="110" height="123" rx="8" fill="#222" />
          <rect x="1034" y="392" width="110" height="123" rx="8" fill="#222" />
          <rect x="1160" y="392" width="110" height="123" rx="8" fill="#222" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 760, padding: "64px 0 60px 72px" }}>
          <div style={{ display: "flex", fontSize: 28 }}>{site.name}, {site.role}</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 70, lineHeight: 1.14, letterSpacing: -2.6 }}>
            <span>Websites that</span>
            <span>make you money</span>
            <span style={{ color: "#8c8c8c", fontSize: 38, letterSpacing: -1, marginTop: 22 }}>Found on Google and ChatGPT</span>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#b4b4b4" }}>{`mrcjk.com, from ${usd(quoted.website)}`}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Inter", data: body, weight: 400, style: "normal" }] },
  );
}
