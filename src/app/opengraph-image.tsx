import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolioData";

export const alt = `${profile.name} — Data Science & Biomedical Informatics Portfolio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#070809",
          color: "#f4f6f8",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          backgroundImage:
            "radial-gradient(circle at 88% 18%, rgba(34, 211, 238, 0.22), transparent 46%), radial-gradient(circle at 12% 85%, rgba(16, 185, 129, 0.14), transparent 42%)",
        }}
      >
        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(34, 211, 238, 0.4)",
              backgroundColor: "rgba(34, 211, 238, 0.1)",
              color: "#22d3ee",
              fontSize: "18px",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            <span>ATG · Biomedical Informatics</span>
          </div>
          <div style={{ color: "#94a3b8", fontSize: "18px" }}>{profile.location}</div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div style={{ fontSize: "76px", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.02 }}>
            {profile.name}
          </div>
          <div style={{ fontSize: "30px", color: "#22d3ee", fontWeight: 500, lineHeight: 1.25 }}>
            {profile.headline}
          </div>
          <div style={{ fontSize: "23px", color: "#cbd5e1", lineHeight: 1.45 }}>
            {profile.subheadline}
          </div>
        </div>

        {/* Bottom strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "24px",
            fontSize: "19px",
            color: "#94a3b8",
          }}
        >
          <div style={{ display: "flex", gap: "24px" }}>
            <span style={{ color: "#34d399" }}>● {profile.availabilityShort}</span>
            <span>CompGineer 2026 Presenter</span>
          </div>
          <span style={{ color: "#e2e8f0" }}>github.com/engrasifahmed</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
