import { ImageResponse } from "next/og";
import { PALETTE } from "@/lib/design/palette";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The icon used when the site is added to a phone's home screen. */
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
          background: PALETTE.obsidian,
          color: PALETTE.cloud,
          fontSize: 124,
          fontWeight: 800,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        A
        <div style={{ position: "absolute", right: 30, bottom: 30, width: 20, height: 20, borderRadius: 20, background: PALETTE.copper }} />
      </div>
    ),
    size,
  );
}
