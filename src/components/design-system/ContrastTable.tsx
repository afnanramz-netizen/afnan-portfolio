import { contrastRatio } from "@/lib/design/luxury";
import { readLuxuryColors } from "@/lib/design/luxury-values";

/** The colour values, read from the stylesheet (globals.css, section 9.1) when the site is built. */
const LUXURY = readLuxuryColors();

const TEXTS = [
  ["Bone", LUXURY.bone],
  ["Mist", LUXURY.mist],
  ["Smoke", LUXURY.smoke],
  ["Copper", LUXURY.copper],
  ["Garnet Light", LUXURY.garnetLight],
  ["Ash Rose", LUXURY.ashRose],
  ["Garnet", LUXURY.garnet],
] as const;

const GROUNDS = [
  ["Obsidian", LUXURY.obsidian],
  ["Surface 1", LUXURY.surface1],
  ["Surface 2", LUXURY.surface2],
  ["Surface 3", LUXURY.surface3],
  ["Garnet", LUXURY.garnet],
] as const;

/** What a ratio allows, in the words of WCAG 2: 4.5 for any text, 3 for large text and interface marks. */
function verdict(ratio: number): string {
  if (ratio >= 4.5) return "Any text";
  if (ratio >= 3) return "Large text, marks";
  return "Not for text";
}

/**
 * Every text colour on every ground, with its contrast ratio. The numbers are
 * calculated from the stylesheet's own values each time the site is built; none
 * is typed by hand.
 * Each cell is painted in the two colours it describes.
 */
export function ContrastTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[44rem] text-left">
        <caption className="lx-small mb-4 text-left">
          Contrast ratio of each text colour (rows) on each ground (columns). Normal text needs 4.5 or more; large text
          and interface marks need 3 or more.
        </caption>
        <thead>
          <tr>
            <th scope="col" className="lx-label pb-3 pr-4 font-semibold">
              Text colour
            </th>
            {GROUNDS.map(([name]) => (
              <th key={name} scope="col" className="lx-label pb-3 pl-3 font-semibold">
                On {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TEXTS.map(([textName, textHex]) => (
            <tr key={textName}>
              <th scope="row" className="border-t border-lx-line py-3 pr-4 align-middle font-normal">
                <span className="lx-subheading block">{textName}</span>
                <span className="lx-label">{textHex.toUpperCase()}</span>
              </th>
              {GROUNDS.map(([groundName, groundHex]) => {
                const ratio = contrastRatio(textHex, groundHex);
                const same = textHex === groundHex;
                return (
                  <td key={groundName} className="border-t border-lx-line p-0 align-middle">
                    <div
                      className="flex h-full min-h-[4.75rem] flex-col justify-center border-l border-lx-line px-3 py-2"
                      style={{ backgroundColor: groundHex }}
                    >
                      <span
                        aria-hidden="true"
                        className="text-[1.125rem] font-semibold leading-none"
                        style={{ color: textHex }}
                      >
                        {same ? "" : "Aa"}
                      </span>
                      <span className="mt-1.5 text-[13px] font-semibold tabular-nums text-lx-bone">
                        {ratio.toFixed(2)}
                      </span>
                      <span className="text-[11.5px] text-lx-bone">{same ? "Same colour" : verdict(ratio)}</span>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
