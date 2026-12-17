type SwatchProps = {
  name: string;
  /** The value as written in the stylesheet (read by readLuxuryColors), printed under the colour. */
  hex: string;
  /** The CSS variable that paints the block, e.g. "--lx-garnet". */
  token: string;
  /** What the colour is for, in one line. */
  role: string;
  /** How a tint is mixed, e.g. "white + 9% Ash Rose". */
  recipe?: string;
};

/**
 * One colour of the luxury palette. The block is painted by the CSS variable,
 * and the code printed under it is read from the same line of the stylesheet,
 * so the two can never disagree.
 */
export function ColorSwatch({ name, hex, token, role, recipe }: SwatchProps) {
  return (
    <figure>
      <div
        data-lx-swatch={hex}
        className="h-24 rounded-[var(--lx-radius-panel)] border border-lx-line"
        style={{ backgroundColor: `var(${token})` }}
      />
      <figcaption className="mt-3">
        <p className="lx-subheading">{name}</p>
        <p className="lx-label mt-1">
          {hex.toUpperCase()}
          {recipe ? <span className="normal-case tracking-[0]"> · {recipe}</span> : null}
        </p>
        <p className="lx-small mt-2">{role}</p>
        <p className="mt-1 font-mono text-[11.5px] text-lx-smoke">{token}</p>
      </figcaption>
    </figure>
  );
}
