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
 * ABOUT "ROLE": the role text below says plainly that these projects were
 * built together with an AI coding assistant. It is the honest version of the
 * story. Read it and change it if it is not how you want to say it.
 */

import { lumiFilm, lumiScreens, lumiStoryboard } from "@/data/lumi";
import { projectImage } from "@/lib/utils";
import type { ImageAsset } from "@/types";
import type { CaseStudy, ConceptCaseStudy, FilmCaseStudy, SoftwareCaseStudy } from "@/types/case-study";

const AI_ROLE_NOTE =
  "The code was written with Claude Code, an AI coding assistant, working from my briefs and under my review.";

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
    summary: `I set the direction, reviewed each build and tested it in the browser. ${AI_ROLE_NOTE}`,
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
      text: "The OpenSky credentials are read in exactly one server-only file. Only a public Mapbox token reaches the browser. Saved flights and preferences live in Supabase tables with row-level security, so each person can only read and write their own rows, and the service-role key is not used anywhere.",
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
    summary: `I set the brief for each phase, reviewed the results and approved them. ${AI_ROLE_NOTE}`,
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
    { title: "Vehicle pages", text: "A photo gallery, key figures and a test-drive booking.", status: "built" },
    { title: "3D explorer", text: "A car in real-time 3D with preset camera views.", status: "built" },
    { title: "3D configurator", text: "Repaints the car live: colour, finish, wheels and interior, with a share link and photo mode.", status: "built" },
    { title: "Virtual showroom", text: "A 3D showroom: go up to each car on its platform, then inspect it or change its colours.", status: "built" },
    { title: "Car finder", text: "Five questions and an explained shortlist of up to five cars.", status: "built" },
    { title: "Compare", text: "Up to three cars side by side, with a radar chart and a shared 3D camera.", status: "built" },
    { title: "Accounts and dashboard", text: "Customer sign-up, sign-in and an account area.", status: "built" },
    { title: "Admin Command Center", text: "An administrator’s area for the vehicles, bookings, customers and enquiries.", status: "built" },
  ],
  featuresNote:
    "Every vehicle, price and specification is demonstration content. No real sales happen. One 3D model is a stand-in, and the page for that car says so.",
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
    "A car page with a gallery, key figures and a test-drive booking.",
    "The compare page with a radar chart of three cars.",
    "The car finder, the first of five questions.",
    "The finder’s results: a shortlist with the reasons each car fits.",
  ],
  outcomes: [
    "The site is live and public.",
    "At the audit, every public page answered as intended, every public page had one main heading, and a signed-out visitor was sent to sign-in from the account and admin areas.",
    "A set of automated checks tests every form’s rules, the car finder against every set of answers, the compare chart and the database security rules.",
    "The cars in the pictures include a 3D model that needs a credit (CC BY 4.0), which stays visible on this site.",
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
    { label: "Live link", value: "Not shared yet" },
  ],
  overview: [
    "SONORA is a real-time social platform where friends meet in shared listening rooms: music, voice chat, screen sharing and messaging, on top of accounts, profiles and a social layer.",
    "It is still in development, so this page is deliberate about three things: what is built and was seen working live, what is built but has not yet been used by a second real person, and what is only planned.",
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
    summary: `I wrote the brief for every phase, tested features live with another person where I could, and approved each phase. ${AI_ROLE_NOTE}`,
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
      title: "Tested, with the limits written down",
      text: "About 2,700 automated tests ran at the end of the social phase, including database tests that run the real migrations in an in-memory Postgres with several fake accounts. Each phase report states exactly what was only tested that way.",
    },
  ],
  features: [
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
    { title: "Hardening and launch", text: "The final phase of the plan, including real phone and relay-server tests. Not started.", status: "planned" },
  ],
  featuresNote:
    "“Built” means written and tested on a developer machine, with fake accounts in an in-memory database. The social features in particular have not yet been used by a second real person. Some cards in the app, such as friends online and recommended rooms on the home page, still show sample data and are marked that way.",
  stack: [
    { label: "Framework", items: ["Next.js (App Router)", "React", "TypeScript (strict)"] },
    { label: "Interface", items: ["Tailwind CSS", "Motion", "Lucide icons"] },
    { label: "3D", items: ["Three.js", "React Three Fiber", "Drei"] },
    { label: "Backend", items: ["Supabase (authentication, Postgres, storage, Realtime)", "WebRTC for voice and screen sharing"] },
    { label: "Quality", items: ["Zod", "Vitest", "Database tests in an in-memory Postgres"] },
    { label: "Hosting", items: ["Vercel"] },
  ],
  galleryCaptions: ["The public home page: three example listening rooms drawn in 3D."],
  galleryPlaceholder:
    "Screenshots are not on this page yet. SONORA’s signed-in screens need an account, so I have not captured any I can share. I would rather show an empty frame than an invented one.",
  outcomes: [
    "The core platform is built: accounts, rooms with music, voice, screen sharing and messaging, and a social layer.",
    "Voice chat and screen sharing were each seen working in a live two-person test.",
    "No second real person has yet used the social features, so they are labelled “built”, not “checked”.",
    "It is not launched. The hardening and launch phase has not been started.",
  ],
  learnings: [
    "Never call a feature done until it has been seen working, and write down exactly how it was tested.",
    "Letting the database own the rules makes a real-time, multi-person app much easier to keep safe.",
    "Honest empty states, with no sample data pretending to be activity, are part of the design.",
  ],
};

/* ------------------------------------------------------------------ */
/* 04  ORBIT                                                           */
/* ------------------------------------------------------------------ */

const orbit: FilmCaseStudy = {
  kind: "film",
  slug: "orbit",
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
    summary: `I set the creative direction and reviewed every scene. ${AI_ROLE_NOTE}`,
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
    { time: "1:13–1:23", title: "Discoveries", text: "An editorial spread of Hubble imagery with circular-reveal story changes." },
    { time: "1:23–1:30", title: "Closing", text: "The mark redraws, the tagline lands, the credits roll and the film fades to black." },
  ],
  motion: [
    { title: "Designed first", text: "Three design boards, direction, system and storyboard, were made before any scene was built." },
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
      "The design and code were produced with Claude Code, an AI coding assistant, working from my brief.",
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
