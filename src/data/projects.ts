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
