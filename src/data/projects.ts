/**
 * YOUR PROJECTS. The only place project information is written.
 * The showcase cards, the case-study pages and the marquee all read from here
 * (the long case-study text lives in src/data/case-studies.ts).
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
 *
 * THE SHOWCASE ON THE HOME PAGE
 *   `featured: true` gives a project a large full-width panel with its highlights.
 *   A picture with a short `label` (the last word of aerotrackShot(...) and friends)
 *   appears in the card's preview row; pictures without one stay in the marquee
 *   and the case study only. `links.liveNote` is one honest line under the live link.
 */

import { lumiCover, lumiCredits, lumiStrip } from "@/data/lumi";
import { projectImage } from "@/lib/utils";
import type { ImageAsset, Project } from "@/types";

/** 16:10 screenshot of AUTOVÉRA's live site. All are 1600 x 1000. */
function autoveraShot(file: string, alt: string, label?: string): ImageAsset {
  return { src: projectImage("autovera", file), alt, width: 1600, height: 1000, label };
}

/** 16:10 screenshot of AeroTrack's live site. All are 1600 x 1000. */
function aerotrackShot(file: string, alt: string, label?: string): ImageAsset {
  return { src: projectImage("aerotrack", file), alt, width: 1600, height: 1000, label };
}

/** A picture of SONORA's public pages, captured signed out from its live site. All are 1600 x 1000. */
function sonoraShot(file: string, alt: string, label?: string): ImageAsset {
  return { src: projectImage("sonora", file), alt, width: 1600, height: 1000, label };
}

/** 16:10 crop of a frame from the ORBIT film. All are 1600 x 1000. */
function orbitShot(file: string, alt: string, label?: string): ImageAsset {
  return { src: projectImage("orbit", file), alt, width: 1600, height: 1000, label };
}

