# Luxury design system

Stages 03 and 04 of the luxury 3D redesign. Built on the branch `luxury-3d-redesign`.

This is the set of colours, type and reusable parts of the site. Stage 03 **added it beside** the old look without changing any public page. Stage 04 moved the public site onto it: section 11 explains how, and what was deliberately left alone.

To see it: open `/design-system` (see section 9).

## 1. Where it lives

| File | What it holds |
| --- | --- |
| `src/app/globals.css`, section 9 | Every colour, size and timing as a CSS variable, and the reusable classes |
| `src/lib/design/luxury.ts` | The names of the colours and the contrast calculation. It holds no colour values |
| `src/lib/design/luxury-values.ts` | Reads the colour values out of `globals.css` when the site is built, for code that needs them |
| `src/lib/design/fonts.ts` | The declaration of the display typeface |
| `src/app/layout.tsx` | One added class that makes the display typeface available on every page |
| `src/app/design-system/page.tsx` | The private preview page |
| `src/components/design-system/` | Three small parts used only by the preview page |
| `docs/licences/InstrumentSerif-OFL.txt` | The typeface's licence text |

Every name in the system starts with `lx` (`--lx-garnet`, `.lx-btn`, `bg-lx-bone`). No older name was changed or reused, so the two systems cannot collide.

**One place for the colour values.** Each colour value is written once, in `globals.css` section 9.1, as a line of the form `--lx-name: #rrggbb;`. To change a colour, change that one line. Code that needs a value (today, only the contrast table and the swatch labels on the preview page) calls `readLuxuryColors()` in `luxury-values.ts`, which reads those lines when the site is built. `luxury.ts` keeps only the list of colour names. If a colour is missing from the stylesheet, written twice, misspelt, or present in the stylesheet but not in that list, the build stops with a message naming the colour.

Inside the stylesheet the same rule holds: the see-through lines, the wall-wash and the caption plate are mixed from those variables with `color-mix()` (for example `color-mix(in srgb, var(--lx-ash-rose) 24%, transparent)`), so they follow a colour change by themselves. The only other colour written in section 9 is the plain black of the contact shadow, which is not a palette colour. The tables in this guide repeat the values for reading; nothing reads them, so update them by hand when a colour changes.

## 2. Colour

### The four approved colours

| Name | Value | CSS variable | Share of a view | Used for |
| --- | --- | --- | --- | --- |
| Obsidian Black | `#0C0C0C` | `--lx-obsidian` | about 75% | Page ground, stone, shadow |
| Garnet | `#781E35` | `--lx-garnet` | about 15% | Main buttons, lacquer, one wall light per room |
| Ash Rose | `#806C73` | `--lx-ash-rose` | about 8% | Hairlines, borders, large quiet labels |
| Warm Copper | `#B8734E` | `--lx-copper` | about 2% | Index numbers, the focus ring, the active dot, inlay lines |

### Nine tints

The four colours cannot carry body text on black, so nine tints are mixed from them. No new hue enters.

| Name | Value | Recipe | CSS variable | Used for |
| --- | --- | --- | --- | --- |
| Bone | `#F4F2F2` | white + 9% Ash Rose | `--lx-bone` | Headings, main text |
| Mist | `#D9D3D5` | white + 30% Ash Rose | `--lx-mist` | Body text |
| Smoke | `#BDB3B6` | white + 52% Ash Rose | `--lx-smoke` | Captions, labels |
| Surface 1 | `#131212` | Obsidian + 6% Ash Rose | `--lx-surface-1` | Raised panels |
| Surface 2 | `#1A1818` | Obsidian + 12% Ash Rose | `--lx-surface-2` | Cards, menus |
| Surface 3 | `#231F21` | Obsidian + 20% Ash Rose | `--lx-surface-3` | Hovered cards |
| Garnet Deep | `#4D1725` | Garnet + 40% Obsidian | `--lx-garnet-deep` | A pressed button |
| Garnet Lit | `#8B3E51` | Garnet + 14% white | `--lx-garnet-lit` | A hovered button, a button's top edge |
| Garnet Light | `#A66B7A` | Garnet + 34% white | `--lx-garnet-light` | Small marks that must show on black |

