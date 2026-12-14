/**
 * YOUR PROJECTS. The only place project information is written.
 * ProjectCard, ProjectStack and the marquee all read from here.
 * Order in this list = order on the site.
 *
 * HOW TO ADD A SCREENSHOT
 *   1. Put the real file in public/images/projects/<slug>/ (WebP or PNG, 16:10
 *      like 1600 x 1000 looks best).
 *   2. Add it below, using projectImage() for the path:
 *        cover: {
 *          src: projectImage("sonora", "home.webp"),
 *          alt: "SONORA home page",
 *          width: 1600,
 *          height: 1000,
 *        },
 *      The first picture you add as `cover` replaces the placeholder artwork
 *      on the card; `gallery` pictures appear in the scrolling marquee.
 *
 * HOW TO ADD A PROJECT LINK
 *   Put the real address in `links.live`. Until a link exists the "View
 *   Project" button is shown switched off with "Link coming soon". Never put
 *   in an address you have not checked.
 *
 * `highlights` lists only features that are really built.
 */

import { projectImage } from "@/lib/utils";
import type { ImageAsset, Project } from "@/types";

/** 16:10 screenshot of AUTOVÉRA's live site. All are 1600 x 1000. */
function autoveraShot(file: string, alt: string): ImageAsset {
  return { src: projectImage("autovera", file), alt, width: 1600, height: 1000 };
}

/** 16:10 screenshot of AeroTrack's live site. All are 1600 x 1000. */
function aerotrackShot(file: string, alt: string): ImageAsset {
  return { src: projectImage("aerotrack", file), alt, width: 1600, height: 1000 };
}

/** 16:10 crop of a frame from the ORBIT film. All are 1600 x 1000. */
function orbitShot(file: string, alt: string): ImageAsset {
  return { src: projectImage("orbit", file), alt, width: 1600, height: 1000 };
}

