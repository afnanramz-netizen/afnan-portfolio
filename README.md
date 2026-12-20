# AFNAN: personal portfolio

A premium, dark, cinematic 3D-style personal portfolio for Afnan Ramz, showcasing AeroTrack, AUTOVÉRA, ORBIT and SONORA.

> **Status: Phase 6 (professional optimization) built and approved; waiting for your OK to push.** Phases 1-5 are live. See `docs/DEVELOPMENT_PROGRESS.md` for what was measured and what was not, and `docs/DEPLOYMENT.md` for the manual steps to move to your own domain.

Built with Next.js 16 (App Router), React 19, TypeScript (strict) and Tailwind CSS v4. Two extra libraries: `motion` (animations) and `lenis` (smooth scrolling).

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs the project's packages (once, or after pulling changes) |
| `npm run dev` | Starts the development site at http://localhost:3000 |
| `npm run typecheck` | Checks the TypeScript types without building |
| `npm run lint` | Checks code style and common mistakes |
| `npm run build` | Makes the production build (also checks types) |
| `npm start` | Runs the production build (run `npm run build` first) |

Copy `.env.example` to `.env.local` only if you need to change a setting. The site works without it.

## Folder map

```
public/                      Files served as-is. Paths start at /, without "public".
  images/avatar/             afnan-portrait.webp  <- your transparent avatar (head and shoulders)
  images/projects/<slug>/    Screenshots (AeroTrack 4, AUTOVÉRA 9, ORBIT 14 + 3 design boards + film poster; SONORA none yet)
  images/marquee/            Extra pictures for the scrolling marquee (optional)
  images/textures/ icons/    General visual assets
  models/avatar/             Future interactive 3D avatar (.glb)
  fonts/                     Custom font files, if you add any
  resume/                    resume.pdf
src/
  app/                       The home page (page.tsx), layout.tsx, globals.css (colours, fonts, effects)
    projects/[slug]/         The four case-study pages: /projects/aerotrack, /autovera, /sonora, /orbit
    sitemap.ts robots.ts     What search engines are told about the site (robots.ts blocks everything outside production)
    opengraph-image.tsx      The share pictures for link previews (home and each case study), plus icon.tsx, apple-icon.tsx, manifest.ts
    not-found.tsx error.tsx  The 404 page and the error pages
  components/                The building blocks, by purpose
    layout/                  Navbar, Footer
    sections/                Hero, ProjectMarquee, About, Skills, Projects, Contact
    avatar/                  Avatar3D (image today; the one place a 3D model plugs in later)
    projects/                ProjectShowcase + ShowcaseCard (the tilt cards on the home page), ProjectPlaceholder
    case-study/              The case-study pages: hero, sections, gallery, film player, next project, atmospheres
    animations/              SmoothScroll, FadeIn, MagneticButton, AnimatedText (scroll text reveal)
    decor/                   DecorObjects (sphere, chrome ring, glass shape, cursor in About)
    ui/                      Button, ScrollLink, SectionHeading
  data/                      YOUR CONTENT: edit these files, not the components
    profile.ts               Name, title, introduction, story, avatar text
    projects.ts              The four projects (card text, links, screenshots) and the marquee pictures
    case-studies.ts          The long story of each project, for its case-study page
    skills.ts                Skill categories
    social-links.ts          Contact email and social profile links (empty for now)
  hooks/                     useMousePosition, useReducedMotion, useMediaQuery
  lib/                       constants.ts (all asset paths), animations.ts, smooth-scroll.ts, utils.ts
  types/                     index.ts and case-study.ts: the shape of the data in src/data/
```

## Updating your information

