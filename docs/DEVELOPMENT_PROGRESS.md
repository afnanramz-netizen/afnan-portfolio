# Development progress: AFNAN portfolio

Last updated: 2026-12-16. Real numbers only: everything below was measured or tested, and what was **not** tested is listed under each phase.

## Phases

| Phase | What | State |
| --- | --- | --- |
| 0 | Project foundation (Next.js 16, TypeScript, Tailwind v4, folders, content files) | Done, approved |
| 1 | The full one-page site: navigation, hero, project strip, About, Skills, Projects, Contact, footer | Done, live |
| 2 | 3D avatar | **Stopped by you.** The avatar is a flat 2D portrait (`public/images/avatar/afnan-portrait.webp`) with a gentle float and mouse-follow tilt. The rejected 3D head is not on the site. |
| 3 | Cinematic 3D background (three.js), silver accents, click glow | Done, live |
| 4 | Projects showcase and four case-study pages (AeroTrack, AUTOVÉRA, SONORA, ORBIT) | Done, live, **approved 2026-12-15** |
| 5 | Advanced interactions: copper cursor, magnetic buttons, mobile menu, scroll reveals, page transitions | Done, live (pushed 2026-12-15). **Not yet approved by you.** |
| 6 | Professional optimization (this file, below) | **COMPLETED and APPROVED by you on 2026-12-15.** Not yet committed, pushed or deployed (waiting for your OK to push). |
| Stages 6.3 to 6.7 | Jet-engine landing, titanium design system, LUMI case study, projects showcase | Live since 2026-12-16 (commit `7278ac3`). Their reports are kept outside this repository, in the `stage-6-audit` folder. |
| Stage 6.8 | Detailed case studies for all five projects (section below) | **Built and tested locally on 2026-12-16. Not committed, not pushed, not deployed.** Waiting for approval of the build. |

## Stage 6.8: Detailed case studies: built and tested locally (2026-12-16)

Not live. At the time of writing the changes are uncommitted in the working tree and `main` is still `7278ac3`.

### What changed
- All five case-study pages (`/projects/aerotrack`, `autovera`, `sonora`, `orbit`, `lumi`) gained: a "research and planning" section that says what was written down and where there is no research document; the project’s own colours and type; what each tool does; challenges and what was done, each with its source; a jump list under the top block; "My role" and "Built with" in the top block.
- One diagram per project that belongs only to it: AeroTrack’s request path, AUTOVÉRA’s car-finder weights, SONORA’s phase timeline, ORBIT’s scene bar drawn to scale, LUMI’s journey.
- Thirteen new real pictures: seven of AeroTrack (captured signed out from its public live site) and six of AUTOVÉRA (from its own screenshot folder). The Ferrari and Mercedes 3D models in AUTOVÉRA’s compare picture are credited beside it, in the page’s credit list and in the footer.
- Search title and description per case study (descriptions 140 to 158 characters, were 190 to 282).
- Links and buttons on these pages made 44 px tall; the next-project picture is no longer cropped at tablet width; gallery and film pictures are served at their full width.
- The LUMI film is unchanged: the silent copy.

### Where the content lives
- Words and pictures: `src/data/case-studies.ts`. Shapes: `src/types/case-study.ts`.
- New building blocks: `src/components/case-study/StorySections.tsx`.
- A picture listed in `src/data/projects.ts` also joins the home page’s moving strip. Pictures meant only for a case study go in that study’s `extraShots`, and credits for them in the project’s `caseStudyCredits`.

### Measured (Chrome on a Mac, production build, five pages at 1920, 1440, 1280, 768, 390 and 375 px)
- 30 page loads: 0 with sideways scrolling, text under 12 px, a missing picture description, a cropped picture, a console error or video loaded before play. On the live build 25 of the 30 had at least one such fault.
- Tap targets under 44 px at widths below 1920: 0 (were 145). At 1920 the side-index dots remain 30 px, 10 or 11 per page.
- Colour contrast in the changed sections: 2,056 pieces of text, lowest 5.56:1.
- Reduce motion: no hidden text. Keyboard: no tab stop without a focus ring.
- The home page has the same pictures, cards and words as the live site; only the footer gains two credit lines.
- Earlier tests re-run and passing: Stage 6.7 gallery 40/40 and top block 13/13, Stage 6.7A LUMI 40/40 and picture strip 24/24.
- Type check, lint and production build pass.

### Not tested
- A real phone or tablet, Safari, Firefox, a screen reader. Lighthouse was not re-run. Nothing was checked on the live site because nothing was published.

