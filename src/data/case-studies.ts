/**
 * THE CASE STUDIES. The long story behind each project, shown on /projects/<slug>.
 *
 * Every sentence here comes from the project's own files: its README, its
 * documentation or its code. Nothing is invented: no numbers of users, no
 * revenue, no testimonials. Where something is not built, it is marked
 * "planned"; where it was built but never seen working with real people, it is
 * marked "built"; "checked" means it was seen working live.
 *
 * The short card text lives in src/data/projects.ts.
 *
 * ABOUT "ROLE": the summary names the languages and tools each project is made with, taken from the project's own
 * code and package list; the points under it say what Afnan did.
 */

import { lumiFilm, lumiScreens, lumiStoryboard } from "@/data/lumi";
import { projectImage } from "@/lib/utils";
import type { ImageAsset, ProjectCredit } from "@/types";
import type { CaseStudy, ConceptCaseStudy, FilmCaseStudy, SoftwareCaseStudy } from "@/types/case-study";

function shot(slug: string, file: string, alt: string): ImageAsset {
  return { src: projectImage(slug, file), alt, width: 1600, height: 1000 };
}

function phone(slug: string, file: string, alt: string): ImageAsset {
  return { src: projectImage(slug, file), alt, width: 780, height: 1688 };
}

const ccBy4 = { license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/", modified: true };
const LAMBORGHINI: ProjectCredit = { ...ccBy4, work: "Lamborghini huracan", author: "jkazulyblanco", sourceUrl: "https://sketchfab.com/3d-models/lamborghini-huracan-dc5d8c922ada44cc87d4bd4f7d147929" };
const FERRARI: ProjectCredit = { ...ccBy4, work: "Ferrari 488GTB 2015", author: "Jayakrishnan Marath", sourceUrl: "https://sketchfab.com/3d-models/ferrari-488gtb-2015-f523b51c1c4a4a8d8b04773aa54efde9" };
const MERCEDES: ProjectCredit = { ...ccBy4, work: "AMG Merc GT", author: "KrystofKlestil", sourceUrl: "https://sketchfab.com/3d-models/amg-merc-gt-a100d545462848549dfb707764e697a4" };

function orbitShot(file: string, alt: string): ImageAsset {
  return { src: projectImage("orbit", file), alt, width: 1600, height: 1000 };
}

function orbitBoard(file: string, alt: string): ImageAsset {
  return { src: projectImage("orbit", file), alt, width: 2400, height: 1350 };
}

/* ------------------------------------------------------------------ */
/* 01  AEROTRACK                                                       */
/* ------------------------------------------------------------------ */

const aerotrack: SoftwareCaseStudy = {
  kind: "software",
  slug: "aerotrack",
  seoTitle: "AeroTrack: Next.js Flight Tracker (OpenSky)",
  appCategory: "TravelApplication",
  metaDescription:
    "Case study by Afnan Ramz: AeroTrack, a live flight-tracking web app on OpenSky data, built with Next.js, TypeScript, Mapbox GL JS and Supabase, with a 3D globe.",
  techRoles: [
    { name: "Next.js 16", role: "The pages, and the API routes that stand between the browser and OpenSky." },
    { name: "React 19 and TypeScript", role: "The interface: map, panels, charts and tables, with typed data from the API routes." },
    { name: "Tailwind CSS v4", role: "The ARCTIC GLASS colours and spacing, kept as design tokens." },
    { name: "Mapbox GL JS v3", role: "Draws the live map, as a globe or a flat map." },
    { name: "OpenSky Network API", role: "The source of live aircraft, flown tracks and airport arrivals and departures, reached with an OAuth2 client." },
    { name: "Supabase", role: "Accounts, saved flights with notes, and preferences, each protected by row-level security." },
    { name: "Render", role: "Hosts the public live copy, on a free plan." },
  ],
  planning: {
    summary:
      "AeroTrack was shaped by its data source. The decisions that mattered are written in the project’s README; there is no separate brief or research document.",
    items: [
      {
        title: "Sign in to OpenSky the way OpenSky now requires",
        text: "OpenSky no longer accepts a username and password. The server exchanges a client id and secret for a token that lasts 30 minutes, caches it, renews it before it runs out and retries once on a 401.",
        record: "README, OpenSky setup",
      },
      {
        title: "Four data states, each one shown",
        text: "Every piece of traffic on screen is in exactly one state: live, stale, no data or simulated. Each has its own label or banner in the top bar.",
        record: "README, data honesty",
      },
      {
        title: "Airports from public-domain data",
        text: "Airport search works from a seed list of 97 major airports, with the full OurAirports data set available through a build step.",
        record: "README, airports and credits",
      },
      {
        title: "A typeface made for cockpits",
        text: "Readouts are set in B612, a typeface designed for aircraft cockpit displays.",
        record: "README, credits",
      },
    ],
    notDone: "No user research, user flows or wireframes are recorded for AeroTrack, so none are shown here.",
  },
  designSystem: {
    note: "Inside the app the interface is called ARCTIC GLASS. These are its own colours and typefaces, read from its code.",
    palette: [
      { name: "Ink", hex: "#10243D", use: "Text, tooltips and the instrument cluster" },
      { name: "Page", hex: "#F2F7FC", use: "Page background" },
      { name: "Card", hex: "#FFFFFF", use: "Card surfaces" },
      { name: "Ice blue", hex: "#BCEBFF", use: "Selected pills and segments" },
      { name: "Accent", hex: "#1769FF", use: "The accent, and the first chart series" },
      { name: "Live", hex: "#12B886", use: "The live state" },
      { name: "Caution", hex: "#F59E0B", use: "Warnings" },
      { name: "Alert", hex: "#E5484D", use: "Errors" },
    ],
    type: [
      { name: "Plus Jakarta Sans", role: "Everyday interface text and controls" },
      { name: "Fraunces", role: "Page titles and large numbers" },
      { name: "B612 Mono", role: "Readouts and data" },
    ],
  },
  signature: {
    kind: "data-path",
    title: "The path of one request",
    note: "Redrawn from the data-layer diagram in the project’s README. The browser never talks to OpenSky itself.",
    steps: [
      { name: "Browser", where: "/api/flights, /api/flights/search", points: ["Talks only to the app’s own API routes", "Polling pauses while the tab is hidden"] },
      {
        name: "Traffic service",
        where: "src/lib/opensky/service.ts",
        points: ["One shared cache: one upstream call per area per time window", "A viewport is answered from a fresh global snapshot when possible", "A per-minute budget on upstream calls", "The last good answer is served as “stale” when OpenSky fails"],
      },
      { name: "OpenSky client", where: "src/lib/opensky/client.ts", points: ["OAuth2 token, with a refresh and retry on 401", "429 handled per credit bucket, with timeouts"] },
      { name: "OpenSky Network", where: "opensky-network.org", points: ["Metered in credits: a larger area costs more"] },
    ],
  },
  spotlightStyle: "console",
  spotlights: [
    {
      image: shot("aerotrack", "home.webp", "AeroTrack’s live 3D globe showing thousands of tracked aircraft worldwide"),
      title: "The live map",
      text: "Aircraft reported by the OpenSky Network on a globe or a flat map, rotated to their track and coloured by altitude band.",
    },
    {
      image: shot("aerotrack", "aircraft-detail.webp", "AeroTrack flight detail panel showing an aircraft’s photo, route and live instrument readouts"),
      title: "The flight panel",
      text: "Pick an aircraft to open its photo and route, with a heading rose and speed and altitude tapes drawn from its reported state.",
    },
  ],
  challenges: [
    {
      problem: "Vercel’s servers could not reach OpenSky’s sign-in server, in any region tried.",
      solution: "A Render deployment was set up to test hosting outside that network. The public live copy runs on Render.",
      record: "Commit of 10 December 2026 (a014b30)",
    },
    {
      problem: "At first a sign-up dialog stood in front of the whole app: visitors could see the live map behind it but not use it.",
      solution: "The dialog was removed. The map, dashboard and airports are open to everyone, and only the features that need an account, such as saving a flight, ask for sign-in.",
      record: "Commits of 10 and 13 December 2026 (63e80e3, 1737956)",
    },
    {
      problem: "The place where the code was written had no access to the npm registry, so the real build and the real services could not be run there.",
      solution: "It was checked another way before delivery: 96 unit tests, the real API routes against a local fake of OpenSky, and 13 browser scenarios at desktop and phone sizes.",
      record: "README, what was verified before delivery",
    },
  ],
  tagline: "A live flight-tracking map that is honest about its data.",
  theme: {
    atmosphere: "aviation",
    accent: "#6db4ff",
    glow: "rgb(56 130 255 / 0.20)",
    ground: "#050c1c",
  },
  facts: [
    { label: "Type", value: "Web application" },
    { label: "Status", value: "Live" },
    { label: "Data", value: "OpenSky Network" },
    { label: "Interface name", value: "ARCTIC GLASS" },
    { label: "My role", value: "Direction, review and browser testing" },
    { label: "Built with", value: "Next.js, Mapbox GL JS, Supabase" },
  ],
  overview: [
    "AeroTrack is a live flight-tracking web app. It draws the aircraft reported by the OpenSky Network on an interactive world map, as a globe or a flat map, and opens a flight panel with flight-deck style instruments for any aircraft you pick. (Inside the app the interface is branded ARCTIC GLASS.)",
    "Around the map sit search, a statistics dashboard, airport pages with nearby traffic and arrivals and departures, accounts with saved flights, and a list view that is a keyboard and screen-reader friendly alternative to the map.",
  ],
  problem: [
    "Live traffic data is metered, and it can fail. An app built on it has to spend a limited allowance carefully, and it has to be honest when what it shows is no longer live.",
    "A map is also hard to use without a mouse or without sight, so the same traffic needed a second, accessible way to be read.",
  ],
  objectives: [
    "Show current traffic on an interactive map and let a visitor open any aircraft.",
    "Spend the OpenSky credit allowance carefully, and say clearly whether the data is live or stale.",
    "Keep every secret on the server: the browser only talks to the app’s own API routes.",
    "Work for keyboard and screen-reader users, through a list view and tables behind every chart.",
    "Keep working when an integration is missing: without an OpenSky client, a Mapbox token or Supabase, each part falls back on its own.",
  ],
  role: {
    summary: "AEROTRACK is written in TypeScript, SQL and CSS, and built with Next.js, React, Tailwind CSS, Mapbox GL JS, the OpenSky Network API, Supabase, Framer Motion, Resend and Web Push. It is hosted on Render.",
    points: [
      "Product direction: a live map first, with honest data states.",
      "Reviewing each build and testing it in the browser.",
    ],
  },
  approach: [
    {
      title: "A data layer between the browser and OpenSky",
      text: "A traffic service keeps one shared cache, so one upstream call serves many visitors. A viewport is answered from a fresh global snapshot when possible, upstream calls have a per-minute budget, and the last good answer is served as “stale” when OpenSky fails. A client behind it handles the OAuth2 token, a refresh and retry on 401, per-bucket handling of 429, and timeouts.",
    },
    {
      title: "Credit-aware requests",
      text: "Once you zoom in, only the area on screen is requested, snapped to a grid so nearby viewports share one cache entry. Polling pauses while the browser tab is hidden. Flight history and airport schedules load only on request and are cached for three hours.",
    },
    {
      title: "Secrets stay on the server",
      text: "The OpenSky credentials are read in exactly one server-only file. Only a public Mapbox token reaches the browser. Saved flights and preferences live in Supabase tables with row-level security, so each person can only read and write their own rows. One optional admin statistics page uses a service-role key, on the server only.",
    },
    {
      title: "Every piece of traffic says how fresh it is",
      text: "The top bar shows whether what you are looking at is live or stale, with the time of the last good answer under a banner when OpenSky has failed.",
    },
  ],
  features: [
    {
      title: "Live map",
      text: "Aircraft markers rotated to their track and coloured by altitude band, callsign labels when zoomed in, hover details, globe or flat projection, and major airports.",
      status: "built",
    },
    {
      title: "Flight panel",
      text: "A heading rose, speed and altitude tapes and vertical speed drawn from the aircraft’s reported state, full state details, the flown track with an altitude profile, and recent flights with estimated airports.",
      status: "built",
    },
    {
      title: "Search",
      text: "Open it with Ctrl/Cmd+K or “/”. Find flights by callsign, ICAO 24-bit address or country across the whole network, and airports by name, city, IATA or ICAO code.",
      status: "built",
    },
    {
      title: "Statistics",
      text: "Aircraft tracked, airborne and on the ground, altitude and speed distributions, countries of registration, position sources and a session trend. Every chart has a table view.",
      status: "built",
    },
    {
      title: "Airports",
      text: "Aircraft near an airport right now, and arrivals and departures for the latest complete UTC day.",
      status: "built",
    },
    {
      title: "Accounts and saved flights",
      text: "Email sign-up and sign-in, saved flights with notes, and preferences synced to the account.",
      status: "built",
    },
    {
      title: "List view",
      text: "The traffic as a sortable, filterable table: the keyboard and screen-reader friendly alternative to the map.",
      status: "built",
    },
    {
      title: "Responsive layout",
      text: "A navigation rail and side panel on desktop; a tab bar and a bottom sheet on phones.",
      status: "built",
    },
    {
      title: "Languages",
      text: "Seven interface languages, chosen from the top bar: English, Chinese, Italian, French, Portuguese, Dutch and Russian. A few labels, such as the live counter, stay in English.",
      status: "built",
    },
    {
      title: "Dark mode and settings",
      text: "A dark mode, and settings kept on the device without an account: units, how often the map updates, and a globe or a flat map.",
      status: "built",
    },
    {
      title: "Embeddable aircraft card",
      text: "One aircraft on a small live map with its altitude, speed and heading, at an address of its own, made for placing inside another page.",
      status: "built",
    },
    {
      title: "Installable",
      text: "The site serves an install manifest and registers a service worker, so a browser can install it like an app. Not tried on a real phone.",
      status: "built",
    },
  ],
  featuresNote: "Saved flights, watch alerts and notifications ask for an account, so they are not pictured here.",
  phoneScreens: [
    { image: phone("aerotrack", "phone-map.webp", "AeroTrack on a phone: the live globe with a tab bar along the bottom"), title: "Map", text: "The live globe, with a tab bar instead of the side rail." },
    { image: phone("aerotrack", "phone-list.webp", "AeroTrack list view on a phone: live aircraft in a table with a filter box and sort buttons"), title: "List", text: "The same traffic as a table." },
    { image: phone("aerotrack", "phone-statistics.webp", "AeroTrack Statistics page on a phone: aircraft tracked, airborne and on the ground"), title: "Statistics", text: "Live worldwide counts." },
    { image: phone("aerotrack", "phone-airports.webp", "AeroTrack Airports page on a phone: a search box and a list of major airports"), title: "Airports", text: "Search, and the built-in list of major airports." },
  ],
  stack: [
    { label: "Framework", items: ["Next.js 16 (App Router)", "React 19", "TypeScript"] },
    { label: "Interface", items: ["Tailwind CSS v4"] },
    { label: "Map and data", items: ["Mapbox GL JS v3", "OpenSky Network API (OAuth2)"] },
    { label: "Backend", items: ["Supabase (accounts, saved flights, preferences, row-level security)"] },
    { label: "Hosting", items: ["Render (the live copy)"] },
  ],
  galleryCaptions: [
    "The live 3D globe with thousands of tracked aircraft.",
    "The flight panel: the aircraft’s photo, route and live instrument readouts.",
    "The Airports page with Frankfurt selected and its nearby live traffic.",
    "The Statistics dashboard with live worldwide counts and charts.",
  ],
  extraShots: [
    {
      image: shot("aerotrack", "list-view.webp", "AeroTrack list view: live aircraft in a table that can be filtered, and sorted by altitude, speed or callsign"),
      caption: "The list view: the same live traffic as a table, filtered and sorted.",
    },
    {
      image: shot("aerotrack", "dark-mode.webp", "AeroTrack’s live globe with the interface switched to dark mode"),
      caption: "Dark mode, switched from the top bar.",
    },
    {
      image: shot("aerotrack", "settings.webp", "AeroTrack Settings page: units, how often the map updates, and globe or flat projection"),
      caption: "Settings kept on the device: units, update interval and map projection.",
    },
  ],
  outcomes: [
    "The app is deployed as a public live copy that anyone can open.",
    "Its data comes from the OpenSky Network, which offers its live API for research and non-commercial use. A commercial launch would need a data licence from OpenSky or another provider, as the project’s own README says.",
    "The live copy runs on a free hosting plan, so the first visit after a quiet spell can be slow to wake up.",
  ],
  learnings: [
    "A metered data source shapes the whole architecture: caching and budgets matter as much as the map.",
    "Saying “stale” honestly is better than hiding a failure.",
    "An accessible alternative, such as a list view and chart tables, is easier to design in from the start than to add later.",
  ],
};

/* ------------------------------------------------------------------ */
/* 02  AUTOVÉRA                                                        */
/* ------------------------------------------------------------------ */

const autovera: SoftwareCaseStudy = {
  kind: "software",
  slug: "autovera",
  seoTitle: "AUTOVÉRA: Next.js 3D Car Marketplace Case Study",
  appCategory: "ShoppingApplication",
  metaDescription:
    "Case study by Afnan Ramz: AUTOVÉRA, a luxury car marketplace built with Next.js, Three.js, React Three Fiber and Supabase, with a 3D configurator. Demo data.",
  techRoles: [
    { name: "Next.js, React, TypeScript", role: "Every page of the shop and the back office. The audit build generated 204 pages." },
    { name: "Tailwind CSS", role: "The design tokens: colours, type and spacing." },
    { name: "Three.js with React Three Fiber", role: "The 3D explorer, configurator, showroom and compare stage. It loads only on those pages." },
    { name: "Draco-compressed glTF", role: "The four car models, 1.1 to 1.9 MB each." },
    { name: "GSAP, Motion and Lenis", role: "Scroll reveals, interface animation and smooth scrolling." },
    { name: "Zod and React Hook Form", role: "The rules and validation of every form." },
    { name: "Supabase", role: "Accounts, the Postgres database with its security rules, and the admin area." },
    { name: "Vercel", role: "Hosting. A merge into the main branch publishes the site." },
  ],
  planning: {
    summary:
      "AUTOVÉRA was built in fifteen phases: twelve up to the final quality audit, then three more features. Written documents cover the 3D workflow, the audit and the three later features. There is no separate research document.",
    items: [
      {
        title: "A written route from download to web",
        text: "Each 3D model follows the same steps: check the licence, reduce detail where it shows least, keep one part per material, and export with Draco compression.",
        record: "docs/3d-assets/optimization-workflow.md",
      },
      {
        title: "Finder rules written down",
        text: "Five questions, a weighted score for each car, and budget and riders as must-haves. Every result has to say why the car fits and what speaks against it.",
        record: "docs/features/car-finder.md",
      },
      {
        title: "A chart axis that was dropped",
        text: "The compare chart was planned with a size axis. It was left out because size is not recorded for most cars, and a missing figure must never be drawn as zero.",
        record: "docs/features/compare-3d.md",
      },
      {
        title: "An audit before any fixes",
        text: "Phase 12 measured the production build first and wrote down its findings. The fixes were then made against that list.",
        record: "docs/qa/phase-12-audit.md",
      },
    ],
    notDone:
      "No user research, user flows or wireframes are recorded. A lighter phone version of each 3D model, about 150,000 triangles, is planned and not done.",
  },
  designSystem: {
    note: "AUTOVÉRA’s own colours and typefaces, read from its code: near-black surfaces, ivory type and one gold accent.",
    palette: [
      { name: "Obsidian", hex: "#08090B", use: "The darkest ground" },
      { name: "Charcoal", hex: "#111317", use: "Dark surface" },
      { name: "Graphite", hex: "#1A1D23", use: "Raised dark surface" },
      { name: "Gold", hex: "#C6A66B", use: "The accent" },
      { name: "Silver", hex: "#C5CBD3", use: "Cool light neutral" },
      { name: "Ivory", hex: "#F5F5F2", use: "Warm white" },
    ],
    type: [
      { name: "Cormorant Garamond", role: "Headings" },
      { name: "Manrope", role: "Body text and the interface" },
    ],
  },
  signature: {
    kind: "weights",
    title: "Four models, made light enough for the web",
    note: "Original download against the web-ready file, drawn to one scale, from the project’s 3D workflow notes. The Ferrari went from 1,460,376 triangles to 579,382.",
    rows: [
      { name: "Porsche 911 Carrera 4S", before: 24.2, after: 1.82 },
      { name: "Lamborghini Huracán coupé", before: 16.9, after: 1.29 },
      { name: "Ferrari 488 GTB", before: 79.5, after: 1.94 },
      { name: "Mercedes-AMG GT R", before: 6.2, after: 1.12 },
    ],
  },
  spotlightStyle: "lookbook",
  spotlights: [
    {
      image: shot("autovera", "3d-explorer.webp", "AUTOVÉRA 3D explorer showing a car in real-time 3D with preset camera views"),
      title: "A car you can walk around",
      text: "The 3D explorer: a car in real time with preset camera views. The 3D files load only when a visitor opens it.",
      credits: [LAMBORGHINI],
    },
    {
      image: shot("autovera", "3d-configurator.webp", "AUTOVÉRA 3D configurator that repaints the car live: paint colour and finish, wheel colour and interior"),
      title: "Repaint it live",
      text: "The configurator changes paint colour and finish, wheel colour, calipers and interior, and keeps every choice in the web address.",
      credits: [LAMBORGHINI],
    },
    {
      image: { src: projectImage("autovera", "photo-mode.webp"), alt: "A picture of an orange Lamborghini Huracán coupé saved with AUTOVÉRA’s photo mode, with the 3D model’s credit printed under it", width: 1600, height: 917 },
      title: "Photo mode",
      text: "The 3D view saved as a picture. The site prints the model’s credit on every photo it makes.",
      credits: [LAMBORGHINI],
    },
    {
      image: shot("autovera", "compare-3d.webp", "AUTOVÉRA compare page with three cars drawn side by side in 3D at the same scale, each with its model credit"),
      title: "Side by side, at one scale",
      text: "Up to three cars in 3D on a shared camera. Where the model is not the exact car listed, the page says so under it.",
      credits: [LAMBORGHINI, FERRARI, MERCEDES],
    },
  ],
  phoneScreens: [
    { image: phone("autovera", "phone-home.webp", "AUTOVÉRA home page on a phone: the hero and two buttons"), title: "Home", text: "The hero on a phone." },
    { image: phone("autovera", "phone-menu.webp", "AUTOVÉRA phone menu open, listing every section"), title: "Menu", text: "Every section, one tap away." },
    { image: phone("autovera", "phone-car-page.webp", "An AUTOVÉRA car page on a phone with a photo gallery and a demonstration-listing label"), title: "Car page", text: "Gallery and key facts, labelled as a demonstration listing." },
    { image: phone("autovera", "phone-car-finder.webp", "AUTOVÉRA car finder on a phone, the first of five questions"), title: "Car finder", text: "The first of five questions." },
  ],
  challenges: [
    {
      problem: "The downloaded 3D models were far too heavy for a web page: 6.2 to 79.5 MB each.",
      solution: "A repeatable workflow reduced detail where it shows least, joined parts by material and compressed the files with Draco. The web-ready files are 1.1 to 1.9 MB.",
      record: "docs/3d-assets/optimization-workflow.md",
    },
    {
      problem: "After regrouping, the Lamborghini’s centre console, instrument cluster and steering wheel showed a jagged patchwork of two materials.",
      solution: "The mixed surfaces were moved onto one material, and “check for mixed surfaces” became a step of the workflow.",
      record: "docs/3d-assets/optimization-workflow.md",
    },
    {
      problem: "The audit of the finished site found sideways scrolling on phones, very small labels and touch targets, and four missing security headers.",
      solution: "Each finding was written down with its measurement first, and the fixes were made against that list.",
      record: "docs/qa/phase-12-audit.md",
    },
  ],
  tagline: "A luxury car marketplace where you can walk around the cars in 3D.",
  theme: {
    atmosphere: "automotive",
    accent: "#cfd5e0",
    glow: "rgb(190 198 214 / 0.14)",
    ground: "#060607",
  },
  facts: [
    { label: "Type", value: "Marketplace concept" },
    { label: "Status", value: "Live" },
    { label: "Content", value: "Demonstration vehicles and prices" },
    { label: "3D models", value: "Four, Draco-compressed" },
    { label: "My role", value: "Briefs, review and approval of each phase" },
    { label: "Built with", value: "Next.js, Three.js, Supabase" },
  ],
  overview: [
    "AUTOVÉRA is a premium automotive marketplace concept built around luxury vehicles, cinematic presentation and interactive 3D. Visitors browse listings, open a car’s page, explore it in real-time 3D, repaint it in a configurator, take a car-finder quiz, compare cars side by side and walk through a virtual showroom.",
    "Behind the shop are customer accounts with a dashboard, and an administrator’s Admin Command Center, both on Supabase. All vehicles, prices and specifications are demonstration content.",
  ],
  problem: [
    "A luxury product page has to feel as considered as the car itself. But a marketplace also needs the unglamorous parts: search and filters, accounts, bookings and a back office to run it.",
    "Heavy 3D must not slow down the ordinary pages, and anything that is only a demonstration has to say so.",
  ],
  objectives: [
    "Present cars cinematically, with real-time 3D that loads only where it is used.",
    "Help a visitor decide: a car finder with explained results, and a fair side-by-side comparison.",
    "Build the whole shop, not just the front: accounts, bookings, an admin area and a database.",
    "Label demonstration content as demonstration, including when a 3D model is a stand-in.",
    "Audit the finished site for search, sharing, phone layouts, accessibility and security.",
  ],
  role: {
    summary: "AUTOVÉRA is written in TypeScript, SQL and CSS, and built with Next.js, React, Tailwind CSS, Three.js (React Three Fiber and Drei), GSAP, Motion, Lenis, React Hook Form, Zod, Zustand and Supabase. The car models were prepared in Blender, and the site is hosted on Vercel.",
    points: [
      "Briefing the build phase by phase and approving each one.",
      "Running the database migrations in Supabase and setting up the project’s accounts and keys.",
      "Reviewing and testing the pages, and deciding what to change after the final audit.",
    ],
  },
  approach: [
    {
      title: "3D that loads only where it is used",
      text: "Four 3D car models are compressed with Draco and loaded only when a visitor opens the explorer, configurator or showroom. The audit checked that the large three.js file is not requested by ordinary pages such as About.",
    },
    {
      title: "A car finder with rules, not AI",
      text: "Five questions: budget, use, who rides along, character and speed. Each car gets a weighted score, and budget and riders are must-haves. Every result says why the car fits and what speaks against it, and the answers live only in the web address, so a result can be bookmarked or shared.",
    },
    {
      title: "A radar chart that does not mislead",
      text: "Cars are compared on power, torque, top speed and quickness, each as a share of the best figure on the whole site, so a car’s shape never changes when you swap the car beside it. A missing figure is never drawn as zero, cars differ by line style as well as colour, and a table shows the real figures.",
    },
    {
      title: "Share a configured car",
      text: "The configurator keeps its choices in the web address. The link generates its own 1200×630 preview card showing the chosen paint, finish and options, and a photo mode saves the 3D view as a picture.",
    },
    {
      title: "A real back end",
      text: "Customer accounts, a dashboard, bookings and an admin area run on Supabase. Every admin server action checks for an administrator first, and the site refuses to connect if it finds a secret key in client code.",
    },
    {
      title: "A quality audit before launch",
      text: "A final phase measured the production build page by page and listed findings: search and sharing tags, sideways scrolling on phones, small text and touch targets, accessibility and security hardening. The fixes were then made against that list.",
    },
  ],
  features: [
    { title: "Vehicle listings", text: "Demonstration listings with search, filters and sorting.", status: "built" },
    { title: "Vehicle pages", text: "A photo gallery, key figures and a test-drive request form.", status: "built" },
    { title: "3D explorer", text: "A car in real-time 3D with preset camera views.", status: "built" },
    { title: "3D configurator", text: "Repaints the car live: paint colour and finish, wheel colour, calipers and interior, with a share link and photo mode.", status: "built" },
    { title: "Virtual showroom", text: "A 3D showroom: go up to each car on its platform, then inspect it or change its colours.", status: "built" },
    { title: "Car finder", text: "Five questions and an explained shortlist of up to five cars.", status: "built" },
    { title: "Compare", text: "Up to three cars side by side, with a radar chart and a shared 3D camera.", status: "built" },
    { title: "Accounts and dashboard", text: "Customer sign-up, sign-in and an account area.", status: "built" },
    { title: "Admin Command Center", text: "An administrator’s area for the vehicles, bookings, customers and enquiries.", status: "built" },
  ],
  featuresNote:
    "Every vehicle, price and specification is demonstration content. No real sales happen. Three of the four 3D models are similar models, not the exact cars listed, and the site says so under each one.",
  stack: [
    { label: "Framework", items: ["Next.js", "React", "TypeScript"] },
    { label: "Interface", items: ["Tailwind CSS", "GSAP"] },
    { label: "3D", items: ["Three.js", "React Three Fiber", "Draco-compressed glTF models"] },
    { label: "Backend", items: ["Supabase (Postgres, authentication, storage)"] },
    { label: "Hosting", items: ["Vercel"] },
  ],
  galleryCaptions: [
    "The home page: a cinematic hero and a menu that reaches every feature.",
    "The 3D explorer with preset camera views.",
    "Explore Cars: search, filters and sorting over the demonstration listings.",
    "The 3D configurator repainting the car live.",
    "Featured cars with demonstration prices.",
    "A car page with a gallery, key figures and a test-drive request.",
    "The compare page with a radar chart of three cars.",
    "The car finder, the first of five questions.",
    "The finder’s results: a shortlist with the reasons each car fits.",
  ],
  outcomes: [
    "The site is live and public.",
    "At the audit, every public page answered as intended, every public page had one main heading, and a signed-out visitor was sent to sign-in from the account and admin areas.",
    "A set of automated checks tests every form’s rules, the car finder against every set of answers, the compare chart and the database security rules. The database checks run on a local copy of the database.",
    "The 3D cars in the pictures are models by three other makers, shared under CC BY 4.0. Their credits stay visible on this site.",
    "Still open in the project’s own notes: tests on a real phone and in Safari and Firefox, and a lighter phone version of the 3D models.",
  ],
  learnings: [
    "Heavy 3D belongs behind an explicit action, so the rest of the site stays fast.",
    "Explaining why a recommendation was made, and what speaks against it, makes a finder more useful than a ranked list.",
    "An audit written before any fixes turns “is it good?” into a concrete list.",
  ],
};

/* ------------------------------------------------------------------ */
/* 03  SONORA                                                          */
/* ------------------------------------------------------------------ */

const sonora: SoftwareCaseStudy = {
  kind: "software",
  slug: "sonora",
  seoTitle: "SONORA: Real-Time Music Rooms with WebRTC",
  appCategory: "SocialNetworkingApplication",
  metaDescription:
    "Case study by Afnan Ramz: SONORA, a social music platform in development (Next.js, Supabase, WebRTC) with listening rooms, voice chat and a 3D home page.",
  techRoles: [
    { name: "Next.js, React, TypeScript", role: "The website and the signed-in app, with strict type checking." },
    { name: "Tailwind CSS and Motion", role: "The design tokens and the interface animation." },
    { name: "Three.js with React Three Fiber", role: "The 3D universe on the public home page, its camera journey and final scene, and the 3D headers inside the app." },
    { name: "Supabase", role: "Accounts, the Postgres database that owns the rules, private file storage and the Realtime channels for rooms, chat, voice and screen sharing." },
    { name: "WebRTC", role: "Voice chat and screen sharing, peer to peer, with Supabase used to set the connection up." },
    { name: "Spotify and YouTube players", role: "The two licensed music sources. Spotify plays on each member’s own account." },
    { name: "Zod", role: "Checks the app’s settings and inputs." },
    { name: "Vitest, pglite and Playwright", role: "Automated tests, database tests in an in-memory Postgres, and browser tests." },
    { name: "Vercel", role: "Hosting." },
  ],
  planning: {
    summary:
      "SONORA has the most written planning of the five projects: a project plan, research into what music providers allow, an audit before each of the last two phases and a report after every phase. The redesign that followed has its own nine-stage roadmap and a final audit.",
    items: [
      {
        title: "A twelve-phase project plan",
        text: "The vision, who it is for, the phases and the open decisions.",
        record: "docs/PROJECT_PLAN.md",
      },
      {
        title: "What the music providers allow",
        text: "Research into the rules of Spotify and YouTube decided how rooms work: one music source per room, Spotify on each member’s own account, and no downloading or re-serving of their audio.",
        record: "docs/MUSIC_SOURCES.md",
      },
      {
        title: "An audit before hardening",
        text: "Before the hardening phase, an audit listed what had to change in security, speed and reliability.",
        record: "docs/PHASE11_AUDIT_AND_PLAN.md",
      },
      {
        title: "A launch audit and a blocker list",
        text: "The launch phase began with its own audit and ended with a release candidate and a list of seventeen blockers that must close before a public launch.",
        record: "docs/PHASE12_AUDIT_AND_PLAN.md, docs/RELEASE_SUMMARY.md",
      },
      {
        title: "A nine-stage roadmap for the redesign",
        text: "The public site and the app’s main places were redesigned as one 3D world, the Social Sound Universe, in nine stages. Each stage had a brief, a report and my approval.",
        record: "docs/sonora-redesign/IMPLEMENTATION_ROADMAP.md",
      },
      {
        title: "A final audit before publishing",
        text: "The last stage audited security, the database rules, accessibility, loading and error states and the cost of every 3D scene. It found no critical problem, fixed fifteen findings and lists what is still open.",
        record: "docs/sonora-redesign/STAGE_9_REPORT.md",
      },
    ],
    notDone: "No user interviews or surveys are recorded. This is product and technical planning, not user research.",
  },
  designSystem: {
    note: "SONORA’s own dark theme, read from its code. The portfolio page borrows its accent and ground colours.",
    palette: [
      { name: "Night", hex: "#080E13", use: "Page background" },
      { name: "Deep", hex: "#13202A", use: "Second background" },
      { name: "Surface", hex: "#172733", use: "Cards and panels" },
      { name: "Accent", hex: "#6DAEC8", use: "Links and active states" },
      { name: "Highlight", hex: "#C4F2FF", use: "Bright accent" },
      { name: "Ink", hex: "#EAF5FA", use: "Main text" },
      { name: "Line", hex: "#294451", use: "Borders" },
    ],
    type: [
      { name: "Instrument Serif", role: "Headlines" },
      { name: "Manrope", role: "The interface" },
    ],
  },
  signature: {
    kind: "timeline",
    title: "Built in phases, each with its own verdict",
    note: "Dates and wording follow SONORA’s own progress table. “Approved” is my approval of a phase; it does not by itself mean a feature was tried by two real people.",
    rows: [
      { label: "Phases 1 to 2", title: "Foundation, design system and website", status: "Approved 12 December 2026", text: "" },
      { label: "Phase 3", title: "Accounts and profiles", status: "Approved 13 December 2026", text: "Tested live: sign-up, sign-in, profile, picture and sign-out." },
      { label: "Phases 5 to 6", title: "Friends, rooms and the listening engine", status: "Approved 14 December 2026", text: "Seen live: a second account joined a room and was made a moderator." },
      { label: "Phases 7 to 8", title: "Voice chat and screen sharing", status: "Approved 14 December 2026", text: "Each after a live two-person test." },
      { label: "Phase 9", title: "Messaging, files, emoji and stickers", status: "Approved 14 December 2026", text: "A second account sending and receiving is not yet confirmed." },
      { label: "Phase 10", title: "Privacy, listening record, achievements, feed, discovery and notifications", status: "Approved 15 December 2026", text: "Built in six steps, without a reported two-account test." },
      { label: "Phase 11", title: "Security, database speed, efficiency, reliability and accessibility", status: "Approved 15 December 2026, live", text: "" },
      { label: "Phase 12", title: "Launch preparation", status: "Release candidate, 16 December 2026", text: "Merged into the main branch. Seventeen launch blockers are open." },
      { label: "Redesign", title: "The Social Sound Universe: a 3D home page, a camera journey, the app’s places in 3D and a final scene", status: "Approved 17 December 2026, live", text: "Built in nine stages. The public pages were seen working on the live site in an automated browser; real phones are still untested." },
    ],
  },
  spotlightStyle: "stage",
  spotlights: [
    {
      image: shot("sonora", "home-universe.webp", "SONORA’s home page: three example listening rooms drawn in 3D under the line ‘Every room is a world’"),
      title: "Every room is a world",
      text: "The public home page: three example listening rooms drawn in 3D. They are examples, not live rooms.",
    },
    {
      image: shot("sonora", "journey-universe.webp", "The last station of SONORA’s home page journey: the three rooms, Discover, Friends and Library seen together as one world under the line ‘One universe’"),
      title: "One journey through seven places",
      text: "Scrolling moves one camera through seven stations: the universe, the rooms, Discover, Friends, Library, a listening room and the whole world at once. A list at the edge jumps to any of them. With ‘Pause motion’ on, the camera stands at each station instead of flying.",
    },
    {
      image: shot("sonora", "finale.webp", "The end of SONORA’s home page: a sound sculpture of rings around a sphere above a round stage, with a power control and the word SONORA below"),
      title: "A last scene you can switch off",
      text: "The page ends in a sound sculpture with a power control. Pressing it winds the scene down until only the control stays lit, and pressing it again restores it.",
    },
  ],
  phoneScreens: [
    { image: phone("sonora", "phone-home.webp", "SONORA’s home page on a phone: the headline and two buttons above a still picture of the three listening rooms"), title: "Home", text: "A phone gets a still picture of the universe first. The 3D code is only downloaded when ‘View in 3D’ is pressed." },
    { image: phone("sonora", "phone-finale.webp", "The end of SONORA’s home page on a phone: the sound sculpture with its power control, a ‘View in 3D’ button and the footer links below"), title: "The final scene", text: "The same closing scene as a picture, with its power control and a ‘View in 3D’ button." },
  ],
  challenges: [
    {
      problem: "On a phone, after using the menu, the next page could not be tapped.",
      solution: "A dialog had stayed open inside a page that was hidden but still present. The fix was published as a follow-up to the listening engine.",
      record: "docs/DEVELOPMENT_PROGRESS.md, commit 2d0a12e",
    },
    {
      problem: "A page opened before a database change went live kept saying screen sharing was not available until it was reloaded.",
      solution: "The card now checks again by itself.",
      record: "docs/PHASE8_SCREEN_SHARING.md, commit 44199d5",
    },
    {
      problem: "Music licensing: a room cannot simply stream one person’s music to everyone. What Spotify and YouTube allow was researched on 13 December 2026, before the rooms were built.",
      solution: "Each room has one source. Spotify plays on each member’s own account with nothing synchronised, YouTube plays in each member’s own visible player, and SONORA’s own synchronised music waits for licensed audio.",
      record: "docs/MUSIC_SOURCES.md",
    },
    {
      problem: "The mirror floor of one room made the computer draw the whole 3D scene a second time on every frame.",
      solution: "The other rooms and the journey’s far places are now left out of that second drawing, and shapes finer than the eye can see were trimmed. The opening view went from 317,000 triangles to 160,000 with no visible difference.",
      record: "docs/sonora-redesign/STAGE_9_REPORT.md, commit ac748a6",
    },
    {
      problem: "A phone should not download a 3D scene it may never show.",
      solution: "Phones, data savers and computers without a graphics chip get a still picture, and the 3D code is only fetched when ‘View in 3D’ is pressed. In the lab, the phone home page weighs 491.8 KB against a budget of 500 KB.",
      record: "docs/sonora-redesign/STAGE_9_REPORT.md",
    },
  ],
  tagline: "Listen together. Stay connected.",
  theme: {
    atmosphere: "audio",
    // SONORA's own colours, as its site uses them today
    accent: "#6daec8",
    glow: "rgb(109 174 200 / 0.2)",
    ground: "#080e13",
  },
  facts: [
    { label: "Type", value: "Social web platform" },
    { label: "Status", value: "In development" },
    { label: "Music", value: "Spotify and YouTube" },
    { label: "Live link", value: "Public pages, early access" },
    { label: "My role", value: "Briefs, live testing and approval of each phase" },
    { label: "Built with", value: "Next.js, Supabase, WebRTC" },
  ],
  overview: [
    "SONORA is a real-time social platform where friends meet in shared listening rooms: music, voice chat, screen sharing and messaging, on top of accounts, profiles and a social layer.",
    "It is still in development, so this page is deliberate about three things: what is built and was seen working live, what is built but has not yet been used by a second real person, and what is only planned.",
    "In December 2026 its public site was redesigned as a 3D ‘Social Sound Universe’: the home page is one scene you travel through by scrolling, and it ends in a scene you can switch off.",
  ],
  problem: [
    "SONORA’s idea is to put the room, the music, the voices and the people in one place, so that listening together does not mean switching between a music app, a call and a chat.",
    "Music licensing makes that hard. SONORA plays music only through licensed providers, so it does not scrape, download or rebroadcast tracks and never treats one person’s subscription as permission to play to a group.",
  ],
  objectives: [
    "Real accounts and profiles, with privacy the person controls.",
    "Rooms with a shared queue, where each room has one music source chosen when it is created.",
    "Voice, screen sharing and messaging inside the same room.",
    "A social layer that is honest: activity recorded from things that really happened, never invented.",
    "Say plainly what is built, what was checked live and what is planned.",
  ],
  role: {
    summary: "SONORA is written in TypeScript, SQL and CSS, and built with Next.js, React, Tailwind CSS, Motion, Three.js (React Three Fiber and Drei), Supabase, WebRTC, the Spotify and YouTube players and Zod. It is tested with Vitest, pglite and Playwright, and hosted on Vercel.",
    points: [
      "Briefing the product phase by phase and approving each phase.",
      "Running the database migrations in Supabase and setting up accounts, keys and deployment.",
      "Testing features live with another person, and reporting what worked.",
    ],
  },
  approach: [
    {
      title: "The database decides, the browser asks",
      text: "Every new table has row-level security with no rights for browsers. Almost everything goes through database functions that only signed-in people can call and that read the person’s identity themselves. Automated tests check that no browser code uses a service-role key.",
    },
    {
      title: "An honest listening record",
      text: "A heartbeat every 30 seconds counts only the real time between two good heartbeats, one session at a time. Time that the server can verify (private YouTube rooms) is kept apart from time a Spotify player reports, and no past history is invented.",
    },
    {
      title: "Real-time, in the right places",
      text: "Supabase Realtime carries private channels for rooms, chat and each person’s feed. Voice and screen sharing run peer to peer over WebRTC, with Supabase used to set the connection up.",
    },
    {
      title: "Licensed music only",
      text: "Each room has one source. Spotify rooms play on each person’s own account, with nothing synchronised. YouTube rooms are private, and members can choose to follow the host. A SONORA Music source is marked “coming soon”.",
    },
    {
      title: "One 3D world, sized to the device",
      text: "The home page, the places inside the app and the final scene share one 3D scene system and one camera controller. Capable computers get reflections and bloom, lighter ones a simpler scene, and phones a still picture until 3D is asked for.",
    },
    {
      title: "Tested, with the limits written down",
      text: "On 16 December 2026 the project’s release summary counted 3,197 automated tests, all passing, and 470 browser tests in Chromium, Firefox and WebKit. The automated tests include database tests that run the real migrations in an in-memory Postgres with several fake accounts. Each phase report states exactly what was only tested that way. After the redesign, on 17 December 2026, the count was 3,312 automated tests, with 230 browser tests in Chromium and 337 in Firefox and WebKit.",
    },
  ],
  features: [
    { title: "The Social Sound Universe home page", text: "The public home page is one 3D scene: a music core and three example listening rooms. They are examples, not live rooms, and the page says so. Seen working on the live site in an automated browser.", status: "checked" },
    { title: "The camera journey", text: "Scrolling moves the camera through seven stations, with a list to jump between them, a ‘Skip the journey’ link and a ‘Pause motion’ control. Seen working on the live site in an automated browser; not yet tried on a real phone or tablet.", status: "checked" },
    { title: "The final scene", text: "The home page ends in a sound sculpture with a power control that switches it off and on. Seen working on the live site in an automated browser.", status: "checked" },
    { title: "3D places inside the app", text: "For a signed-in member the three 3D environments hold real public rooms, Discover, Friends and Library each open with a 3D band on a computer, and a room page has its own 3D header. Built and covered by automated tests; joining a real room from the universe with a real account has not been tried.", status: "built" },
    { title: "Accounts and profiles", text: "Sign-up with email confirmation, sign-in, password reset, protected pages and an editable profile with a picture. Seen working live: sign-up, sign-in, profile, picture and sign-out.", status: "checked" },
    { title: "Music search", text: "Search across Spotify and YouTube. Spotify search works for a member who has connected their own Spotify account; YouTube search needs a server-side API key.", status: "checked" },
    { title: "Listening rooms and a shared queue", text: "Public and private rooms, a shared queue, moderators and invitation links. Seen live: a second account joining a room and being made a moderator.", status: "checked" },
    { title: "Voice chat", text: "Peer-to-peer voice in a room with microphone controls. Seen working live in a two-person test; not yet tried on a real iPhone or through a relay server.", status: "checked" },
    { title: "Screen sharing", text: "One presenter per room shares a screen, window or tab, and up to six members watch. Seen working live in a two-person test; not yet tried on a real phone or through a relay server.", status: "checked" },
    { title: "Synchronised YouTube listening", text: "In private YouTube rooms, members can choose to follow the host’s playback. Built, but a second person hearing it in step has not been confirmed live.", status: "built" },
    { title: "Friends and invitations", text: "Add friends by username, invitation links, public room discovery and private rooms.", status: "built" },
    { title: "Messaging", text: "Room chat, private messages between friends, files in a private bucket, reactions, replies, edits, pins, @mentions, emoji and drawn stickers. A second account sending and receiving is not yet confirmed.", status: "built" },
    { title: "Library and playlists", text: "Liked songs, recently played, playlists, saved albums, followed artists, a player bar and a queue.", status: "built" },
    { title: "Privacy, blocking, follows and public profiles", text: "Real privacy settings, blocking, follow and unfollow, public profiles with a cover picture.", status: "built" },
    { title: "Listening record and Insights", text: "Totals, a daily chart, streaks, genres, companions and weekly and monthly summaries, from the honest record described above.", status: "built" },
    { title: "Achievements", text: "Eight achievements decided only by the database from real records, with progress and an animated reveal.", status: "built" },
    { title: "Social feed, discovery and notifications", text: "A feed of what friends really did in public rooms, tagged room discovery, explained people suggestions, reporting, and in-app notifications with their own switches.", status: "built" },
    { title: "GIF search", text: "The picker and the search are built, but GIFs stay switched off until a free GIPHY key is added, so no GIF has been sent yet.", status: "built" },
    { title: "SONORA Music", text: "The app’s own music source. It is marked “coming soon” in the app.", status: "planned" },
    { title: "A licensed provider for synchronised playback", text: "Synchronised playback of licensed audio for everyone in a room. No provider is chosen yet.", status: "planned" },
    { title: "Email and push notifications", text: "Notifications today are in the app only.", status: "planned" },
    { title: "Hardening", text: "Tighter security rules, faster database queries, one live connection per browser tab and health checks. Approved and live.", status: "built" },
    { title: "Launch preparation", text: "A release candidate: a build that refuses wrong settings, draft legal and help pages, account deletion, data download and reporting. Not yet proven on the live project.", status: "built" },
    { title: "Public launch", text: "Seventeen launch blockers are open. Real phones are still untested, and the legal pages are drafts.", status: "planned" },
  ],
  featuresNote:
    "“Built” means written and tested on a developer machine, with fake accounts in an in-memory database. The social features in particular have not yet been used by a second real person. Some cards in the app, such as friends online and recommended rooms on the home page, still show sample data and are marked that way.",
  stack: [
    { label: "Framework", items: ["Next.js (App Router)", "React", "TypeScript (strict)"] },
    { label: "Interface", items: ["Tailwind CSS", "Motion", "Lucide icons"] },
    { label: "3D", items: ["Three.js", "React Three Fiber", "Drei"] },
    { label: "Backend", items: ["Supabase (authentication, Postgres, storage, Realtime)", "WebRTC for voice and screen sharing"] },
    { label: "Quality", items: ["Zod", "Vitest", "Playwright", "Database tests in an in-memory Postgres"] },
    { label: "Hosting", items: ["Vercel"] },
  ],
  // One caption per picture, in the order of src/data/projects.ts: the cover, then the journey and the final scene.
  galleryCaptions: [
    "The public home page: three example listening rooms drawn in 3D.",
    "The journey’s Discover station. The 3D view is an illustration; the real Discover page is behind the button.",
    "The Friends station. The figures are placeholders, not real people.",
    "The Library station: liked songs, playlists, saved albums and followed artists, kept together.",
    "The Listening station: inside a room there is one queue.",
    "The last station: rooms, music, friends and the library as places in the same world.",
    "The final scene, switched on.",
    "The final scene, switched off. The control brings it back.",
  ],
  galleryNote: "SONORA’s signed-in screens need an account, so they are not pictured here.",
  galleryPlaceholder:
    "Screenshots are not on this page yet. SONORA’s signed-in screens need an account, so I have not captured any I can share. I would rather show an empty frame than an invented one.",
  outcomes: [
    "The core platform is built: accounts, rooms with music, voice, screen sharing and messaging, and a social layer.",
    "The public site was redesigned as a 3D ‘Social Sound Universe’ in nine stages and published on 17 December 2026.",
    "Voice chat and screen sharing were each seen working in a live two-person test.",
    "No second real person has yet used the social features, so they are labelled “built”, not “checked”.",
    "It is not launched. The public pages can be visited, but a visitor cannot yet confirm a new account. The hardening phase is finished and live, and the launch phase ended in a release candidate with seventeen open blockers.",
  ],
  learnings: [
    "Never call a feature done until it has been seen working, and write down exactly how it was tested.",
    "Letting the database own the rules makes a real-time, multi-person app much easier to keep safe.",
    "Honest empty states, with no sample data pretending to be activity, are part of the design.",
    "A 3D scene has to be measured, not judged by eye: counting what each view draws showed that half of the work could go.",
  ],
};

/* ------------------------------------------------------------------ */
/* 04  ORBIT                                                           */
/* ------------------------------------------------------------------ */

const orbit: FilmCaseStudy = {
  kind: "film",
  slug: "orbit",
  seoTitle: "ORBIT: UI Motion Design Film with Remotion",
  metaDescription:
    "Case study by Afnan Ramz: ORBIT, a 90-second space-exploration UI and motion-design film composed in code with Remotion, React and Three.js. A film, not an app.",
  techRoles: [
    { name: "Remotion", role: "Turns React compositions into frames: the film, the three design boards and the preview." },
    { name: "React and TypeScript", role: "Every scene and every interface component on screen." },
    { name: "Three.js with React Three Fiber", role: "The planets, the spacecraft and the star fields." },
    { name: "GLSL", role: "The planet shader: city lights, clouds, ring shadow and the glow at the limb." },
    { name: "GSAP", role: "Timelines built paused and moved to each frame, so motion never depends on the clock." },
    { name: "FFmpeg", role: "Encodes the H.264 files from the master and adds the sound." },
    { name: "Node.js", role: "Synthesises the score in code, with no samples." },
  ],
  planning: {
    summary:
      "ORBIT began as a written production plan: an 82-second storyboard in nine scenes. The finished film replaced it with 90 seconds in eight scenes, and the first plan is kept in the project for history.",
    items: [
      {
        title: "The first storyboard",
        text: "Nine scenes over 82 seconds, 4,920 frames, with the intent, the camera move and the way out written for each scene.",
        record: "docs/PRODUCTION-PLAN.md",
      },
      {
        title: "What changed",
        text: "The opening and the Earth reveal became one scene, and the film grew to 90 seconds and 5,400 frames.",
        record: "docs/PRODUCTION-PLAN.md, src/film/timeline.ts",
      },
      {
        title: "Three boards as stills",
        text: "Direction, design system and storyboard are part of the same code as the film, labelled as its first phase.",
        record: "README, src/Root.tsx",
      },
    ],
    notDone: "ORBIT is a self-set creative brief. No user research is recorded, and none is claimed.",
  },
  challenges: [
    {
      problem: "In some terminals the render browser closed the moment it started, when it was launched through a shortcut command.",
      solution: "The project’s commands now start it through an explicit interpreter, and the README warns against the shortcut.",
      record: "README, troubleshooting",
    },
    {
      problem: "Dark gradients, most of this film, show banding easily once compressed.",
      solution: "Frames are rendered lossless into a ProRes master, and the H.264 encode runs slowly with stronger adaptive quantisation in dark areas.",
      record: "README, render chain",
    },
    {
      problem: "Would the same frame come out the same every time?",
      solution: "It was measured: 30 frames rendered two ways. 28 were identical bit for bit, and 2 differed by at most 2 levels in 255 on about 1% of pixels.",
      record: "README, determinism",
    },
  ],
  outcomes: [
    "The film is published as a web page with a 720p copy, and the full 1080p file at 60 frames a second is on the project’s release page.",
    "Ninety seconds, eight scenes and seven transitions, all composed in code.",
    "A 4K render is scripted. No 4K file has been published.",
    "No viewer numbers are recorded, so none are given.",
  ],
  tagline: "Explore beyond what you know.",
  theme: {
    atmosphere: "space",
    accent: "#6fd0ff",
    glow: "rgb(60 140 255 / 0.18)",
    ground: "#03060f",
  },
  honesty:
    "ORBIT is a design and motion film, not an application. Missions, mission data, satellite positions, counters and the galaxy map are illustrative or simulated, and are labelled that way on screen.",
  facts: [
    { label: "Type", value: "UI/UX and motion-design film" },
    { label: "Length", value: "90 s · 1920×1080 · 60 fps" },
    { label: "Scenes", value: "Eight, with seven transitions" },
    { label: "Status", value: "Complete" },
    { label: "My role", value: "Creative direction and scene review" },
    { label: "Built with", value: "Remotion, Three.js, GSAP" },
  ],
  overview: [
    "I wanted to show interface design the way it actually lives: moving, lit and spatial. ORBIT treats a fictional space-exploration product as a real one, with navigation, data visualisation, mission control and editorial layouts, and then films it.",
    "Every frame is composed in code, so the design system, the 3D lighting and the timing stay consistent from the first second to the last.",
  ],
  objectives: [
    "Show visual design, interface design, 3D design and motion design in one piece.",
    "Make it premium and cinematic, and never a generic dashboard template.",
    "Keep one design system across eight scenes, so the product feels real.",
    "Keep anything illustrative honestly labelled.",
  ],
  role: {
    summary: "ORBIT is written in TypeScript and GLSL, and made with Remotion, React, Three.js (React Three Fiber), GSAP, Node.js and FFmpeg.",
    points: [
      "Creative direction: the brief, the palette, the tone and the story of the film.",
      "Reviewing each scene and deciding what to change.",
    ],
  },
  direction: {
    palette: [
      { name: "Space Black", hex: "#02040A", use: "Ground", share: "62%" },
      { name: "Midnight Navy", hex: "#0B1A3A", use: "Depth", share: "18%" },
      { name: "Atmospheric Blue", hex: "#4DA3FF", use: "Light and interaction", share: "8%" },
      { name: "Lunar Silver", hex: "#C9D2DE", use: "Structure", share: "5%" },
      { name: "Soft White", hex: "#F3F6FB", use: "Type", share: "4%" },
      { name: "Stellar Amber", hex: "#F2B462", use: "Signal", share: "3% at most" },
    ],
    type: [
      { name: "Archivo Expanded", role: "Display" },
      { name: "Instrument Serif", role: "Editorial moments" },
      { name: "Geist", role: "Interface" },
      { name: "Geist Mono", role: "Labels and data" },
    ],
    principles: [
      {
        title: "One Sun",
        text: "A single warm key light, low and from the upper left, lights every planet, satellite and glass highlight, so the 3D and the interface always agree. Blue lives in the atmosphere; amber appears only where the Sun does.",
      },
      {
        title: "Smoked glass",
        text: "Panels are dark glass lit from above, with a gradient hairline edge. They frame the photography without competing with it.",
      },
      {
        title: "Motion without bounce",
        text: "Everything decelerates like a heavy object in zero gravity: no bounce and no overshoot. Three curves cover the film: cinematic for entrances, glide for camera and scene travel, reveal for circular wipes.",
      },
      {
        title: "Honest labelling",
        text: "Anything illustrative or simulated carries a tag on screen, so a concept never passes for real data.",
      },
    ],
  },
  exploration: [
    {
      image: orbitBoard("board-direction.webp", "ORBIT creative-direction board: the tagline 'Explore Beyond what you know', a lighting principle and six colour swatches with their share of the frame"),
      title: "Creative direction",
      text: "The first board fixed the tagline, the lighting rule and the palette, with each colour’s target share of the frame.",
    },
    {
      image: orbitBoard("board-system.webp", "ORBIT design-system board: typography, glass materials and components, easing curves, timings and the planet-and-orbit mark"),
      title: "Design system",
      text: "The second board set four typefaces, the glass materials, the chips and buttons, the easing curves and the timings, so every scene draws from one system.",
    },
    {
      image: orbitBoard("board-storyboard.webp", "ORBIT Phase 1 storyboard: nine planned scenes over 82 seconds, with camera notes and a timeline"),
      title: "The first storyboard (the plan)",
      text: "This is the Phase 1 plan: nine scenes over 82 seconds. The finished film runs 90 seconds in eight scenes, listed below.",
    },
  ],
  interfaces: [
    { image: orbitShot("opening-earth.webp", "ORBIT opening: the tagline 'Explore Beyond what you know' over a photographic Earth with a sunrise on the limb"), title: "Opening", text: "The mark draws itself in the dark, then the camera falls toward a photographic Earth as the Sun crests the limb." },
    { image: orbitShot("home.webp", "ORBIT home screen: a photographic Earth behind a glass interface with exploration stats, a featured discovery, an upcoming mission and featured planets"), title: "Home", text: "Navigation, exploration stats, a featured discovery, an upcoming mission and featured planets, laid on glass over the Earth." },
    { image: orbitShot("solar-system.webp", "ORBIT solar system explorer: the Sun and eight planets on drawn orbits with a planet index and a distance ruler"), title: "Solar system", text: "Eight worlds on drawn orbits, a planet index and a logarithmic distance ruler." },
    { image: orbitShot("solar-system-saturn.webp", "ORBIT solar system explorer with Saturn selected: targeting reticle and a panel of facts"), title: "Selecting a planet", text: "Select a world and the camera flies to it, with a targeting reticle and a facts panel." },
    { image: orbitShot("solar-system-jupiter.webp", "ORBIT solar system explorer with Jupiter selected: a targeting reticle, a planet index, a facts panel and a note that orbits are not to scale"), title: "Jupiter in the explorer", text: "The same explorer with Jupiter selected. A note on screen says orbits are not to scale and time is accelerated." },
    { image: orbitShot("planet-earth.webp", "ORBIT planet page for Earth with key facts and an atmosphere composition chart"), title: "Earth", text: "Key facts and an atmosphere composition chart." },
    { image: orbitShot("planet-mars.webp", "ORBIT planet page for Mars with key facts and a surface temperature range"), title: "Mars", text: "Key facts and a surface temperature range." },
    { image: orbitShot("planet-saturn.webp", "ORBIT planet page for Saturn with its rings casting a shadow on the globe, key facts and a ring-structure diagram"), title: "Saturn", text: "The rings cast a shadow on the globe, with key facts and a ring-structure diagram." },
    { image: orbitShot("planet-jupiter.webp", "ORBIT planet page for Jupiter with key facts and a surface gravity comparison"), title: "Jupiter", text: "Key facts and a surface gravity comparison." },
    { image: orbitShot("missions.webp", "ORBIT missions screen: a 3D spacecraft with callouts, mission cards, a launch countdown and a mission profile (illustrative mission)"), title: "Missions", text: "A procedurally modelled spacecraft with callouts, mission cards, a launch countdown and a mission profile. The missions are illustrative." },
    { image: orbitShot("satellite-tracking.webp", "ORBIT satellite tracking over a night-side Earth with orbit paths, a coverage footprint, telemetry and a ground-track map (simulated)"), title: "Satellite tracking", text: "Orbits over a night-side Earth with a coverage footprint, ground track and telemetry. The data is simulated and marked so." },
    { image: orbitShot("discoveries-pillars.webp", "ORBIT discoveries: an editorial spread with a Hubble image of the Pillars of Creation, facts and a thumbnail rail"), title: "Discoveries", text: "An editorial spread with Hubble photography, facts and a thumbnail rail." },
    { image: orbitShot("discoveries-whirlpool.webp", "ORBIT discoveries with the Whirlpool Galaxy selected: a Hubble image, an editorial headline, facts, a thumbnail rail and an illustrative 'you are here' galaxy render"), title: "Whirlpool Galaxy", text: "A second story in the discoveries spread, with an editorial headline, facts and an illustrative “you are here” render. In the film the stories change with a circular reveal." },
    { image: orbitShot("closing.webp", "ORBIT closing frame: the mark and the tagline 'Explore Beyond What You Know.' over the curve of the Earth"), title: "Closing", text: "The mark and the tagline over the curve of the Earth, before the credits and the fade to black." },
  ],
  scenes: [
    { time: "0:00–0:08", title: "Opening and Earth reveal", text: "The mark draws in a star field, then the camera approaches a photographic Earth as the Sun crests the limb." },
    { time: "0:08–0:20", title: "Home", text: "A circular reveal into the ORBIT home: navigation, hero, exploration stats and cards." },
    { time: "0:20–0:35", title: "Solar system", text: "Orbiting planets, the Sun, drawn-on orbits, a fly-to camera, a selection reticle and a log-distance ruler." },
    { time: "0:35–0:50", title: "Planets", text: "Earth, Mars, Saturn and Jupiter chapters, each with facts and one signature data visual." },
    { time: "0:50–1:02", title: "Missions", text: "A procedural spacecraft, mission cards, a launch countdown and a mission profile." },
    { time: "1:02–1:13", title: "Satellite tracking", text: "A night-side Earth, orbit shells, a live swarm, a footprint, a ground track and telemetry." },
    { time: "1:13–1:23", title: "Discoveries", text: "An editorial spread of deep-space photographs, most of them from Hubble, with circular-reveal story changes." },
    { time: "1:23–1:30", title: "Closing", text: "The mark redraws, the tagline lands, the credits roll and the film fades to black." },
  ],
  motion: [
    { title: "Designed first", text: "Three design boards, direction, system and storyboard, are the film’s first phase." },
    { title: "One scene at a time", text: "Each scene is a React composition authored at 1920×1080 and 60 fps, 5,400 frames in all, with the timing of every scene kept in one timeline file." },
    { title: "Every frame is a pure function", text: "Each frame depends only on its frame number. Stars use a seeded random generator, GSAP timelines are built paused and moved to the exact frame, and nothing reads the clock, so the film re-renders the same every time." },
    { title: "Seven designed transitions", text: "Circular reveals, depth pushes and a fade through black join the scenes." },
    { title: "A careful render", text: "Remotion renders lossless frames into a ProRes master, then FFmpeg encodes H.264 slowly for quality, with settings chosen to resist banding in dark gradients." },
    { title: "A score made in code", text: "The soundtrack is synthesised from code with no samples: a pad that changes chord with each scene, bells on interface moments and a whoosh and an impact on every transition, normalised to −16 LUFS." },
  ],
  techniques: [
    { title: "A custom planet shader", text: "Written in GLSL in linear light: Earth’s night-side city lights, drifting clouds, a tight ocean glint and a thin atmospheric limb. Saturn’s rings cast a shadow on the globe, and Saturn casts one back on the rings." },
    { title: "Circular reveals and depth pushes", text: "Scenes open with an expanding circle or a push in depth rather than a plain cut, using the same “reveal” curve." },
    { title: "Glass with a gradient hairline", text: "Panels are smoked glass lit from above, so the interface reads as part of the same world as the photographic planets." },
    { title: "Interaction, designed for the camera", text: "Selecting a planet, a fly-to camera, a targeting reticle, expanding fact panels and a story that changes with a wipe are all designed interactions, performed for the film." },
    { title: "Slow, weighted motion", text: "Timings run from 0.2 s for micro-interactions to 2 s for camera moves, and nothing bounces." },
  ],
  stack: [
    { label: "Film and motion", items: ["Remotion", "GSAP"] },
    { label: "Interface", items: ["React", "TypeScript"] },
    { label: "3D", items: ["Three.js", "GLSL shaders"] },
    { label: "Render and sound", items: ["FFmpeg", "Node.js (the score is synthesised in code)"] },
    { label: "Type", items: ["Archivo Expanded", "Instrument Serif", "Geist", "Geist Mono (all SIL OFL)"] },
  ],
  video: {
    src: "https://afnanramz-netizen.github.io/ORBIT/media/ORBIT-720p.mp4",
    poster: { src: projectImage("orbit", "film-poster.webp"), alt: "A frame from the ORBIT film: the mark over a photographic Earth", width: 1920, height: 1080 },
    watchUrl: "https://afnanramz-netizen.github.io/ORBIT/",
    specs: "90 s · 720p web copy · sound on. The full 1080p60 film can be downloaded from the project’s release page.",
    chapters: [
      { seconds: 0, label: "Opening" },
      { seconds: 8, label: "Home" },
      { seconds: 20, label: "Solar system" },
      { seconds: 35, label: "Planets" },
      { seconds: 50, label: "Missions" },
      { seconds: 62, label: "Tracking" },
      { seconds: 73, label: "Discoveries" },
      { seconds: 83, label: "Closing" },
    ],
  },
  learnings: [
    "One strong rule, a single Sun, made the 3D and the interface agree more than any amount of tweaking.",
    "A small motion language, three curves and a handful of timings, does more for a film’s feel than many effects.",
    "Making every frame deterministic costs effort up front and then makes the whole film safe to re-render.",
    "Labelling illustrative data on screen keeps a concept honest.",
  ],
};

/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* 05  LUMI                                                            */
/* ------------------------------------------------------------------ */

/* Sources: LUMI's README and code, and your own brief for the film. No user research, users or results are recorded, so none are claimed. */
const lumi: ConceptCaseStudy = {
  kind: "concept",
  slug: "lumi",
  seoTitle: "LUMI: Travel App UI Concept and Product Film",
  metaDescription:
    "Case study by Afnan Ramz: LUMI, a UI/UX concept for a fictional premium travel app, as a 45-second product film built with Remotion and React. Not a real app.",
  techRoles: [
    { name: "Remotion 4", role: "Turns the React scenes into the film, and previews it while working." },
    { name: "React and TypeScript", role: "The six screens, built as components that every scene shares." },
    { name: "CSS 3D", role: "The phone itself, with depth and shadows, instead of a flat picture." },
    { name: "Chrome", role: "The browser that renders each frame." },
    { name: "FFmpeg", role: "Checks the finished files." },
    { name: "Node.js", role: "Generates the score and sound effects in code, and fetches the photographs with their credits." },
  ],
  planning: {
    summary:
      "LUMI started from a creative brief: a fictional luxury travel brand, six screens, a six-scene storyboard and the film’s format. Reference screenshots came with the brief and were used for art direction only.",
    items: [
      {
        title: "The storyboard as a timeline",
        text: "Six scenes with fixed times, from the brand intro at 0 seconds to the finale at 37.",
        record: "README, timeline",
      },
      {
        title: "One scripted journey",
        text: "Home, Explore, a destination, a hotel, a reservation and a confirmation, played as a single demonstration.",
        record: "README, src/data/demo.ts",
      },
      {
        title: "Photographs chosen with their licences",
        text: "The photographs come from Wikimedia Commons, each recorded with its author, licence and source. Five are CC BY and are credited beside every picture that shows them.",
        record: "CREDITS.md",
      },
    ],
    notDone: "This was a design brief, not a researched user problem: no interviews, surveys or user testing were carried out.",
  },
  challenges: [
    {
      problem: "The render tool’s own browser could not start on the development Mac.",
      solution: "The project falls back to the installed Google Chrome automatically.",
      record: "README, setup",
    },
    {
      problem: "Long renders could, very rarely, lose a frame: a phone screen that paints nothing.",
      solution: "The film is rendered in 5-second pieces and joined without loss. The result is scanned for such frames, and only the affected pieces are rendered again until the scan is clean.",
      record: "README, rendering",
    },
    {
      problem: "Full-size photographs on every screen made 4K renders drop a phone’s screen now and then.",
      solution: "The phone screens use 2000-pixel copies of the photographs. Only the opening scene uses the full-size file.",
      record: "README, replacing an image",
    },
  ],
  tagline: "The art of getting away.",
  // LUMI's own navy and champagne gold.
  theme: {
    atmosphere: "travel",
    accent: "#c6a875",
    glow: "rgb(198 168 117 / 0.16)",
    ground: "#0a121c",
  },
  honesty:
    "LUMI is a design concept for a fictional travel brand. There is no app to download, no account, and no real search or booking behind these screens. Names, prices, dates and the booking reference are sample content.",
  facts: [
    { label: "Type", value: "App design concept and motion film" },
    { label: "Screens", value: "Six, shown here at ten moments" },
    { label: "Film", value: "45 s, shown here without sound" },
    { label: "Status", value: "Complete concept, not a product" },
    { label: "My role", value: "Creative brief, direction and review" },
    { label: "Built with", value: "Remotion, React, TypeScript" },
  ],
  overview: [
    "LUMI is a premium travel app that does not exist, designed to be filmed. It follows one trip from start to finish: find a destination, open it, choose a hotel and a room, book it, and read the confirmation.",
    "The work was made as a 45-second product film rather than as software. The screens below are the film's own interfaces, drawn flat so you can look closely.",
  ],
  challenge: [
    "Design a coherent mobile travel app that feels like a luxury campaign, and present it as a polished product film.",
    "This was a design brief, not a researched user problem: no interviews, surveys or user testing were carried out.",
  ],
  objectives: [
    "A brand that feels luxurious, elegant, minimal and cinematic",
    "Real, consistent mobile interfaces, not flat pictures dropped into phones",
    "A six-scene story that runs from discovery to confirmation",
    "A film that does not look like a slideshow: a phone with depth, shadows and one moving camera",
  ],
  role: {
    summary: "I wrote the creative brief and direction and reviewed the results.",
    points: [
      "Set the fictional brand: its personality, tagline, colours and type direction.",
      "Specified the six screens, what each one holds, and the six-scene storyboard.",
      "The film is written in TypeScript and made with React and Remotion.",
    ],
  },
  features: [
    { title: "Home", text: "A greeting, destination search, a featured place, popular destinations, travel categories and curated hotels." },
    { title: "Explore", text: "Search with Beaches, Mountains, Cities and Experiences filters over large destination cards." },
    { title: "Destination", text: "A photograph, rating and description, travel highlights, weather and travel time, and a featured hotel." },
    { title: "Hotel", text: "A photo carousel, rating and nightly price, room categories and amenities." },
    { title: "Booking", text: "Dates, guests and room, with taxes and a total that follows the choices." },
    { title: "Confirmation", text: "A booking reference, the destination and a travel itinerary." },
  ],
  featuresNote: "Designed and animated for the film. None of it performs a real search, payment or booking.",
  process: [
    { title: "Brief", text: "A fictional luxury travel brand, the six screens, the storyboard and the film's format." },
    { title: "Brand system", text: "Six colours, a serif for editorial moments and a sans-serif for the interface." },
    { title: "Screens", text: "Each screen built as its own React component, sharing one set of parts." },
    { title: "Motion", text: "Every movement is calculated from the time in the film, so the preview and the 4K master match." },
    { title: "Render and check", text: "Rendered in sections, scanned for dropped frames and checked with FFmpeg." },
  ],
  storyboard: lumiStoryboard,
  screens: lumiScreens,
  direction: {
    palette: [
      { name: "Warm ivory", hex: "#F6F2EA", use: "App background" },
      { name: "Midnight navy", hex: "#101D2B", use: "Text, dark cards, the closing scenes" },
      { name: "Champagne gold", hex: "#C6A875", use: "Buttons, accents and the mark" },
      { name: "Soft sand", hex: "#DED2BD", use: "Soft surfaces and selections" },
      { name: "Charcoal", hex: "#222222", use: "In the brand, not used on these screens" },
      { name: "Pure white", hex: "#FFFFFF", use: "Cards" },
    ],
    type: [
      { name: "Cormorant Garamond", role: "Headings, prices and the wordmark" },
      { name: "Manrope", role: "Interface text" },
    ],
    principles: [
      { title: "Editorial first", text: "Large serif headings and generous space, like a travel magazine." },
      { title: "Real interfaces", text: "Screens built as working layouts, so type and spacing stay true at every size." },
      { title: "One continuous shot", text: "A single phone and camera path carry the middle four scenes without a cut." },
    ],
  },
  stack: [
    { label: "Film and motion", items: ["Remotion 4", "React", "TypeScript"] },
    { label: "Interface", items: ["Screens as React components", "CSS 3D phone", "Cormorant Garamond", "Manrope"] },
    { label: "Rendering and checks", items: ["Chrome", "FFmpeg", "Score and effects generated by code"] },
  ],
  deliverables: [
    "Six designed app screens",
    "The LUMI mark and wordmark",
    "A colour and type system",
    "A 45-second film, rendered at 4K 60 fps and 1080p",
    "A score and sound effects generated by code",
    "A closing-frame still",
  ],
  outcome:
    "A finished concept piece. It was never a product, so there are no users, clients or measured results to report.",
  coverNote: "The closing frame of the LUMI film.",
  video: lumiFilm,
  // Nothing about lessons learned is recorded, so none are written here.
  learnings: [],
};

export const caseStudies: Record<string, CaseStudy> = {
  aerotrack,
  autovera,
  sonora,
  orbit,
  lumi,
};

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies[slug];
}
