/**
 * All the words of the engine experience, in one place. Copied word for word from the original Afnan Aerospace
 * Titanium (src/data/copy.ts and src/data/parts.ts): Afnan's own wording. Nothing here is invented.
 * The hero lines of the original page ("ENGINEERED TO BUILD. DESIGNED TO CREATE.") are not part of the four scenes.
 */

export const SEQUENCES = [
  {
    n: "01",
    name: "ENGINEERING",
    lines: ["BUILT ON ENGINEERING", "PRECISION."],
    support: "My journey began with an interest in aircraft engineering, mechanical systems and the precision behind complex machines.",
  },
  {
    n: "02",
    name: "TRANSFORMATION",
    lines: ["EVOLVING BEYOND", "THE MACHINE."],
    support: "An engineering mindset became the foundation for exploring new technologies, software systems and digital experiences.",
  },
  {
    n: "03",
    name: "SOFTWARE",
    lines: ["ENGINEERING THE", "DIGITAL WORLD."],
    support: "Today, I apply engineering principles to software development, interactive applications and digital product experiences.",
  },
  {
    n: "04",
    name: "CREATION",
    lines: ["DESIGNED TO CREATE", "WHAT'S NEXT."],
    support: "Combining engineering precision, software development and creative thinking to build meaningful digital experiences.",
  },
] as const;

export const HINTS = {
  rotate: "DRAG TO ROTATE · HOVER TO DISCOVER",
  orbit: "DRAG TO ORBIT · PINCH TO ZOOM",
} as const;

/** Shown in the inspection panel, as in the original. */
export const INSPECT_NOTE = "Modelled component. Details describe this 3D model, not a certified part.";
