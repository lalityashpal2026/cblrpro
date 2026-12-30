import { ImageResponse } from "next/og";

// Default social-share preview image (WhatsApp, Instagram, Facebook, Twitter/X,
// LinkedIn...) for the whole site. Any page can override this by adding its own
// opengraph-image.tsx in that route's folder; until then, every page shares this
// one banner. Generated on request by Vercel — no image file to keep in sync.
export const alt = "Aspire Academy — CBLR Exam 2027 Test Series";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 140,
            height: 140,
            borderRadius: "50%",
            background: "rgba(245, 158, 11, 0.15)",
            border: "3px solid #f59e0b",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 56,
            fontWeight: 800,
            color: "#f59e0b",
            marginBottom: 36,
          }}
        >
          AA
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 56,
            fontWeight: 700,
            color: "#ffffff",
          }}
        >
          Aspire Academy
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 30,
            color: "#f59e0b",
            fontWeight: 600,
          }}
        >
          CBLR Exam 2027 Test Series
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 10,
            fontSize: 22,
            color: "#cbd5e1",
          }}
        >
          Sectional Tests · Full-Length Mocks · Previous Year Papers
        </div>
      </div>
    ),
    { ...size }
  );
}
