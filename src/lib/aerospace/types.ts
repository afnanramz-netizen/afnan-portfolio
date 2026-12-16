/** Shared names for the engine experience (plain three.js rebuild of Afnan Aerospace Titanium). */

/** The four components that can be hovered and inspected. */
export type HotPart = "fan" | "compressor" | "spinner" | "housing";

/** "high" is the original's full detail; "low" is the original's own lighter version (see engine/build.ts QUALITY). */
export type Tier = "high" | "low";

/** "cinematic": the camera follows the scroll. "interactive": the visitor orbits and zooms on top of it. */
export type CamMode = "cinematic" | "interactive";
