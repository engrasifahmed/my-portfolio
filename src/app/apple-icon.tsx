import { ImageResponse } from "next/og";

// Home-screen icon: the same "AA" monogram as the navbar and app/icon.svg.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", backgroundColor: "#070809" }}>
        <svg width="180" height="180" viewBox="0 0 40 40" fill="none">
          <path d="M8 30 14.75 10 21.5 30" stroke="#eceff0" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M18.5 30 25.25 10 32 30" stroke="#22d3ee" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    ),
    size,
  );
}
