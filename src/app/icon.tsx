import { ImageResponse } from "next/og";
import { PALETTE } from "@/lib/design/palette";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** The browser-tab icon: a white "A" on the page black with a small copper mark. */
export default function Icon() {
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
          borderRadius: 7,
          color: PALETTE.cloud,
          fontSize: 23,
          fontWeight: 800,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        A
        <div style={{ position: "absolute", right: 4, bottom: 4, width: 5, height: 5, borderRadius: 5, background: PALETTE.copper }} />
      </div>
    ),
    size,
  );
}
