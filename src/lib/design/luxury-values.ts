import { readFileSync } from "node:fs";
import path from "node:path";
import { LUXURY_TOKENS, type LuxuryColor, type LuxuryColors } from "./luxury";

/**
 * THE LUXURY COLOUR VALUES, read from the stylesheet.
 *
 * The values are written in one place only: src/app/globals.css, section 9.1.
 * This file reads them from there, so code never carries a second copy that
 * could drift. If the stylesheet and the list of names in luxury.ts disagree,
 * it throws, and the build stops with a message saying what to fix.
 *
 * It reads a file, so it only works where files can be read: while the site is
 * built and on the server. A component marked "use client" cannot import it.
 */

/** Where the values are written. */
const STYLESHEET = path.join(process.cwd(), "src", "app", "globals.css");

/** One line of the form  --lx-name: #rrggbb; */
const COLOUR_LINE = /^[ \t]*(--lx-[a-z0-9-]+)[ \t]*:[ \t]*(#[0-9a-fA-F]{6})[ \t]*;/gm;

let remembered: LuxuryColors | undefined;

/** Every colour of the luxury palette with its value, for example `{ garnet: "#781e35", ... }`. */
export function readLuxuryColors(): LuxuryColors {
  // A finished build never changes, so one read is enough there. While developing, read again each time.
  if (remembered && process.env.NODE_ENV === "production") return remembered;

  const written = new Map<string, string>();
  for (const [, variable, value] of readFileSync(STYLESHEET, "utf8").matchAll(COLOUR_LINE)) {
    if (written.has(variable)) {
      throw new Error(`Luxury palette: ${variable} is written twice in src/app/globals.css. Keep one line.`);
    }
    written.set(variable, value.toLowerCase());
  }

  const colors = {} as Record<LuxuryColor, string>;
  for (const [name, variable] of Object.entries(LUXURY_TOKENS) as [LuxuryColor, string][]) {
    const value = written.get(variable);
    if (!value) {
      throw new Error(
        `Luxury palette: ${variable} is listed in src/lib/design/luxury.ts but src/app/globals.css (section 9.1) has no line "${variable}: #rrggbb;".`,
      );
    }
    colors[name] = value;
    written.delete(variable);
  }
  if (written.size > 0) {
    throw new Error(
      `Luxury palette: src/app/globals.css has colours that src/lib/design/luxury.ts does not list: ${[...written.keys()].join(", ")}. Add them to LUXURY_TOKENS.`,
    );
  }

  remembered = colors;
  return colors;
}
