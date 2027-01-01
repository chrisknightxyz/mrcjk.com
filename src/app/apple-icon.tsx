import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The icon.svg mark, full bleed, for phone home screens.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#000" }}>
        <svg viewBox="0 0 64 64" width="180" height="180">
          <path transform="translate(9.8 45.8) scale(.5)" d="M4.4 0V-54.6H18.8V-44.9H19.4Q21.1 -49.7 25.1 -52.5Q29.2 -55.3 34.7 -55.3Q40.3 -55.3 44.2 -52.5Q48.1 -49.7 49.5 -44.9H50Q51.7 -49.6 56.1 -52.4Q60.5 -55.3 66.5 -55.3Q74.1 -55.3 78.9 -50.4Q83.7 -45.6 83.7 -36.7V0H68.6V-33.7Q68.6 -38.3 66.1 -40.5Q63.7 -42.8 60.1 -42.8Q56 -42.8 53.7 -40.2Q51.4 -37.5 51.4 -33.3V0H36.7V-34.1Q36.7 -38 34.4 -40.4Q32.1 -42.8 28.4 -42.8Q25.9 -42.8 23.9 -41.5Q21.9 -40.2 20.7 -38Q19.5 -35.8 19.5 -32.7V0Z" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
