import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { CustomCursor } from "@/components/animations/CustomCursor";
import { BackToTop } from "@/components/motion/BackToTop";
import { profile } from "@/data/profile";
import { SITE } from "@/lib/constants";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const pageTitle = `${profile.brand} | ${profile.title}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: pageTitle,
    template: `%s | ${profile.brand}`,
  },
  description: profile.siteDescription,
  // The address search engines treat as the real one for this page.
  alternates: { canonical: "/" },
  // What WhatsApp, Instagram, LinkedIn and others read to build a link preview.
  // There is no preview picture yet: add `images` here when you have one.
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.brand,
    title: pageTitle,
    description: profile.siteDescription,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <BackToTop />
        <CustomCursor />
      </body>
    </html>
  );
}