| To change | Edit |
| --- | --- |
| Name, title, introduction, story | `src/data/profile.ts` |
| Project card text, technologies, links, screenshots | `src/data/projects.ts` |
| Case-study pages (overview, role, approach, features, outcomes, ORBIT's film) | `src/data/case-studies.ts` |
| Skills | `src/data/skills.ts` |
| Email and social links | `src/data/social-links.ts` |
| Avatar, resume or model **file paths** | `src/lib/constants.ts` |
| Colours, fonts, shared effects | `src/app/globals.css` |
| Animation timing | `src/lib/animations.ts` |

Placeholders that still need your input are marked `EDIT ME`. Search the project for that text to find them all.

## The avatar

The one official avatar path is `public/images/avatar/afnan-portrait.webp` (a transparent WebP, 904 x 1208, head and shoulders). The earlier full-body avatar and the original black-background portrait are kept outside the website in `source-assets/avatar/`. If you ever replace the picture, give the new file a new name: the image optimiser remembers pictures by their address and would keep showing the old one for a while. It is written once, in `src/lib/constants.ts` (`ASSETS.avatar`). Do not keep a second copy elsewhere.

It is a flat picture, not a real 3D model. The hero makes it feel alive with a gentle float, mouse-follow tilt and an entrance animation. `AvatarImageView` inside `src/components/avatar/Avatar3D.tsx` is the only part to replace when a real `.glb` model is ready (reserved path: `public/models/avatar/afnan-avatar.glb`).

## Adding project screenshots

1. Put the pictures in `public/images/projects/<slug>/` (16:10 works best).
2. Add them to that project's `images` in `src/data/projects.ts`, with alt text.
3. The marquee and the project card pick them up automatically. A project with no pictures shows a clearly labelled "Preview coming soon" placeholder, never a fake screenshot.

AUTOVÉRA's pictures show a 3D model licensed CC BY 4.0, so its credit line must stay visible next to them (it is shown on the project card and in the case study's "Image & Asset Credits" section, from `credits` in `src/data/projects.ts`).

## Case studies

Each project has a page at `/projects/<slug>`, opened from its card. The words come from `src/data/case-studies.ts` and were written from each project's own README and documents.

- **Nothing is invented.** A feature is marked **Checked live** (seen working), **Built** (written and tested on a developer machine, not yet used by a second real person) or **Planned** (not built). Keep it that way when you edit.
- **ORBIT is a film, not an app.** It has its own page layout and a video player. The film is played from its GitHub Pages copy (`links.live` and `video.src`); nothing downloads until you press play.
- **SONORA has no screenshots yet.** Its gallery shows a labelled empty state. Add real pictures to `public/images/projects/sonora/` and to its `images` in `src/data/projects.ts` and the gallery appears by itself.
- **Roles.** Each case study's "What I did" text names the languages and tools the project is made with, and lists the owner's part. It is in `src/data/case-studies.ts`.

## Interaction system (Phase 5)

- **Cursor:** `components/animations/CustomCursor.tsx`, only for a mouse, off for touch and "reduce motion", switchable in the footer. Put `data-cursor="label" data-cursor-label="OPEN"` (or `data-cursor="drag"`) on any element to give it a label.
- **Magnetic pull:** `hooks/useMagnet.ts`; `Button` is magnetic by default (`magnetic={false}` turns it off) and `MagneticButton` wraps anything else. One shared pointer tracker (`lib/pointer.ts`) serves the cursor and every magnet.
- **Copper** (`--copper`, `text-copper`, `bg-copper`) is a small extra accent: cursor, card borders, link underlines, section lines. It is not used for headings or the 3D scene.
- **Scroll and reveals:** `components/motion/` (word reveal, picture reveal, depth reveal, section rule, scroll hint, back to top, copy email, cursor switch).
- **Navigation:** `components/layout/Navbar.tsx` hides while scrolling down, shows on scroll up, glides a line between sections, and opens `MobileMenu.tsx` below 768 px.

## Search, sharing and security (Phase 6)

- **Titles, descriptions, share pictures and structured data** are built from `src/data/` and `src/lib/seo.ts`; nothing is typed twice. The home page and every case study have their own.
- **Only the real production site can be indexed.** Preview deployments and local copies send `noindex` (see `SITE.indexable` in `src/lib/constants.ts`). `.env.example` explains `NEXT_PUBLIC_SITE_URL` and `ALLOW_INDEXING`.
- **Security headers and the Content-Security-Policy** live in `next.config.ts`. If you ever add a third-party service (analytics, a form provider, a font host), its address must be added there or the browser will block it.
- **Quality checks:** `npm run lint`, `npm run typecheck`, `npm run build`. Lighthouse and the browser tests used for Phase 6 are described in `docs/DEVELOPMENT_PROGRESS.md`.

## Rules this project follows

- **One source of truth.** Project, profile, skill and contact text is written only in `src/data/`. Components receive it as props and never contain their own copy.
- **No fake content.** Missing screenshots show a labelled placeholder. Demo data is labelled as demo. Unfinished things say "coming soon".
- **Private by default.** Personal details appear on the site only if they are written in `src/data/social-links.ts` (currently your email and GitHub, added with your approval). Clear a value there to hide it again.
- **Accessible and responsive.** Every image needs alt text, and animated components respect reduced-motion settings.