Lines are Ash Rose at four strengths: `--lx-line-faint` (14%), `--lx-line` (24%), `--lx-line-strong` (45%) and `--lx-line-control` (solid).

The first three are decoration: dividers, panel borders, hovered borders. `--lx-line-control` is the outline that shows where a control is, such as the second button, so it has to stand out from its ground by 3 to 1 or more. Solid Ash Rose gives 4.02 on Obsidian, 3.84 on Surface 1, 3.63 on Surface 2 and 3.34 on Surface 3. On Garnet it gives only 2.12, so an outlined control never sits on Garnet.

### Roles

Parts read a colour by what it is for, not by its name. Change a role and every part that uses it follows.

| Role | CSS variable | Is |
| --- | --- | --- |
| Page ground | `--lx-bg` | Obsidian |
| Headings, key text | `--lx-fg-strong` | Bone |
| Body text | `--lx-fg` | Mist |
| Quiet text | `--lx-fg-quiet` | Smoke |
| Accent surface | `--lx-accent`, `--lx-accent-hover`, `--lx-accent-pressed` | Garnet, Garnet Lit, Garnet Deep |
| Text on the accent | `--lx-on-accent` | Bone |
| Small marks | `--lx-mark` | Copper |
| Keyboard focus ring | `--lx-focus`, `--lx-focus-on-accent` | Copper; Bone over Garnet |

### Contrast

Calculated by `contrastRatio()` in `luxury.ts` (the WCAG 2 formula) from the stylesheet's own values each time the site is built, and shown on the preview page. Normal text needs 4.5 or more. Large text and interface marks need 3 or more.

| Text colour | On Obsidian | On Surface 1 | On Surface 2 | On Surface 3 | On Garnet |
| --- | --- | --- | --- | --- | --- |
| Bone | 17.54 | 16.77 | 15.85 | 14.60 | 9.25 |
| Mist | 13.25 | 12.67 | 11.98 | 11.04 | 6.99 |
| Smoke | 9.58 | 9.16 | 8.66 | 7.98 | 5.05 |
| Copper | 5.22 | 4.99 | 4.72 | 4.34 | 2.75 |
| Garnet Light | 4.66 | 4.46 | 4.21 | 3.88 | 2.46 |
| Ash Rose | 4.02 | 3.84 | 3.63 | 3.34 | 2.12 |
| Garnet | 1.90 | 1.81 | 1.71 | 1.58 | 1.00 |

Rules that follow:

- Body text is Bone, Mist or Smoke. All three pass on every ground, Garnet included.
- Copper text only on Obsidian, Surface 1 or Surface 2, and only for small labels such as "01".
- Ash Rose and Garnet Light: large labels, borders and marks only.
- Garnet is a surface and a light. It is never text on black.
- The focus ring is Copper on dark surfaces and Bone over Garnet.

## 3. Type

Two typefaces.

- **Instrument Serif** for display headings and a rare editorial line. It has exactly two styles, regular and italic, and both are loaded. It has no bold: the classes switch off the browser's faked bold, so asking for bold does nothing.
- **Manrope** for everything else: body text, navigation, labels, interface. It is the font the site already uses. Its setup in `layout.tsx` was not changed.

