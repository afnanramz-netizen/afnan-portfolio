import type { ProjectPlaceholder as PlaceholderKind } from "@/types";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";

/**
 * Abstract artwork shown while a project has no real screenshot.
 * It is clearly labelled "Preview coming soon" and never pretends to be the
 * project's interface. Adding a real `cover` in src/data/projects.ts replaces it.
 */

function RadarArt() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative aspect-square h-[135%] rounded-full border border-line">
        {[0.72, 0.46, 0.2].map((scale) => (
          <div
            key={scale}
            className="absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-line"
            style={{ width: `${scale * 100}%` }}
          />
        ))}
        <div className="absolute left-1/2 top-0 h-full w-px bg-white/10" />
        <div className="absolute left-0 top-1/2 h-px w-full bg-white/10" />
        {/* rotating sweep */}
        <div
          className="absolute inset-0 animate-[radar-sweep_7s_linear_infinite] rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, transparent 280deg, color-mix(in srgb, var(--blue-light) 50%, transparent) 360deg)",
          }}
        />
        {/* a few "contacts" */}
        {[
          { left: "62%", top: "30%" },
          { left: "36%", top: "58%" },
          { left: "70%", top: "64%" },
        ].map((position, index) => (
          <span
            key={index}
            className="absolute size-1.5 rounded-full bg-highlight shadow-[0_0_14px_3px_var(--glow-highlight)]"
            style={position}
          />
        ))}
      </div>
    </div>
  );
}

function WaveformArt() {
  const bars = Array.from({ length: 44 }, (_, i) => {
    // Whole numbers only: the server and the browser round decimals differently.
    const height = Math.round(18 + 74 * Math.abs(Math.sin(i * 0.46) * Math.cos(i * 0.19)));
    return { height, delay: (i % 11) * 0.12 };
  });
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-[0.55%] px-[8%]">
      {bars.map((bar, index) => (
        <span
          key={index}
          className="w-full max-w-2 origin-center animate-[bar-pulse_2.2s_ease-in-out_infinite] rounded-full bg-gradient-to-t from-accent-deep via-accent to-highlight"
          style={{
            height: `${bar.height}%`,
            animationDelay: `${bar.delay.toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}

function ShowroomArt() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-3/4"
        style={{
          background:
            "radial-gradient(ellipse 55% 70% at 50% 0%, color-mix(in srgb, var(--ice) 28%, transparent), transparent 70%)",
        }}
      />
      <div
        className="absolute inset-x-[-30%] bottom-0 h-1/2 origin-bottom"
        style={{
          transform: "perspective(420px) rotateX(62deg)",
          backgroundImage:
            "linear-gradient(rgb(255 255 255 / 0.12) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.12) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "linear-gradient(to top, #000, transparent)",
          WebkitMaskImage: "linear-gradient(to top, #000, transparent)",
        }}
      />
    </div>
  );
}

type ProjectPlaceholderProps = {
  kind: PlaceholderKind;
  /** Project name, used for the accessible description. */
  title: string;
  className?: string;
};

export function ProjectPlaceholder({ kind, title, className }: ProjectPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={`${title}: preview coming soon`}
      className={cn(
        "relative size-full overflow-hidden bg-[radial-gradient(ellipse_at_30%_20%,var(--placeholder-top),var(--placeholder-bottom)_70%)]",
        className,
      )}
    >
      {kind === "radar" && <RadarArt />}
      {kind === "waveform" && <WaveformArt />}
      {kind === "showroom" && <ShowroomArt />}
      <Tag tone="foreground" className="absolute bottom-3 left-3 py-1.5 bg-background/60! sm:bottom-4 sm:left-4">
        Preview coming soon
      </Tag>
    </div>
  );
}
