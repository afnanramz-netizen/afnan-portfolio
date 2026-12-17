import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { BackgroundLab } from "@/components/backdrops/BackgroundLab";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SectionIndicator } from "@/components/scene/SectionIndicator";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectMarquee } from "@/components/sections/ProjectMarquee";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";

/**
 * A PRIVATE COMPARISON of backgrounds (Stage 04 review): the home page's own sections, from the portrait screen
 * down, over one of three backgrounds that the switch in the corner changes.
 *   A  bare Obsidian with soft Garnet wall-washes
 *   B  the real-time 3D hall. Chosen on 2026-12-16; this is what the home page now has.
 *   C  a hybrid: depth painted with flat layers, no 3D engine
 * Open a chosen option directly with ?bg=a, ?bg=b or ?bg=c.
 *
 * The jet-engine landing is left out on purpose: it covers the whole screen and has its own background, so no
 * option shows behind it. Nothing on this page changes the real home page.
 *
 * Hidden like /design-system: nothing links to it, it is not in the sitemap, search engines are told not to list
 * it, and on the published site the address is an ordinary "not found" page. The header's links lead to the real
 * home page.
 */
export const metadata: Metadata = {
  title: "Background options (private preview)",
  robots: { index: false, follow: false },
  alternates: { canonical: "/background-preview" },
};

export default function BackgroundPreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <>
      <SmoothScroll />
      <BackgroundLab />
      <Navbar />
      <SectionIndicator />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        <HeroSection />
        <ProjectMarquee />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