### Known limits
- On the three software pages the first screenshot arrives about five screens down on a laptop.
- The pages are 15 to 18 screens long on a laptop and 22 to 26 on a phone.
- SONORA has one picture; its signed-in screens are not pictured.
- AeroTrack’s account features were not opened; its "installable" feature was not tried on a real phone.

## Phase 6: Professional Optimization: COMPLETED (approved 2026-12-15)

"Completed" here means: implemented, tested as described below, and the production build, lint and type checks all pass. You approved it on 2026-12-15. It does **not** mean it is live: at the time of writing nothing was committed, pushed or deployed, and no DNS or domain settings were touched.

### What changed

**Performance**
- The 3D background now refuses to start on a device whose graphics are drawn by the processor (software rendering), which used to freeze the page for several seconds. Those devices get the plain gradient background instead.
- The 3D scene starts only after the page has loaded, painted and gone quiet (about 0.8 s after load, then at an idle moment), and its shaders compile without blocking the page where the browser supports it.
- The portrait's entrance is plain CSS, so it appears on first paint instead of waiting for JavaScript. This is what the page's largest-paint time depends on.
- Removed `loading.tsx` from the case-study route: its skeleton caused a visible layout jump (CLS 0.163, now 0).
- The home page no longer ships the text of all four case studies in its JavaScript (the project cards get their colours as props).
- Images: AVIF first, WebP as fallback; optimised copies cached 30 days; `/images/*` cached for a week with a month of stale-while-revalidate.

