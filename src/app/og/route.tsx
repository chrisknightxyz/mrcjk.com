import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { build, care } from "@/content/site";
import { gbp } from "@/lib/basket";

// Draws the share card for WhatsApp, iMessage, LinkedIn and X: the homepage's dusk, with someone in
// and the light on. The site serves a JPEG copy, public/og.jpg, because WhatsApp drops previews over
// about 300 KB. After changing this card, open /og and save it over public/og.jpg as a JPEG.
export const dynamic = "force-static"; // Drawn once at build, where its fonts and images are on disk.

const file = (p: string) => readFile(join(process.cwd(), p));

export async function GET() {
  const [medium, regular, photo] = await Promise.all([
    file("src/assets/og-fonts/familjen-grotesk-latin-500-normal.woff"),
    file("src/assets/og-fonts/familjen-grotesk-latin-400-normal.woff"),
    file("public/chris-knight.jpg"),
  ]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#18242d", color: "#e9eeee", fontFamily: "Familjen" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 880, padding: "56px 64px" }}>
          <div style={{ fontSize: 34, fontWeight: 500, letterSpacing: -0.7 }}>MRCJK</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 98, fontWeight: 500, lineHeight: 1, letterSpacing: -3.4 }}>
            <span>Websites that</span>
            <span>make you money</span>
          </div>
          <div style={{ fontSize: 26, color: "#b8c5cb" }}>{`Your homepage draft in 24 hours. From ${gbp(build.once!)}, then ${gbp(care.monthly!)} a month.`}</div>
        </div>
        <div style={{ display: "flex", position: "relative", width: 320, height: 630, overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/jpeg;base64,${photo.toString("base64")}`} alt="" width={945} height={630} style={{ position: "absolute", left: -330, top: 0 }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 320, height: 630, background: "rgba(255, 194, 122, 0.16)" }} />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Familjen", data: medium, weight: 500, style: "normal" },
        { name: "Familjen", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
