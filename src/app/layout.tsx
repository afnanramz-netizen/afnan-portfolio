import type { Metadata, Viewport } from "next";
import { PALETTE } from "@/lib/design/palette";
import { Manrope } from "next/font/google";
import { OldPageExtras } from "@/components/layout/OldPageExtras";
import { profile } from "@/data/profile";
import { SITE } from "@/lib/constants";
import { kanit } from "@/lib/creator/fonts";
import { displaySerif } from "@/lib/design/fonts";
import { ROLE } from "@/lib/seo";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const pageTitle = `${SITE.name} | ${ROLE}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: pageTitle,
    template: `%s | ${SITE.name}`,
  },
  description: profile.siteDescription,
  // The same plain name as og:site_name and the structured data, so search engines read one site name, not two.
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  keywords: [
    SITE.name,
    "software engineer",
    "creative developer",
    "UI/UX",
    "3D web experiences",
    "portfolio",
    "Next.js",
    "React",
    "TypeScript",
    "Three.js",
  ],
  // The address search engines treat as the real one for this page.
  alternates: { canonical: "/" },
  // Only the real, published site may be indexed (see SITE.indexable).
  robots: SITE.indexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
    : { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
  // What WhatsApp, LinkedIn, X and others read to build a link preview. The
  // picture comes from app/opengraph-image.tsx and app/twitter-image.tsx.
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    locale: "en_US",
    title: pageTitle,
    description: profile.siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: profile.siteDescription,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: PALETTE.obsidian,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${displaySerif.variable} ${kanit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <OldPageExtras />
      </body>
    </html>
  );
}
