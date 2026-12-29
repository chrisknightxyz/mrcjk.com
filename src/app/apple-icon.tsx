import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The icon.svg mark, full bleed, for phone home screens.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#18242d" }}>
        <svg viewBox="0 0 64 64" width="180" height="180">
          <path d="M16 46V18h7.2L32 34.6 40.8 18H48v28h-6.6V29.8L34.4 43h-4.8l-7-13.2V46z" fill="#e9eeee" />
        </svg>
      </div>
    ),
    size,
  );
}
