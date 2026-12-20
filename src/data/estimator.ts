/**
 * THE PRE-FLIGHT CHECK's prices. Edit this file to change what the estimator on the home page offers.
 *
 * Prices and what is included are those of Afnan's Fiverr gigs (read 2026-12-20). The delivery times were chosen by
 * Afnan on 2026-12-21. Web apps have no fixed package: they are quoted after a chat.
 */

export type Package = { name: string; cabin: "Economy" | "Business" | "First"; price: number; time: string; includes: string[] };
export type Service = { id: "website" | "3d" | "figma" | "app"; label: string; hint: string; destination: string; packages: Package[] | null; packed: string[] };

export const SERVICES: Service[] = [
  {
    id: "website",
    label: "Website",
    hint: "Landing pages and business sites",
    destination: "Live website",
    packed: ["A design", "Text and photos", "A domain name"],
    packages: [
      { name: "Landing Page", cabin: "Economy", price: 150, time: "3–5 days", includes: ["1-page responsive landing page in Next.js", "Contact form", "Deployment"] },
      { name: "Business Website", cabin: "Business", price: 350, time: "1–2 weeks", includes: ["Up to 5 pages", "Smooth animations", "SEO setup", "Contact form and deployment"] },
      { name: "Premium Website", cabin: "First", price: 600, time: "2–4 weeks", includes: ["Up to 10 pages", "Advanced animations", "Supabase backend or CMS", "SEO and deployment"] },
    ],
  },
  {
    id: "3d",
    label: "3D website",
    hint: "Product viewers and scroll stories",
    destination: "3D experience",
    packed: ["3D models", "A design", "Text and photos"],
    packages: [
      { name: "3D Hero Section", cabin: "Economy", price: 200, time: "3–5 days", includes: ["One interactive 3D hero section with your model", "Motion", "Responsive layout"] },
      { name: "3D Landing Page", cabin: "Business", price: 450, time: "1–2 weeks", includes: ["1-page site with a 3D scene", "Scroll animations", "Up to 4 sections"] },
      { name: "Full 3D Website", cabin: "First", price: 800, time: "2–4 weeks", includes: ["Up to 5 pages", "3D product viewer", "Advanced scroll-driven story"] },
    ],
  },
  {
    id: "figma",
    label: "Figma to code",
    hint: "Your design, built exactly",
    destination: "Pixel-perfect site",
    packed: ["The Figma file", "Text and photos"],
    packages: [
      { name: "Single Page", cabin: "Economy", price: 100, time: "3–5 days", includes: ["1 Figma page built pixel-perfect in React or Next.js", "Fully responsive"] },
      { name: "Multi-Page Website", cabin: "Business", price: 250, time: "1–2 weeks", includes: ["Up to 5 pages", "Reusable components", "Smooth animations and deployment"] },
      { name: "Complete Website", cabin: "First", price: 450, time: "2–4 weeks", includes: ["Up to 10 pages", "Advanced animations", "CMS or Supabase setup and deployment"] },
    ],
  },
  {
    id: "app",
    label: "Web app",
    hint: "Logins, data and dashboards",
    destination: "Working app",
    packed: ["A design", "A list of features"],
    packages: null,
  },
];

/** The first line of the message "Book this flight" writes, and where the visitor carries on typing. */
export const PLAN_HEADING = "Hi Afnan, here's my pre-flight check:";
export const PLAN_PROMPT = "About my project: ";
/** The browser event that carries a plan from the estimator to the contact form. */
export const PLAN_EVENT = "preflight:book";
