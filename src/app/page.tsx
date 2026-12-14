import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CinematicBackdrop } from "@/components/scene/CinematicBackdrop";
import { SectionIndicator } from "@/components/scene/SectionIndicator";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectMarquee } from "@/components/sections/ProjectMarquee";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";

/**
 * The single-page portfolio. It only arranges the sections, in order; all
 * words and pictures come from src/data/.
 */
export default function Home() {
  return (
    <>
      <SmoothScroll />
      {/* fixed cinematic layer behind everything; the page sits above it (z-10) */}
      <CinematicBackdrop />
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
