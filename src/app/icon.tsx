import { ImageResponse } from "next/og";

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
          background: "#08080d",
          borderRadius: 7,
          color: "#f5f2fa",
          fontSize: 23,
          fontWeight: 800,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        A
        <div style={{ position: "absolute", right: 4, bottom: 4, width: 5, height: 5, borderRadius: 5, background: "#c98a5e" }} />
      </div>
    ),
    size,
  );
}
