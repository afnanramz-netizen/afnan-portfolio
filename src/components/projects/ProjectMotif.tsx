import type { CaseTheme } from "@/types/case-study";

/**
 * The line drawing behind a project's picture in the showcase. Each project
 * has its own, in its own colour: flight paths for AeroTrack, a showroom floor
 * for AUTOVÉRA, a listening room for SONORA, orbits for ORBIT and a horizon
 * for LUMI. They are decoration only (hidden from screen readers), drawn as
 * plain lines with no blur, and they never show made-up interface or data.
 * Their slow movement only runs while the card is on screen (see ".sc" in
 * globals.css) and stops for "reduce motion".
 */

const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" } as const;

function Aviation() {
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
      {/* a faint globe grid: parallels and meridians */}
      <g {...LINE} opacity="0.16">
        {[110, 220, 330, 440].map((y) => (
          <path key={y} d={`M-40 ${y} Q400 ${y - 64} 840 ${y}`} />
        ))}
        {[90, 245, 400, 555, 710].map((x) => (
          <path key={x} d={`M${x} -20 Q${400 + (x - 400) * 1.22} 250 ${x} 520`} />
        ))}
      </g>
      {/* three routes that keep moving */}
      <path className="sc-path" d="M-20 430 C 180 250, 430 120, 820 56" />
      <path className="sc-path" style={{ animationDuration: "44s" }} d="M-20 236 C 240 300, 520 84, 820 190" />
      <path className="sc-path" style={{ animationDuration: "58s" }} d="M110 520 C 300 360, 560 330, 820 404" />
      {/* waypoints */}
      <g {...LINE} opacity="0.5">
        {[
          [236, 258],
          [596, 150],
          [468, 352],
        ].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 7} ${y}h14M${x} ${y - 7}v14`} />
        ))}
        <circle cx="236" cy="258" r="13" opacity="0.5" />
      </g>
      {/* a compass ring in the corner */}
      <g {...LINE}>
        <circle cx="724" cy="412" r="54" strokeDasharray="1 8" opacity="0.45" />
        <circle cx="724" cy="412" r="38" opacity="0.14" />
        <path d="M724 352v14M724 458v14M664 412h14M770 412h14" opacity="0.4" />
      </g>
    </svg>
  );
}

function Automotive() {
  return (
    <>
      <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
        {/* twin pinstripes, as on a coachline */}
        <g {...LINE} opacity="0.2">
          <path d="M-20 34H820" />
          <path d="M-20 41H820" opacity="0.5" />
        </g>
        {/* the showroom floor, drawn in perspective */}
        <g {...LINE} opacity="0.13">
          {[-360, -170, 20, 210, 400, 590, 780, 970, 1160].map((x) => (
            <path key={x} d={`M400 316L${x} 520`} />
          ))}
          {[330, 348, 374, 412, 468].map((y) => (
            <path key={y} d={`M-20 ${y}H820`} />
          ))}
        </g>
        <path {...LINE} d="M-20 316H820" opacity="0.3" />
      </svg>
      <div className="sc-sheen" />
    </>
  );
}

/** Heights of the sound bars, fixed so the server and the browser draw the same thing. */
const BARS = [0.34, 0.52, 0.78, 0.46, 0.9, 0.62, 0.38, 0.7, 0.96, 0.58, 0.42, 0.82, 0.66, 0.36, 0.74, 0.5, 0.88, 0.6, 0.4, 0.72, 0.94, 0.54, 0.44, 0.8, 0.64, 0.34, 0.7, 0.48];

function Audio() {
  return (
    <>
      <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
        {/* a room, seen from above: rings spreading from the middle */}
        <g {...LINE}>
          {[70, 130, 190, 250, 310, 370, 430].map((r, i) => (
            <circle key={r} cx="400" cy="250" r={r} opacity={0.2 - i * 0.022} />
          ))}
        </g>
      </svg>
      <div className="sc-bars">
        {BARS.map((height, i) => (
          <span
            key={i}
            className="sc-bar"
            style={{ ["--bar-max" as string]: height, ["--bar-min" as string]: height * 0.4, animationDelay: `${(i % 7) * -0.45}s` }}
          />
        ))}
      </div>
    </>
  );
}

/** Star positions, fixed for the same reason as the bars. */
const STARS = [
  [42, 60, 1.2], [118, 210, 0.8], [176, 96, 1], [236, 404, 0.9], [298, 48, 0.7], [352, 300, 1.1], [432, 78, 0.8], [486, 440, 1],
  [548, 150, 0.7], [612, 318, 1.2], [668, 62, 0.9], [726, 232, 0.8], [770, 420, 1], [88, 338, 0.7], [204, 290, 0.6], [392, 190, 0.6],
  [520, 256, 0.7], [640, 468, 0.8], [30, 452, 0.9], [760, 132, 0.6],
];

function Space() {
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
      <g fill="#fff">
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity={0.3 + r * 0.25} />
        ))}
      </g>
      {/* three orbits around one centre; the dashed one keeps turning */}
      <g transform="rotate(-16 400 250)">
        <g {...LINE}>
          <ellipse cx="400" cy="250" rx="420" ry="150" opacity="0.14" />
          <ellipse className="sc-path" cx="400" cy="250" rx="320" ry="112" style={{ animationDuration: "70s" }} />
          <ellipse cx="400" cy="250" rx="214" ry="74" opacity="0.2" />
        </g>
        <g fill="currentColor">
          <circle cx="820" cy="250" r="3.5" opacity="0.7" />
          <circle cx="174" cy="171" r="5" opacity="0.8" />
          <circle cx="560" cy="299" r="3" opacity="0.6" />
        </g>
        <circle {...LINE} cx="174" cy="171" r="11" opacity="0.3" />
      </g>
    </svg>
  );
}

function Travel() {
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
      {/* a low sun on the horizon */}
      <g {...LINE}>
        {[44, 82, 120, 158].map((r, i) => (
          <path key={r} d={`M${590 - r} 344A${r} ${r} 0 0 1 ${590 + r} 344`} opacity={0.44 - i * 0.09} />
        ))}
        <path d="M-20 344H820" opacity="0.4" />
      </g>
      {/* its light on the water */}
      <g {...LINE} opacity="0.26">
        <path d="M534 362h112M556 382h68M520 404h140M566 428h48M540 454h100" />
      </g>
      {/* the journey there */}
      <path className="sc-path" style={{ animationDuration: "50s" }} d="M-20 300 C 150 150, 380 130, 590 236" />
      <circle cx="590" cy="236" r="3.5" fill="currentColor" opacity="0.8" />
      <circle {...LINE} cx="590" cy="236" r="10" opacity="0.35" />
    </svg>
  );
}

export function ProjectMotif({ kind }: { kind?: CaseTheme["atmosphere"] }) {
  if (!kind) return null;
  return (
    <div aria-hidden="true" className="sc-motif">
      {kind === "aviation" && <Aviation />}
      {kind === "automotive" && <Automotive />}
      {kind === "audio" && <Audio />}
      {kind === "space" && <Space />}
      {kind === "travel" && <Travel />}
    </div>
  );
}
