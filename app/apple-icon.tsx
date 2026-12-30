import { ImageResponse } from "next/og";

// iOS home-screen icon when a student "Adds to Home Screen" — same navy
// shield + amber "AA" as the site's favicon/navbar logo, just filled edge
// to edge (Apple touch icons have no transparency/rounding of their own).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f172a",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 72,
            fontWeight: 800,
            color: "#f59e0b",
            fontFamily: "Arial, sans-serif",
          }}
        >
          AA
        </div>
      </div>
    ),
    { ...size }
  );
}
