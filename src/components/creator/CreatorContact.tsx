import { ContactForm } from "@/components/creator/ContactForm";
import { FadeIn } from "@/components/creator/FadeIn";

/**
 * Contact, in the style Afnan picked (2026-12-18): a big friendly headline and line, then a form that emails him
 * (ContactForm.tsx and /api/contact), with a red vintage telephone (rendered in Blender for this site) under a comic
 * burst. The words are his own, after the reference's idea.
 */
export function CreatorContact({ email }: { email: string }) {
  return (
    <section id="contact" className="ccontact">
      <FadeIn delay={0} y={30}>
        <h2 className="ccontact__title">
          Coffee, Call, or Zoom?
          <br />
          Let&apos;s Talk!
        </h2>
      </FadeIn>
      <FadeIn delay={0.1} y={20}>
        <p className="ccontact__lede">Tell me what you&apos;re building, and let&apos;s make something people keep coming back to.</p>
      </FadeIn>
      <FadeIn delay={0.2} y={20} className="ccontact__body">
        <ContactForm email={email} />
      </FadeIn>
    </section>
  );
}
