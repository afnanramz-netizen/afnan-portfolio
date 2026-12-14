import { FadeIn } from "@/components/animations/FadeIn";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { Button } from "@/components/ui/Button";
import { SectionBackdrop } from "@/components/scene/SectionBackdrop";
import { SectionStage } from "@/components/scene/SectionStage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contactEmail, socialLinks } from "@/data/social-links";
import { SECTION_IDS } from "@/lib/constants";

/**
 * The closing call to action. The email and social links come from
 * src/data/social-links.ts and appear only when they have a value.
 */
export function ContactSection() {
  return (
    <section
      id={SECTION_IDS.contact}
      className="relative isolate overflow-hidden px-5 py-32 sm:px-8 md:px-12 md:py-48 lg:px-16"
    >
      <SectionBackdrop variant="wash" tone="violet" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[60%] w-[min(90vw,64rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-[150px]"
      />

      <SectionStage className="mx-auto flex max-w-[1500px] flex-col items-center text-center">
        <SectionHeading eyebrow="Contact" align="center">
          Let’s build something.
        </SectionHeading>

        <FadeIn delay={0.15}>
          <p className="mt-8 max-w-xl text-lg font-light leading-relaxed text-secondary md:mt-10 md:text-xl">
            Have an idea, a project, or an interesting challenge? I’d love to hear about it.
          </p>
        </FadeIn>

        <FadeIn delay={0.3} className="mt-12 flex flex-col items-center gap-8 md:mt-14">
          {contactEmail ? (
            <>
              <MagneticButton>
                <Button href={`mailto:${contactEmail}`} size="lg">
                  Contact Me
                </Button>
              </MagneticButton>
              <a
                href={`mailto:${contactEmail}`}
                className="text-xl font-light text-foreground underline decoration-accent/50 underline-offset-8 transition-colors hover:decoration-accent md:text-3xl"
              >
                {contactEmail}
              </a>
            </>
          ) : (
            <>
              <Button disabled size="lg">
                Contact Me
              </Button>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
                Contact details coming soon
              </p>
            </>
          )}

          {socialLinks.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-3" aria-label="Social profiles">
              {socialLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass inline-flex h-11 items-center rounded-full px-6 text-xs font-bold uppercase tracking-[0.18em] text-secondary transition-colors hover:border-white/30 hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </FadeIn>
      </SectionStage>
    </section>
  );
}
