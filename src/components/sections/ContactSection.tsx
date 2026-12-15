import { FadeIn } from "@/components/animations/FadeIn";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { CopyEmail } from "@/components/motion/CopyEmail";
import { WordReveal } from "@/components/motion/WordReveal";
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

        <WordReveal
          as="p"
          delay={0.15}
          text="Have an idea, a project, or an interesting challenge? I’d love to hear about it."
          className="mt-8 block max-w-xl text-lg font-light leading-relaxed text-secondary md:mt-10 md:text-xl"
        />

        <FadeIn delay={0.3} className="mt-12 flex flex-col items-center gap-8 md:mt-14">
          {contactEmail ? (
            <>
              <Button href={`mailto:${contactEmail}`} size="lg">
                Contact Me
              </Button>
              <div className="flex flex-col items-center gap-5">
                <a
                  id="contact-email"
                  href={`mailto:${contactEmail}`}
                  className="text-xl font-light text-foreground underline decoration-[var(--copper-line)] underline-offset-8 transition-colors hover:decoration-copper md:text-3xl"
                >
                  {contactEmail}
                </a>
                <CopyEmail email={contactEmail} />
              </div>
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
                  <MagneticButton strength={0.3} max={8}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="label"
                      data-cursor-label="OPEN"
                      className="group/social glass inline-flex h-11 items-center gap-3 rounded-full px-6 text-xs font-bold uppercase tracking-[0.18em] text-secondary transition-[color,border-color,transform] duration-300 hover:border-copper/60 hover:text-foreground active:scale-[0.97]"
                    >
                      {link.label}
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 transition-transform duration-300 ease-out group-hover/social:-translate-y-0.5 group-hover/social:translate-x-0.5 group-hover/social:rotate-12 group-hover/social:text-copper" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                      </svg>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </MagneticButton>
                </li>
              ))}
            </ul>
          )}
        </FadeIn>
      </SectionStage>
    </section>
  );
}
