import { MagneticButton } from "@/components/animations/MagneticButton";
import { CursorToggle } from "@/components/motion/CursorToggle";
import { Button } from "@/components/ui/Button";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { socialLinks } from "@/data/social-links";
import { COPYRIGHT_YEAR, NAV_LINKS, SECTION_IDS } from "@/lib/constants";

/**
 * Closing strip: wordmark, links, back to top, copyright and the image
 * credits that licences require (read from src/data/projects.ts).
 */
export function Footer() {
  const credits = projects.flatMap((project) =>
    [...(project.credits ?? []), ...(project.caseStudyCredits ?? [])].map((credit) => ({ project: project.title, credit })),
  );

  return (
    <footer className="relative z-10 overflow-hidden border-t border-line px-5 pb-10 pt-16 sm:px-8 md:px-12 md:pt-24 lg:px-16">
      <p
        aria-hidden="true"
        className="pointer-events-none select-none text-center text-[clamp(5rem,27vw,30rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_var(--stroke-faint)]"
      >
        {profile.brand}
      </p>

      <div className="relative mx-auto mt-10 flex max-w-[1500px] flex-col gap-10 md:mt-14 md:flex-row md:items-end md:justify-between">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-1 text-xs font-semibold uppercase tracking-label text-secondary">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <ScrollLink to={link.id} className="inline-block py-2 transition-colors hover:text-foreground">
                  {link.label}
                </ScrollLink>
              </li>
            ))}
            {socialLinks.map((link) => (
              <li key={link.url}>
                <MagneticButton strength={0.25} max={6}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="label"
                    data-cursor-label="OPEN"
                    className="group/social inline-flex items-center gap-2 py-2 transition-colors hover:text-foreground"
                  >
                    {link.label}
                    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 transition-transform duration-300 ease-out group-hover/social:-translate-y-0.5 group-hover/social:translate-x-0.5 group-hover/social:text-copper" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                    </svg>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </MagneticButton>
              </li>
            ))}
          </ul>
        </nav>
        <Button scrollTo={SECTION_IDS.home} variant="ghost">
          Back to top
        </Button>
      </div>

      <div className="relative mx-auto mt-12 flex max-w-[1500px] flex-col gap-3 border-t border-line pt-6 pr-16 text-[12px] leading-relaxed text-muted lg:pr-0">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p>
            © {COPYRIGHT_YEAR} {profile.name}. Designed and built by {profile.brand}.
          </p>
          <CursorToggle />
        </div>
        {credits.map(({ project, credit }) => (
          <p key={`${project}-${credit.work}`}>
            {project} image credits: {credit.kind ?? "3D model"} “{credit.work}” by {credit.author} (
            <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-secondary">
              {credit.license}
            </a>
            {credit.modified ? ", modified" : ""}),{" "}
            <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-secondary">
              source
            </a>
            .
          </p>
        ))}
      </div>
    </footer>
  );
}
