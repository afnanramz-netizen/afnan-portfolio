import { ImageResponse } from "next/og";
import { PALETTE } from "@/lib/design/palette";
import { SITE } from "@/lib/constants";

/** The picture shown when a link to the site is shared: 1200 x 630. */
export const OG_SIZE = { width: 1200, height: 630 } as const;

const FOREGROUND = PALETTE.cloud;
const SECONDARY = PALETTE.titanium;
const COPPER = PALETTE.copper;

type CardProps = {
  eyebrow: string;
  title: string;
  lines: string[];
  ground: string;
  accent: string;
  glow: string;
};

function Card({ eyebrow, title, lines, ground, accent, glow }: CardProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 84px",
        background: ground,
        backgroundImage: `radial-gradient(900px 520px at 88% 0%, ${glow}, transparent 70%)`,
        color: FOREGROUND,
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 56, height: 2, background: COPPER }} />
        <div style={{ fontSize: 24, letterSpacing: 8, color: SECONDARY, textTransform: "uppercase" }}>{eyebrow}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            fontSize: title.length > 12 ? 104 : 148,
            fontWeight: 800,
            letterSpacing: -4,
            lineHeight: 0.95,
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 32, color: SECONDARY, lineHeight: 1.3 }}>
          {lines.map((line) => (
            <div key={line} style={{ display: "flex" }}>
              {line}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 24, color: SECONDARY }}>
        <div style={{ display: "flex" }}>{new URL(SITE.url).host}</div>
        <div style={{ width: 14, height: 14, borderRadius: 14, background: accent }} />
      </div>
    </div>
  );
}

export function homeCard(): ImageResponse {
  return new ImageResponse(
    (
      <Card
        eyebrow="Portfolio"
        title="Afnan Ramz"
        lines={["Software Engineer · Creative Developer", "UI/UX Enthusiast · 3D Web Experiences"]}
        ground={PALETTE.obsidian}
        accent={PALETTE.blueLight}
        glow="rgba(142,172,194,0.28)"
      />
    ),
    OG_SIZE,
  );
}

export function projectCard(props: { title: string; category: string; tagline: string; ground: string; accent: string; glow: string }): ImageResponse {
  return new ImageResponse(
    (
      <Card
        eyebrow="Case study"
        title={props.title}
        lines={[props.category, props.tagline]}
        ground={props.ground}
        accent={props.accent}
        glow={props.glow}
      />
    ),
    OG_SIZE,
  );
}