| Class | Typeface | Size | Colour | Used for |
| --- | --- | --- | --- | --- |
| `.lx-hero` | Serif | 64 to 208 px (11.5% of the screen width) | Bone | The hero name |
| `.lx-display` | Serif | 40 to 72 px | Bone | Room and project titles |
| `.lx-title` | Serif | 30 to 48 px | Bone | Chapter titles |
| `.lx-editorial` | Serif italic | 22 to 28 px | Bone | One line set apart. Use rarely |
| `.lx-heading` | Manrope 600 | 28 to 44 px | Bone | Section headings |
| `.lx-subheading` | Manrope 600 | 18 to 22 px | Bone | Smaller headings |
| `.lx-lead` | Manrope 400 | 17 to 20 px | Bone | Opening paragraphs |
| `.lx-body` | Manrope 400 | 15 to 17 px | Mist | Body text, lines up to 62 characters |
| `.lx-small` | Manrope 400 | 13 px | Smoke | Captions |
| `.lx-label` | Manrope 600 capitals | 12 px | Smoke | Eyebrows, navigation, technical labels |
| `.lx-index` | Manrope 600 capitals | 12 px | Copper | "01", "01 / 05" |

Sizes grow smoothly with the screen width between the two figures. The smallest text is 11.5 px (credit lines); nothing goes below it. For an italic word inside a serif heading, wrap it in `<em>`.

### How the serif is loaded

`next/font/google` fetches the font files from Google Fonts **while the site is being built** and stores them in the build. Visitors receive them from this site; their browsers never contact Google. A build therefore needs internet access, as it already did for Manrope.

`preload: false` is set while no public page uses the serif. With it, a browser downloads the files only when some text is actually set in the serif. Switch preloading on (delete that line in `fonts.ts`) when a public heading starts using it, so the heading does not appear in the fallback font first.

If the serif fails to load, the text falls back to Iowan Old Style, Palatino, Georgia, then Times New Roman. Next.js also adds a size-matched fallback so the layout does not jump when the real font arrives.

### Licences

| Typeface | Licence | Copyright line |
| --- | --- | --- |
| Instrument Serif | SIL Open Font License 1.1 | Copyright 2022 The Instrument Serif Project Authors |
| Manrope | SIL Open Font License 1.1 | Copyright 2019 The Manrope Project Authors |

The copyright lines are quoted from inside the font files the built site serves. Each of those files carries its copyright line and the address of the licence within it (checked by reading the files of the Stage 03 build).

The licence allows free use, including commercial use, on a website. It asks that the copyright notice and the licence travel with the font files. The full licence text for Instrument Serif is also kept in `docs/licences/InstrumentSerif-OFL.txt`. The licence does not ask for a visible credit on the site.

## 4. Parts

All of these are plain classes in `globals.css`, section 9. They sit in the stylesheet's "components" layer, so a Tailwind class on the same element still wins when one is needed.

### Controls

| Class | What it is |
| --- | --- |
| `.lx-btn .lx-btn-primary` | Main button: Garnet with a lit top edge, Bone label. Hover is Garnet Lit, pressed is Garnet Deep |
| `.lx-btn .lx-btn-secondary` | Second button: a solid Ash Rose outline (`--lx-line-control`) on the bare ground, 3 to 1 or more on every surface. Hover: Smoke outline and Surface 2 fill. Never on Garnet |
| `.lx-btn-lg` | Added to either for the one main action of a view (56 px tall instead of 48) |
| `.lx-link` | A link standing alone: a Copper line draws in under it |
| `.lx-link-inline` | A link inside a sentence: always underlined, because colour alone must not mark a link |

A button is switched off with `disabled`, or with `aria-disabled="true"` on a link.

```html
<a href="/projects/aerotrack" class="lx-btn lx-btn-primary">View case study</a>
<button type="button" class="lx-btn lx-btn-secondary">Contact</button>
```

### Surfaces

| Class | What it is |
| --- | --- |
| `.lx-panel` | A solid panel: Surface 1, hairline border, 6 px corners |
| `.lx-panel-raised` | Added to a panel: Surface 2 and one soft shadow beneath |
| `.lx-tag` | A technology or topic tag |
| `.lx-status` with `.lx-status-live`, `.lx-status-development` or `.lx-status-concept` | Project status as words and a small mark. The mark changes shape as well as colour: filled dot, open ring, dashed ring |
| `.lx-rule` | A hairline |
| `.lx-inlay` | A short Copper line. One per heading group at most |
| `.lx-wash` | The one soft Garnet wall-wash a section may have |
| `.lx-plate` | A dark fade behind words laid over a picture or a 3D view |

