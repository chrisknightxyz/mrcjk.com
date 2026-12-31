import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The icon.svg mark, full bleed, for phone home screens.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0a0a0a" }}>
        <svg viewBox="0 0 64 64" width="180" height="180">
          <path transform="translate(14.7 13) scale(.38)" d="M0 0H26V46L41 0 53 12 71 18 91 44 83 55 61 45 53 54 89 100H54L26 62V100H0Z" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
