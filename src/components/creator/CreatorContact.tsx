import { ContactButton } from "@/components/creator/ContactButton";
import { FadeIn } from "@/components/creator/FadeIn";
import { LiveProjectButton } from "@/components/creator/LiveProjectButton";

/** Contact: the site's own contact details in the new look. The email opens the visitor's mail program. */
export function CreatorContact({ line, email, links }: { line: string; email: string; links: { label: string; url: string }[] }) {
  return (
    <section id="contact" className="flex flex-col items-center gap-10 px-5 py-24 text-center sm:px-8 sm:py-28 md:gap-14 md:px-10 md:py-36">
      <FadeIn delay={0} y={40}>
        <h2 className="hero-heading font-black uppercase leading-none tracking-tight" style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}>
          Contact
        </h2>
      </FadeIn>
      <FadeIn delay={0.1} y={20}>
        <p className="max-w-[560px] font-light uppercase leading-snug tracking-wide text-[#D7E2EA]" style={{ fontSize: "clamp(0.9rem, 1.6vw, 1.35rem)" }}>
          {line}
        </p>
      </FadeIn>
      <FadeIn delay={0.2} y={20} className="flex flex-wrap items-center justify-center gap-4">
        <ContactButton href={`mailto:${email}`}>Email Me</ContactButton>
        {links.map((link) => (
          <LiveProjectButton key={link.url} href={link.url} label={`${link.label} (opens in a new tab)`}>
            {link.label}
          </LiveProjectButton>
        ))}
      </FadeIn>
    </section>
  );
}