### Case-study parts

For the seven-chapter case studies, which are a separate later step. Nothing on the case-study pages has changed.

| Class | What it is |
| --- | --- |
| `.lx-chapter-head` | The top of a chapter: hairline, index number, label, title |
| `.lx-figure-frame`, `.lx-caption`, `.lx-credit` | A picture in its frame, its caption, and the credit line a licence requires, kept beside the picture |
| `.lx-facts` | A row of short facts. A `<dl>` whose children are `<div><dt>…</dt><dd>…</dd></div>` |
| `.lx-progress` | Reading progress. Set how far with `style="--lx-progress: 40%"` |

## 5. Shape, space and motion

| What | Values |
| --- | --- |
| Corners | 2 px buttons (`--lx-radius-control`), 4 px tags (`--lx-radius-chip`), 6 px panels (`--lx-radius-panel`) |
| Spacing steps | `--lx-space-1` to `--lx-space-9`: 4, 8, 12, 16, 24, 32, 48, 72, 112 px |
| Section padding | `--lx-section-y`: 112 px, 160 px from 768 px wide. The same as today |
| Side padding | `--lx-gutter`: 32, 48, then 64 px. The same as today |
| Widest content | `--lx-content`: 1500 px. The same as today |
| Longest text line | `--lx-measure`: 62 characters |
| Durations | `--lx-dur-quick` 160 ms, `--lx-dur-base` 260 ms, `--lx-dur-slow` 520 ms, `--lx-dur-light` 2,400 ms |
| Easing | `--lx-ease-out` (the default; the same curve the engine's captions use), `--lx-ease-in-out` |

The page rhythm repeats today's values on purpose, so nothing shifts when the colours change in Stage 04.

Visitors who ask their device for less motion are already covered: the site's existing rule in `globals.css`, section 8, shortens every transition, including these.

## 6. Rules

Do:

- Body text in Bone, Mist or Smoke.
- Garnet as a surface or a light.
- Copper for small marks only.
- One soft shadow under a raised panel.

Do not:

- No glow, bloom or neon outline.
- No gradient text and no gradient fill on buttons. The wall-wash and the caption plate are the only two gradients.
- No frosted glass. A panel is solid.
- No bold serif.
- No Garnet text on black.

## 7. Using it

**On a page.** Wrap the page, or a region of it, in `.lx-scope`. That stands it on Obsidian and gives it the new text colours, selection colour and focus ring. Everything outside the wrapper keeps the current look.

```html
<div class="lx-scope">
  <h2 class="lx-display">Crimson Orbital Observatory</h2>
  <p class="lx-body">…</p>
</div>
```

**As Tailwind classes.** Every colour is also a class: `bg-lx-garnet`, `text-lx-bone`, `border-lx-line`, and so on. The serif is `font-lx-display`.

**In code that needs a colour value.** Never type a value a second time. Take it from the stylesheet:

```ts
// While the site is built (a server component): read the values once.
import { readLuxuryColors } from "@/lib/design/luxury-values";
const colors = readLuxuryColors(); // { garnet: "#781e35", ... }
```

```ts
// In the browser (a 3D scene): ask the page for the variable.
const garnet = getComputedStyle(document.documentElement).getPropertyValue("--lx-garnet").trim();
```

The first is what the preview page does. The second is the plan for the 3D stages; nothing uses it yet.

## 8. What must not be touched

- The jet engine's 45 files. The engine has its own colours and type in `src/components/aerospace/engine-story.module.css` and reads nothing from this system.
- `src/lib/design/palette.ts`. The engine reads `PALETTE.obsidian` from it.
- The Manrope setup in `src/app/layout.tsx`. The engine's text is Manrope.
- The engine's own font file and declaration in `src/lib/aerospace/`. The display serif here is a separate copy with a different variable name (`--font-lx-serif`, not `--font-instrument-serif`).

## 9. The preview page

Address: `/design-system`.

It is hidden in three ways: nothing on the site links to it, it is not in the sitemap, and it tells search engines not to list it. On the published site (Vercel's production deployment) the address returns the ordinary "not found" page. It answers on a developer's computer and on Vercel's preview copies.

Decided on 2026-12-16: the page stays out of the public navigation, out of the sitemap and off the published site. Do not remove the line that checks `VERCEL_ENV` at the top of the page's function just to make the page reachable.

To open it on this computer:

```bash
npm run build
```

```bash
npm run start -- -p 3460
```

Then visit `http://localhost:3460/design-system`.

Project text and pictures on the page are read from `src/data/projects.ts`. Nothing about a project is written on the page itself.

## 10. Not part of Stage 03

- No public page was recoloured in Stage 03. Stage 04 did that (section 11).
- The case studies were not restructured. That is a separate step after Stage 04.
- No success, warning or error colours were defined. The site has no form that needs them; they would add hues outside the palette, so they wait until something needs them.

## 11. Stage 04: how the public site uses the system

### One switch: the role names

Every component on the site reads colours through **role names** (`--background`, `--foreground`, `--secondary`, `--line`, `--copper`, and so on), never through a palette name. Stage 04 pointed each role at a luxury token, in one list: `globals.css`, section 1b. That one change recoloured every page, including the parts whose files are protected (the footer and the case-study views), without editing them.

| Role | Now | Was (titanium) |
| --- | --- | --- |
| `--background` | Obsidian | `#090D11` |
| `--surface`, `--elevated` | Surface 1, Surface 2 | graphite |
| `--foreground` | Bone | cloud white |
| `--secondary` | Mist | titanium |
| `--muted` | Smoke | grey-blue |
| `--accent` | Copper (small marks only) | light blue |
| `--accent-deep` | Garnet | aviation blue |
| `--focus` | Copper | ice |
| `--line`, `--line-strong` | Ash Rose at 24% and 45% | titanium at 16% and 30% |
| main button fill (`bg-brand`) | flat Garnet | metal gradient |
| small panel (`glass`) | solid Surface 2 | frosted glass |
| corners (`rounded-panel`, `-card`, `-surface`) | 4, 6 and 6 px | 20, 28 and 36 px |

Shared parts were moved to the luxury classes: `Button` uses `.lx-btn`, `Tag` uses `.lx-tag`, `SectionHeading` uses the serif (`.lx-section-title`, a new size token `--lx-size-section`), project cards use `.lx-index`, `.lx-status` and `.lx-display`.

### The engine landing keeps the old look

The jet engine and its 45 files are untouched. Three things are drawn over it by the site itself: the header, the custom cursor and the section indicators (plus the back-to-top button and a small "Scroll" cue). While the engine is on screen these must look exactly as they always did, so:

- `globals.css` section 1a keeps the titanium values.
- Section 1c gives every role its titanium value back, for the engine block and, while that block is on screen, for those parts.
- `src/components/scene/EngineWatch.tsx` marks the page with `data-engine="past"` once the engine block has scrolled fully out of view (and when the visitor leaves the home page). From then on the same parts use the luxury values.

Rule for later stages: a part that is drawn over the engine must take its colours from role names only. If it needs a new value, add the value to 1b **and** its titanium twin to 1c.

### What the home page no longer shows

Both are switched off, not deleted, and can be switched back on:

- **The old 3D background** (`CinematicBackdrop`, `src/lib/scene/`): a fixed scene of particles, glass shapes, rings and light beams in blue. `src/app/page.tsx` no longer renders it. Each section now has one soft Garnet wall-wash instead (`SectionBackdrop`).
- **The four floating ornaments in About** (`src/components/decor/DecorObjects.tsx`): a glossy sphere, a chrome ring, a glass gem and a cursor.

The About portrait now uses the neutral-lit picture the Hero already used (`afnan-portrait-hero.webp`); the other file has violet and blue rim light painted into it.

### Case-study pages

They were not redesigned. The header, footer, buttons, text colours, borders and corner shapes changed with the rest of the site, because those come from the shared roles. Each project's own colour world (its page ground, accent and background drawing) is set in protected files and is unchanged. Moving the case studies fully onto the luxury ground is the separate step that follows Stage 04.

### Other pictures

The home page's link-preview picture (`src/lib/og-cards.tsx`) uses the luxury palette, read from the stylesheet. Case-study link previews keep their project colours. The browser-tab icon and the browser's toolbar colour still use `PALETTE.obsidian`, because the first thing a visitor sees is the engine.

### Stage 04 review: the portrait screen and the hall

**The name is never covered.** On the portrait screen the picture starts under the name (`--hero-overlap` is `0` from tablet width up and `0.02` on phones, in `globals.css` section 4). The picture keeps the height it had before. On wide screens its shoulders therefore run past the bottom of the screen, where a mask fades them out; the fade never starts above 70% of the picture's height, so the face stays solid.

**The home page's background is the hall** (chosen on 2026-12-16 from three options). It is a dark hall drawn live in 3D behind the page: two rows of square columns, deep stone doorways, ceiling beams, a polished floor, and Garnet light washing the walls bay by bay. Scrolling walks the camera down it; the pointer shifts the view a little. Nothing glows or floats. The light is painted onto the walls as soft gradients, not calculated by lamps, so it is cheap to draw.

| File | What it holds |
|---|---|
| `src/lib/backdrops/hall.ts` | The hall itself, in plain three.js |
| `src/components/backdrops/HallBackdrop.tsx` | The fixed layer it sits in, and the rules for when it may be seen and when it may move |
| `src/components/backdrops/backdrops.module.css` | The layer's styles |
| `src/app/globals.css`, section 6h | What the page changes while the hall is showing |

**The hall and the jet engine never animate at the same time.** This is the rule that protects the engine:

1. While any part of the engine landing is on screen, the hall is invisible and at rest. The first time a visitor arrives, it has not even been built yet. The page then has its plain ground and painted washes, exactly as it would without the hall.
2. When the engine has left the screen, the hall is built (the first time), draws **one** still picture and fades in over 1.4 seconds.
3. The engine's own code keeps drawing until it is 120 px beyond the screen. The hall starts to move only when the engine is 160 px beyond the screen, so the engine has stopped by then.
4. Scrolling back up, the same happens in reverse: the hall stops moving 160 px before the engine reaches the screen, and fades out in a third of a second when the engine's edge appears.

While the hall is showing, `<html>` carries `data-hall="on"`. Section 6h of `globals.css` uses it for two things: the painted washes (`.hero-wash`, `.section-wash`) fade out, because the hall brings its own light, and the solid plane behind Skills (`.section-surface`) lets 16% of the hall through. Without the flag the page looks as it does without the hall.

**When the hall does not show at all**, the page simply keeps its plain ground and washes:

- the browser cannot draw 3D;
- the device draws the hall at fewer than 25 pictures a second for 2.5 seconds, even after the hall has lowered its own sharpness once (a guard inside `hall.ts`);
- scripts are switched off.

With "reduce motion" on, the hall shows as one still picture and the camera does not move.

**Rules for later stages.** The hall is only on the home page. It shares no code with the engine (`src/lib/aerospace`) or with the old background (`src/lib/scene`). Anything added to the hall must keep to "no two surfaces in the same place": where a column once ran up through a beam, the picture flickered between the two.

**The comparison page.** `/background-preview` still shows the three options side by side (`?bg=a`, `?bg=b`, `?bg=c`): A is the plain ground, B is the hall, C is a version painted with flat CSS layers (`DepthBackdrop.tsx`). It is hidden the same way as `/design-system`: nothing links to it, it is not in the sitemap, and on the published site the address answers "not found". Once it is no longer needed, the page, `BackgroundLab.tsx`, `DepthBackdrop.tsx` and the option C part of `backdrops.module.css` can be deleted without touching the hall.