**SEO and sharing**
- One title and description for the home page and for each case study; canonical links; Open Graph and Twitter/X "large card" tags.
- A designed 1200x630 share picture for the home page and one per project (generated from the project's name and colours, never a fake screenshot).
- Structured data (schema.org) on every page: `WebSite` + `Person` on the home page; `CreativeWork` + `BreadcrumbList` on each case study. Only facts already on the site: name, job title, GitHub link, skills. No email, no qualifications.
- New site icon (an "A" monogram) replaces the default Next.js icon that was showing in browser tabs; apple-touch icon; web manifest.
- `robots.txt` and `sitemap.xml` already existed; `robots.txt` now blocks everything unless the build is the real production one. Preview deployments, branch deployments and local copies carry `noindex` (meta tag, `X-Robots-Tag` header and robots.txt).
- Friendly addresses `/about`, `/skills`, `/contact`, `/projects` redirect to the matching section of the home page.
- Custom 404 page, error page and last-resort error page, in the site's look.

**Accessibility (WCAG 2.2 AA)**
- Muted text colour raised from 3.8-4.3:1 to 4.9-5.6:1 contrast.
- Smallest text raised to 11px; all links and buttons are at least 24px tall (WCAG 2.5.8).
- The ORBIT play button's spoken name now contains its visible words.
- The custom cursor is also switched off in Windows high-contrast ("forced colours") mode, besides touch, reduced motion and the footer switch.
- The main heading says who the page is for screen readers and search engines ("Hi, I'm AFNAN: Afnan Ramz, creative developer & software engineer").

**Security**
- Headers on every page: Content-Security-Policy (production only), `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`; `X-Powered-By` removed.
- The security policy allows only this site, plus the ORBIT film from your GitHub Pages. Checked in Chrome, Firefox and WebKit: no violations, and the ORBIT film still plays.
- `npm audit`: 0 vulnerabilities. No `eval`, `innerHTML` or third-party scripts. The one `dangerouslySetInnerHTML` is the structured-data block, which is built from the site's own data and escaped. Every `target="_blank"` link has `rel="noopener noreferrer"`. `.env.local` is git-ignored and was never committed; only `.env.example` (no secrets) is tracked.

### Measured results (Lighthouse 13.8.0 on a local production build)

"Mobile" = Lighthouse's simulated mid-range phone (slow 4G, 4x slower CPU). "Real graphics chip" = Chrome allowed to use the computer's GPU, like a real phone or laptop. Headless Chrome otherwise draws 3D in software, which is far slower than any real device and exaggerates the cost of the 3D background.

| Page | Before (Phase 5) | After (Phase 6) |
| --- | --- | --- |
| Home, mobile, real graphics chip | Performance 89, LCP 2.9 s, blocking time 290 ms | **Performance 97**, LCP 2.1 s, blocking time 160 ms |
| Home, mobile, software graphics | Performance 45, LCP 5.7 s, blocking time 6,090 ms | **Performance 90**, LCP 3.6 s, blocking time 80 ms |
| Home, desktop | Performance 67 (software graphics) | **Performance 98**, LCP 1.1 s, blocking time 0 ms |
| AeroTrack case study, mobile | Performance 91, layout shift (CLS) 0.163 | **Performance 100**, LCP 1.2 s, CLS 0 |
| AUTOVÉRA / SONORA / ORBIT, mobile | not measured before | **Performance 100**, LCP 1.3 / 0.9 / 1.4 s, CLS 0 |

Other Lighthouse scores after: Best Practices 100 on every page; SEO 100 on every page (when the build is indexable, see below); Accessibility 100 on all four case studies and 96 on the home page.

Real-browser check (Chrome, CPU 4x slower, slow 4G, real graphics chip, 4 runs each): home LCP 1.8-1.9 s, AeroTrack 0.95 s, ORBIT 1.0 s; layout shift 0 on all. Tap response (what INP measures) on the home page: 72-104 ms at normal CPU speed, up to 136 ms at 2x slower, up to about 280 ms at 4x slower (a low-end phone).

Targets from the brief: LCP 2.5 s or less (met in the real-browser check and in Lighthouse on most runs, see below), CLS 0.1 or less (met, 0), INP 200 ms or less (met at normal and mid-range speed; **not met on the simulated low-end phone**).

### Tested in browsers
- Chrome 159, Firefox 162 and WebKit 27 (the engine behind Safari), each on 11 screen sizes from 320 to 2560 px wide, on the home page, two case studies and the 404 page (44 page loads each). No sideways overflow, no failed requests, no security-policy violations, the font loaded everywhere, one top-level heading per page. WebKit had zero console messages; Chrome none after fixes; Firefox only logs harmless "mipmap" notices from the 3D library.
- Hero, menu (open) and project cards looked at by eye at 320, 390, 768, 1024, 1440 and 2560 px.
- Accessibility checker (axe-core, the engine Lighthouse uses) run in Chrome after scrolling through every page: 0 findings on all four case studies and the 404 page.

### Known issues and things not verified
- **Lighthouse says 96 for Accessibility on the home page.** All its findings are text that is still faded out because its scroll animation has not played yet (it sits at 0-15% visible until you scroll to it). After the text has appeared, the same checker finds nothing on a phone. On desktop the only hits are the hero lines in the middle of fading away as you scroll past them. Two separate checks (real opacity over time, and axe after scrolling) back this up, but no automated tool can fully prove it.
- **Lighthouse's phone LCP varies between runs** (2.1 s in most runs, 3.2-3.6 s in some) because it is a computer simulation. The real-browser measurement above is steadier.
- **The SEO score is 69 on any copy that is not the real production build, by design** ("page is blocked from indexing"). Local copies, previews and branch deployments are intentionally `noindex`. I ran Lighthouse's SEO check on a test build with indexing switched on to prove the real build scores 100.
- **Not tested at all:** real Safari (only its engine, WebKit, in a test browser), Microsoft Edge (not installed here; it is built on the same engine as Chrome), any real phone or tablet, screen readers (VoiceOver, NVDA), touch gestures on real hardware, how WhatsApp/LinkedIn/X actually render the share pictures, Google's rich-results test, the real `afnanramz.com` domain (nothing is connected yet).
- On a low-end phone the home page can feel slightly slower to react (see the 280 ms figure above). I did not change the design to improve it.
- AeroTrack lives on a free Render plan that sleeps when idle: the first visit after a quiet spell can take up to a minute.
- **After you approve and I push, I must check the live site:** `robots.txt` must say `Allow: /` and the page must have no `noindex`. The site decides this from Vercel's `VERCEL_ENV`; if Vercel did not provide it, the site would stay hidden from search engines (safe, but not what you want) and `ALLOW_INDEXING=true` is the fix.

### Not built, because it does not exist yet (nothing was faked)
- **Contact form:** the site has none. Contact is your email (link and copy button) and GitHub.
- **Resume download:** there is no resume file (`public/resume/` is empty) and no button.
- **Other social profiles:** only email and GitHub are shown, because only those were approved.
- **A `/about` page and a `/contact` page:** the site is one page with sections, so those addresses jump to the sections. A separate page would be a design change.

See `docs/DEPLOYMENT.md` for the manual steps to move the site to `afnanramz.com`.

### Page-by-page change list
New: `docs/`, `src/app/{icon,apple-icon,manifest,not-found,error,global-error,opengraph-image,twitter-image}.tsx|ts`, `src/app/projects/[slug]/{opengraph-image,twitter-image}.tsx`, `src/components/seo/JsonLd.tsx`, `src/lib/{seo,og-cards}.ts(x)`.
Removed: `src/app/favicon.ico` (the default Next.js icon), `src/app/projects/[slug]/loading.tsx`.
Changed: `next.config.ts`, `.env.example`, `src/app/{layout,page,robots,globals.css}`, `src/app/projects/[slug]/page.tsx`, `src/lib/{constants,scene/runtime}.ts`, `src/data/profile.ts`, and small accessibility edits in 13 components (see `git diff`).
