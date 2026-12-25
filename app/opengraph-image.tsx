import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "Aspire Academy — CBLR Exam 2027 Test Series";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          background: "#0f172a",
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              background: "#f59e0b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            AA
          </div>
          <div style={{ fontSize: "34px", fontWeight: 700, color: "#ffffff" }}>
            Aspire Academy
          </div>
        </div>
        <div
          style={{
            fontSize: "58px",
            fontWeight: 800,
            color: "#ffffff",
            lineHeight: 1.15,
            maxWidth: "980px",
          }}
        >
          Crack the CBLR Exam
        </div>
        <div
          style={{
            fontSize: "58px",
            fontWeight: 800,
            color: "#f59e0b",
            lineHeight: 1.15,
            marginBottom: "28px",
          }}
        >
          2027 F-Card &amp; G-Card Test Series
        </div>
        <div style={{ fontSize: "28px", color: "#cbd5e1", display: "flex" }}>
          150 Questions &nbsp;•&nbsp; 450 Marks &nbsp;•&nbsp; Instant Results
        </div>
      </div>
    ),
    { ...size }
  );
}
