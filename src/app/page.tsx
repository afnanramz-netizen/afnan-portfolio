import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { JsonLd } from "@/components/seo/JsonLd";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CinematicBackdrop } from "@/components/scene/CinematicBackdrop";
import { SectionIndicator } from "@/components/scene/SectionIndicator";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { IntroSection } from "@/components/sections/IntroSection";
import { ProjectMarquee } from "@/components/sections/ProjectMarquee";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { profile } from "@/data/profile";
import { skillCategories } from "@/data/skills";
import { socialLinks } from "@/data/social-links";
import { isIntroEngineEnabled } from "@/lib/aerospace/flags";
import { SITE } from "@/lib/constants";
import { absoluteUrl, PERSON_ID, WEBSITE_ID } from "@/lib/seo";

/**
 * The single-page portfolio. It only arranges the sections, in order; all
 * words and pictures come from src/data/.
 */
export default function Home() {
  // with the engine intro above it, the Hero plays its entrance when it arrives on screen and its heading is level 2
  const afterIntro = isIntroEngineEnabled();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": WEBSITE_ID,
              url: SITE.url,
              name: `${SITE.name}: portfolio`,
              description: profile.siteDescription,
              inLanguage: "en",
              publisher: { "@id": PERSON_ID },
            },
            {
              "@type": "Person",
              "@id": PERSON_ID,
              name: SITE.name,
              url: SITE.url,
              image: absoluteUrl(profile.avatar.src),
              jobTitle: profile.title,
              description: profile.siteDescription,
              sameAs: socialLinks.map((link) => link.url),
              knowsAbout: skillCategories.flatMap((category) => category.skills),
            },
          ],
        }}
      />
      <SmoothScroll />
      {/* fixed cinematic layer behind everything; the page sits above it (z-10) */}
      <CinematicBackdrop />
      <Navbar />
      <SectionIndicator />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        <IntroSection />
        <HeroSection afterIntro={afterIntro} />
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
