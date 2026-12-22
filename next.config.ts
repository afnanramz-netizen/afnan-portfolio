import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

/** Search engines may index only the real, published deployment (see SITE.indexable in src/lib/constants.ts). */
const indexable = process.env.VERCEL_ENV === "production" || process.env.ALLOW_INDEXING === "true";

/**
 * Content Security Policy: the browser may only load what this site actually
 * uses. Scripts and styles must come from the site itself (Next.js and Tailwind
 * need inline ones, so those are allowed), pictures from the site, and the ORBIT
 * film from the author's own GitHub Pages. Nothing can put the site in a frame.
 * Only applied to the real build: the development server needs looser rules.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self' https://afnanramz-netizen.github.io",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isProduction ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }] : []),
  ...(indexable ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // AVIF first (much smaller), WebP as the fallback. Optimised pictures are kept for 30 days:
    // when a picture changes, give it a new file name.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // The pictures in /public keep their names, so they are cached for a week
        // and may be shown from cache for a month while a fresh copy is fetched.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
    ];
  },
  async redirects() {
    return [
      // The first address the site had. It still answers with the whole site, so send it, and every page on it, to the
      // real address instead of leaving a second copy for search engines to compare. Only this exact host matches.
      {
        source: "/:path*",
        has: [{ type: "host", value: "afnan-portfolio-ten.vercel.app" }],
        destination: "https://www.afnanramz.com/:path*",
        permanent: true,
      },
      // Friendly addresses people may type; the site is one page with sections.
      { source: "/projects", destination: "/#projects", permanent: true },
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/skills", destination: "/#skills", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