export const projects: Project[] = [
  {
    slug: "aerotrack",
    title: "AeroTrack",
    category: "Flight Tracking Platform",
    featured: true,
    description:
      "A flight-tracking platform designed to bring aviation information, aircraft movements and flight insights into one interactive experience.",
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
    links: {
      live: "https://aerotrack-sn7t.onrender.com",
      liveNote: "Runs on a free hosting plan, so the first visit can be slow to wake.",
    },
    images: {
      cover: aerotrackShot("home.webp", "AeroTrack's live 3D globe showing thousands of tracked aircraft worldwide", "Live globe"),
      gallery: [
        aerotrackShot(
          "aircraft-detail.webp",
          "AeroTrack flight detail panel showing an aircraft's photo, route and live instrument readouts",
          "Flight panel",
        ),
        aerotrackShot(
          "airports.webp",
          "AeroTrack Airports page with Frankfurt Airport selected, showing nearby live traffic",
          "Airports",
        ),
        aerotrackShot(
          "statistics.webp",
          "AeroTrack Statistics dashboard with live worldwide traffic counts and charts",
          "Statistics",
        ),
      ],
    },
    placeholder: "radar",
  },
  {
    slug: "autovera",
    title: "AUTOVÉRA",
    category: "Luxury Automotive Marketplace",
    featured: true,
    description:
      "A luxury automotive marketplace combining premium vehicle discovery, immersive presentation and modern digital commerce. All vehicles, prices and specifications are demo content.",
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
        "Home",
      ),
      gallery: [
        autoveraShot(
          "3d-explorer.webp",
          "AUTOVÉRA 3D explorer showing a car in real-time 3D with preset camera views",
          "3D explorer",
        ),
        autoveraShot(
          "inventory.webp",
          "AUTOVÉRA Explore Cars page with search, filters and sorting over demo listings",
        ),
        autoveraShot(
          "3d-configurator.webp",
          "AUTOVÉRA 3D configurator that repaints the car live: paint colour and finish, wheel colour and interior",
          "Configurator",
        ),
        autoveraShot(
          "featured-collection.webp",
          "AUTOVÉRA home page showing five featured cars with demonstration prices",
        ),
        autoveraShot(
          "car-page.webp",
          "An AUTOVÉRA car page with a photo gallery, key figures and a test-drive request button",
          "Car page",
        ),
        autoveraShot(
          "compare-radar.webp",
          "AUTOVÉRA compare page with a radar chart of three cars",
          "Compare",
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
    // The 3D models in the pictures that only the case study shows (its 3D compare picture).
    caseStudyCredits: [
      {
        work: "Ferrari 488GTB 2015",
        author: "Jayakrishnan Marath",
        sourceUrl: "https://sketchfab.com/3d-models/ferrari-488gtb-2015-f523b51c1c4a4a8d8b04773aa54efde9",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        modified: true,
      },
      {
        work: "AMG Merc GT",
        author: "KrystofKlestil",
        sourceUrl: "https://sketchfab.com/3d-models/amg-merc-gt-a100d545462848549dfb707764e697a4",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
        modified: true,
      },
    ],
  },
  {
    slug: "sonora",
    title: "SONORA",
    category: "Social Music Platform",
    description:
      "A collaborative music platform where people can create listening rooms, share music, connect with friends and build playlists together. Its 3D home page is open to visit; the app behind it is still in development.",
    highlights: [
      "A 3D home page travelled by scrolling, live on the public site",
      "Accounts and profiles, seen working live",
      "Listening rooms with a shared queue (Spotify and YouTube)",
      "Voice chat and screen sharing, seen working in a two-person test",
      "Playlists, messaging, achievements and a social feed (built, not yet used by a second real person)",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "Motion",
      "Three.js",
      "WebRTC",
    ],
    status: "in-development",
    links: {
      live: "https://sonora-qyc5.vercel.app",
      liveLabel: "Visit the public site",
      liveNote: "Early access: the public pages are open, but a visitor cannot yet confirm a new account.",
    },
    images: {
      // SONORA's public pages (no sign-in needed), captured from the live site on 17 December 2026.
      // Its signed-in screens are not captured yet.
      // The cover has its own file name on purpose: optimised pictures are cached for 30 days by name
      // (next.config.ts), so a new picture saved over home.webp would keep showing the old one.
      // The pictures with a label make the row of small previews on the card, as on the other projects.
      cover: {
        src: projectImage("sonora", "home-universe.webp"),
        alt: "SONORA's home page: three example listening rooms drawn in 3D under the line 'Every room is a world', with the list of the journey's seven stations at the right edge",
        width: 1600,
        height: 1000,
        label: "Home",
      },
      // In the order of the home page's journey. All of them also join the home page's moving strip.
      gallery: [
        sonoraShot("journey-discover.webp", "The Discover station of SONORA's home page journey: tall panels showing cover art around a dark sphere on a round stage", "Discover"),
        sonoraShot("journey-friends.webp", "The Friends station of SONORA's home page journey: figures standing in a circle on a round stage", "Friends"),
        sonoraShot("journey-library.webp", "The Library station of SONORA's home page journey: curved shelves of records around a dark round floor"),
        sonoraShot("journey-listening.webp", "The Listening station of SONORA's home page journey: figures gathered around a glowing sphere inside a listening room", "Listening"),
        sonoraShot("journey-universe.webp", "The last station of SONORA's home page journey: the three rooms, Discover, Friends and Library seen together as one world"),
        sonoraShot("finale.webp", "The final scene of SONORA's home page switched on: rings turning around a sphere above a round stage with a power control", "Final scene"),
        sonoraShot("finale-off.webp", "The final scene of SONORA's home page switched off: a dark stage where only the power control is lit"),
      ],
    },
    placeholder: "waveform",
  },
  {
    slug: "orbit",
    title: "ORBIT",
    category: "Space Exploration Experience",
    description:
      "A premium space-exploration UI/UX and motion-design concept that explores how futuristic interfaces can communicate space missions, planetary discoveries and astronomical information through cinematic storytelling. A 90-second film, not an application.",
    highlights: [
      "Eight designed screens across 5,400 frames at 60 fps, with seven custom transitions",
      "Photographic Earth, Mars, Jupiter and Saturn lit by one Sun, including Saturn's ring shadows",
      "A glass-panel interface system with expanded display type and an editorial serif",
      "Original soundtrack synthesised in code and cut to the timeline",
    ],
    technologies: ["Remotion", "React", "TypeScript", "Three.js", "GSAP", "GLSL", "FFmpeg"],
    status: "live",
    links: {
      live: "https://afnanramz-netizen.github.io/ORBIT/",
      liveLabel: "Watch the film",
      repo: "https://github.com/afnanramz-netizen/ORBIT",
    },
    images: {
      cover: orbitShot(
        "home.webp",
        "ORBIT home screen: a photographic Earth behind a glass interface with exploration stats, a featured discovery, an upcoming mission and featured planets",
        "Home",
      ),
      gallery: [
        orbitShot("opening-earth.webp", "ORBIT opening: the tagline 'Explore Beyond what you know' over a photographic Earth with a sunrise on the limb"),
        orbitShot("solar-system.webp", "ORBIT solar system explorer: the Sun and eight planets on drawn orbits with a planet index and a distance ruler"),
        orbitShot("solar-system-saturn.webp", "ORBIT solar system explorer with Saturn selected: targeting reticle and a panel of facts"),
        orbitShot("planet-earth.webp", "ORBIT planet page for Earth with key facts and an atmosphere composition chart", "Earth"),
        orbitShot("planet-mars.webp", "ORBIT planet page for Mars with key facts and a surface temperature range", "Mars"),
        orbitShot("planet-saturn.webp", "ORBIT planet page for Saturn with its rings casting a shadow on the globe, key facts and a ring-structure diagram", "Saturn"),
        orbitShot("planet-jupiter.webp", "ORBIT planet page for Jupiter with key facts and a surface gravity comparison", "Jupiter"),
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
    slug: "lumi",
    title: "LUMI",
    category: "Premium Travel Experience",
    description:
      "A cinematic UI/UX concept for a fictional premium travel app: from discovering a destination to a confirmed booking, presented as a product film. A concept, not a working app.",
    highlights: [
      "Six designed screens: Home, Explore, Destination, Hotel, Booking and Confirmation",
      "A 45-second product film built in code",
      "Its own mark, colours and typography",
    ],
    technologies: ["Remotion", "React", "TypeScript", "CSS 3D"],
    status: "concept",
    // No live app exists. The film plays (silently) on the case study itself; the repository is deliberately not linked.
    links: { film: "/projects/lumi#film" },
    // `gallery` is what the moving strip shows: landscape pictures, so tall phone screens are never cropped.
    images: { cover: lumiCover, gallery: lumiStrip },
    placeholder: "radar",
    credits: lumiCredits,
  },
];

/**
 * Extra pictures for the scrolling marquee, on top of every project's own
 * screenshots. Empty for now. Files go in public/images/marquee/.
 */
export const marqueeImages: ImageAsset[] = [];