export const projects: Project[] = [
  {
    slug: "aerotrack",
    title: "AeroTrack",
    category: "Aviation Technology / Aircraft Tracking",
    description:
      "A real-time aircraft tracking experience for exploring live global flight activity: a 3D globe of every tracked aircraft, airport-level traffic lookups and per-flight detail, with aircraft photos and route information pulled from public aviation data.",
    highlights: [
      "Live 3D globe tracking thousands of aircraft worldwide",
      "Aircraft photo, route and flight instrument detail on click",
      "Airport lookup with nearby traffic, arrivals and departures",
      "Accounts with saved flights, watch alerts and proximity alerts",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Mapbox GL JS",
      "Supabase",
      "OpenSky API",
    ],
    status: "live",
    links: { live: "https://aerotrack-sn7t.onrender.com" },
    images: {
      cover: aerotrackShot("home.webp","AeroTrack's live 3D globe showing thousands of tracked aircraft worldwide"),
      gallery: [
        aerotrackShot(
          "aircraft-detail.webp",
          "AeroTrack flight detail panel showing an aircraft's photo, route and live instrument readouts",
        ),
        aerotrackShot(
          "airports.webp",
          "AeroTrack Airports page with Frankfurt Airport selected, showing nearby live traffic",
        ),
        aerotrackShot(
          "statistics.webp",
          "AeroTrack Statistics dashboard with live worldwide traffic counts and charts",
        ),
      ],
    },
    placeholder: "radar",
  },
  {
    slug: "autovera",
    title: "AUTOVÉRA",
    category: "Luxury Automotive Marketplace",
    description:
      "A premium automotive marketplace designed around luxury vehicles, cinematic presentation, and interactive 3D car experiences. All vehicles, prices and specifications are demo content.",
    highlights: [
      "Demo listings with search, filters and sorting",
      "Real-time 3D explorer and configurator",
      "Car finder quiz and side-by-side comparison",
      "Supabase accounts and database",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Three.js",
      "React Three Fiber",
      "GSAP",
      "Supabase",
    ],
    status: "live",
    links: { live: "https://autovera-murex.vercel.app" },
    images: {
      cover: autoveraShot(
        "home.webp",
        "AUTOVÉRA home page with a cinematic hero and a menu that reaches every feature",
      ),
      gallery: [
        autoveraShot(
          "3d-explorer.webp",
          "AUTOVÉRA 3D explorer showing a car in real-time 3D with preset camera views",
        ),
        autoveraShot(
          "inventory.webp",
          "AUTOVÉRA Explore Cars page with search, filters and sorting over demo listings",
        ),
        autoveraShot(
          "3d-configurator.webp",
          "AUTOVÉRA 3D configurator that repaints the car live: colour, finish, wheels and interior",
        ),
        autoveraShot(
          "featured-collection.webp",
          "AUTOVÉRA home page showing five featured cars with demonstration prices",
        ),
        autoveraShot(
          "car-page.webp",
          "An AUTOVÉRA car page with a photo gallery, key figures and a test-drive booking button",
        ),
        autoveraShot(
          "compare-radar.webp",
          "AUTOVÉRA compare page with a radar chart of three cars",
        ),
        autoveraShot(
          "car-finder.webp",
          "AUTOVÉRA car finder quiz, the first of five questions",
        ),
        autoveraShot(
          "car-finder-results.webp",
          "AUTOVÉRA car finder results: a shortlist with the reasons each car fits",
        ),
      ],
    },
    placeholder: "showroom",
    // Required by the licence of the 3D model that appears in the pictures.
    credits: [
      {
        work: "Lamborghini huracan",
        author: "jkazulyblanco",
        sourceUrl:
          "https://sketchfab.com/3d-models/lamborghini-huracan-dc5d8c922ada44cc87d4bd4f7d147929",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        modified: true,
      },
    ],
  },
  {
    slug: "orbit",
    title: "ORBIT",
    category: "Space Exploration / UI/UX Motion Film",
    description:
      "A 90-second cinematic film that designs a premium space-exploration product: a home screen, solar system explorer, planet pages, missions, satellite tracking and a discoveries editorial, set among photographic 3D worlds with an original score. The missions, satellite positions and counters in the film are illustrative and labelled as such. Built with Remotion, React, TypeScript, Three.js, GSAP, GLSL, FFmpeg and Node.js.",
    highlights: [
      "Eight designed screens across 5,400 frames at 60 fps, with seven custom transitions",
      "Photographic Earth, Mars, Jupiter and Saturn lit by one Sun, including Saturn's ring shadows",
      "A glass-panel interface system with expanded display type and an editorial serif",
      "Original soundtrack synthesised in code and cut to the timeline",
    ],
    technologies: ["Remotion", "React", "TypeScript", "Three.js", "GSAP", "GLSL", "FFmpeg", "Node.js"],
    status: "live",
    links: {
      live: "https://afnanramz-netizen.github.io/ORBIT/",
      repo: "https://github.com/afnanramz-netizen/ORBIT",
    },
    images: {
      cover: orbitShot(
        "home.webp",
        "ORBIT home screen: a photographic Earth behind a glass interface with exploration stats, a featured discovery, an upcoming mission and featured planets",
      ),
      gallery: [
        orbitShot("opening-earth.webp", "ORBIT opening: the tagline 'Explore Beyond what you know' over a photographic Earth with a sunrise on the limb"),
        orbitShot("solar-system.webp", "ORBIT solar system explorer: the Sun and eight planets on drawn orbits with a planet index and a distance ruler"),
        orbitShot("solar-system-saturn.webp", "ORBIT solar system explorer with Saturn selected: targeting reticle and a panel of facts"),
        orbitShot("planet-earth.webp", "ORBIT planet page for Earth with key facts and an atmosphere composition chart"),
        orbitShot("planet-mars.webp", "ORBIT planet page for Mars with key facts and a surface temperature range"),
        orbitShot("planet-saturn.webp", "ORBIT planet page for Saturn with its rings casting a shadow on the globe, key facts and a ring-structure diagram"),
        orbitShot("planet-jupiter.webp", "ORBIT planet page for Jupiter with key facts and a surface gravity comparison"),
        orbitShot("missions.webp", "ORBIT missions screen: a 3D spacecraft with callouts, mission cards, a launch countdown and a mission profile (illustrative mission)"),
        orbitShot("satellite-tracking.webp", "ORBIT satellite tracking over a night-side Earth with orbit paths, a coverage footprint, telemetry and a ground-track map (simulated)"),
        orbitShot("discoveries-pillars.webp", "ORBIT discoveries: an editorial spread with a Hubble image of the Pillars of Creation, facts and a thumbnail rail"),
      ],
    },
    placeholder: "radar",
    // Required by the licences of the imagery that appears in the film's pictures.
    credits: [
      {
        kind: "Textures",
        work: "Earth, Mars, Jupiter, Saturn and Neptune maps",
        author: "Solar System Scope",
        sourceUrl: "https://www.solarsystemscope.com/textures/",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        modified: true,
      },
      {
        kind: "Photograph",
        work: "Andromeda Galaxy (with h-alpha)",
        author: "Adam Evans",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Andromeda_Galaxy_(with_h-alpha).jpg",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        modified: true,
      },
    ],
  },
  {
    slug: "sonora",
    title: "SONORA",
    category: "Music Discovery / Social Listening",
    description:
      "A music discovery and listening platform concept focused on finding songs, organizing playlists, and creating a connected listening experience. Still in development.",
    highlights: [
      "Music search across Spotify and YouTube",
      "Library with liked songs and playlists",
      "Player bar and queue",
      "Accounts and profiles with Supabase",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "Motion",
      "Three.js",
    ],
    status: "in-development",
    links: {},
    images: { gallery: [] },
    placeholder: "waveform",
  },
];

/**
 * Extra pictures for the scrolling marquee, on top of every project's own
 * screenshots. Empty for now. Files go in public/images/marquee/.
 */
export const marqueeImages: ImageAsset[] = [];
