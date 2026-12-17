import { ImageResponse } from "next/og";
import { readLuxuryColors } from "@/lib/design/luxury-values";
import { PALETTE } from "@/lib/design/palette";
import { SITE } from "@/lib/constants";

/** The picture shown when a link to the site is shared: 1200 x 630. */
export const OG_SIZE = { width: 1200, height: 630 } as const;

/** The text colours of a card. A case-study card keeps the ones it has always had. */
type CardInk = { foreground: string; secondary: string; copper: string };
const TITANIUM_INK: CardInk = { foreground: PALETTE.cloud, secondary: PALETTE.titanium, copper: PALETTE.copper };

type CardProps = {
  eyebrow: string;
  title: string;
  lines: string[];
  ground: string;
  accent: string;
  glow: string;
  ink?: CardInk;
};

/** "#rrggbb" and a strength from 0 to 1, as the rgba() text this picture renderer understands. */
function rgba(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
}

function Card({ eyebrow, title, lines, ground, accent, glow, ink = TITANIUM_INK }: CardProps) {
  const { foreground: FOREGROUND, secondary: SECONDARY, copper: COPPER } = ink;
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

/** The site's own card, in the luxury palette: Obsidian, one Garnet wall-wash, a Copper mark. */
export function homeCard(): ImageResponse {
  // read from the stylesheet when the site is built, so the card can never drift from the page
  const lx = readLuxuryColors();
  return new ImageResponse(
    (
      <Card
        eyebrow="Portfolio"
        title="Afnan Ramz"
        lines={["Software Engineer · Creative Developer", "UI/UX Enthusiast · 3D Web Experiences"]}
        ground={lx.obsidian}
        accent={lx.copper}
        glow={rgba(lx.garnet, 0.5)}
        ink={{ foreground: lx.bone, secondary: lx.smoke, copper: lx.copper }}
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
