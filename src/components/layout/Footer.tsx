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
    (project.credits ?? []).map((credit) => ({ project: project.title, credit })),
  );

  return (
    <footer className="relative z-10 overflow-hidden border-t border-line px-5 pb-10 pt-16 sm:px-8 md:px-12 md:pt-24 lg:px-16">
      <p
        aria-hidden="true"
        className="pointer-events-none select-none text-center text-[clamp(5rem,27vw,30rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.09)]"
      >
        {profile.brand}
      </p>

      <div className="relative mx-auto mt-10 flex max-w-[1500px] flex-col gap-10 md:mt-14 md:flex-row md:items-end md:justify-between">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold uppercase tracking-[0.22em] text-secondary">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <ScrollLink to={link.id} className="transition-colors hover:text-foreground">
                  {link.label}
                </ScrollLink>
              </li>
            ))}
            {socialLinks.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Button scrollTo={SECTION_IDS.home} variant="ghost">
          Back to top
        </Button>
      </div>

      <div className="relative mx-auto mt-12 flex max-w-[1500px] flex-col gap-3 border-t border-line pt-6 text-[11px] leading-relaxed text-muted">
        <p>
          © {COPYRIGHT_YEAR} {profile.name}. Designed and built by {profile.brand}.
        </p>
        {credits.map(({ project, credit }) => (
          <p key={`${project}-${credit.work}`}>
            {project} image credits: {credit.kind ?? "3D model"} “{credit.work}” by {credit.author} (
            <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-secondary">
              {credit.license}
            </a>
            {credit.modified ? ", modified" : ""}),{" "}
            <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-secondary">
              source
            </a>
            .
          </p>
        ))}
      </div>
    </footer>
  );
}
