import type { CSSProperties } from "react";
import { AtmosphereShift } from "@/components/case-study/AtmosphereShift";
import type { AtmosphereKind } from "@/types/case-study";

/**
 * Bars for the audio atmosphere. The heights and delays are worked out from
 * the bar's number (never random), so the server and the browser always draw
 * exactly the same thing.
 */
const BARS = Array.from({ length: 56 }, (_, i) => ({
  min: 0.1 + ((i * 37) % 22) / 100,
  max: 0.42 + ((i * 53) % 52) / 100,
  delay: -(((i * 17) % 32) / 10),
}));

/**
 * The world behind a project's page: aviation sky and flight paths, a matte
 * showroom with a slow metallic sheen, an audio room with breathing bars,
 * deep space, or a travel horizon with a low gold sun. It is only CSS and one small SVG; all colours come from the
 * project's theme (--cs-accent, --cs-glow, --cs-ground) set by the page.
 * Decorative, so hidden from screen readers; the motion stops for visitors who
 * ask for less.
 */
export function ProjectAtmosphere({ kind }: { kind: AtmosphereKind }) {
  return (
    <div aria-hidden="true" className={`atmo atmo-${kind}`}>
      <AtmosphereShift>
      {kind === "aviation" && <div className="atmo-sky" />}
      {kind === "space" && <div className="atmo-nebula" />}
      <div className="atmo-wash" />

      {kind === "aviation" && (
        <svg className="size-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
          <path className="flight-path" d="M-60 790 C 300 420, 760 300, 1500 110" />
          <path className="flight-path" style={{ animationDuration: "42s" }} d="M-60 560 C 380 520, 880 180, 1500 340" />
          <path className="flight-path" style={{ animationDuration: "55s" }} d="M200 960 C 520 620, 1000 560, 1500 700" />
        </svg>
      )}

      {kind === "automotive" && (
        <>
          <div className="atmo-sheen" />
          <div className="atmo-floor" />
        </>
      )}

      {kind === "audio" && (
        <>
          <div className="atmo-rings" />
          <div className="audio-bars">
            {BARS.map((bar, i) => (
              <span
                key={i}
                className="audio-bar"
                style={
                  {
                    "--bar-min": bar.min,
                    "--bar-max": bar.max,
                    animationDelay: `${bar.delay}s`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </>
      )}

      {kind === "travel" && (
        <>
          <div className="atmo-sun" />
          <div className="atmo-orbit" />
        </>
      )}

      {kind === "space" && (
        <>
          <div className="atmo-stars atmo-stars-a" />
          <div className="atmo-stars atmo-stars-b" />
        </>
      )}

      <div className="atmo-fade" />
      </AtmosphereShift>
    </div>
  );
}
