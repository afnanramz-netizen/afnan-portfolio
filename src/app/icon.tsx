import { ImageResponse } from "next/og";
import { PALETTE } from "@/lib/design/palette";

// 48 x 48: Google asks for a favicon that is a multiple of 48 pixels square. It is the same drawing as before, larger,
// and browsers scale it down for the tab.
export const size = { width: 48, height: 48 };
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
          borderRadius: 10,
          color: PALETTE.cloud,
          fontSize: 34,
          fontWeight: 800,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        A
        <div style={{ position: "absolute", right: 6, bottom: 6, width: 7, height: 7, borderRadius: 7, background: PALETTE.copper }} />
      </div>
    ),
    size,
  );
}
