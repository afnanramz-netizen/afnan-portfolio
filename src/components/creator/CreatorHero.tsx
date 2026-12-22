import { ContactButton } from "@/components/creator/ContactButton";
import { FadeIn } from "@/components/creator/FadeIn";
import { LivingPortrait } from "@/components/creator/LivingPortrait";

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

/**
 * The hero: one full screen. A row of four links, the huge name, the living portrait in the middle,
 * and along the bottom a short line on the left and the Contact button on the right.
 */
export function CreatorHero({ name, line, identity }: { name: string; line: string; identity?: string }) {
  return (
    <section id="home" className="relative flex h-screen min-h-[560px] flex-col" style={{ overflowX: "clip" }}>
      {/* the menu: a gold number, the word in a silver shine that rolls up into champagne gold on hover, and a gold
          line sweeping under it (styles: .cnav in creator.css; Afnan asked for a less plain menu, 2026-12-18) */}
      <FadeIn as="nav" delay={0} y={-20} className="cnav relative z-20 flex justify-between px-6 pt-6 md:px-10 md:pt-8">
        {LINKS.map((link, i) => (
          <a key={link.href} href={link.href} className="cnav__link" aria-label={link.label}>
            <span className="cnav__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <span className="cnav__label" data-text={link.label}>
              <span>{link.label}</span>
            </span>
          </a>
        ))}
      </FadeIn>

      {/* the name is in front of the portrait (layer 15; the portrait is 10, the links and bottom row 20), so his hair
          never hides "AFNAN" on a big screen (Afnan, 2026-12-18). It takes no clicks: they go through to the portrait,
          so tapping the hair still changes the haircut. */}
      <div className="pointer-events-none relative z-[15] overflow-hidden">
        <FadeIn delay={0.15} y={40}>
          {/* its size is set in creator.css */}
          <h1 className="hero-heading mt-6 w-full whitespace-nowrap text-center font-black uppercase leading-none tracking-tight sm:mt-4 md:-mt-5">
            {/* data-portrait-cig: pointing at these letters puts the portrait's cigarette in (lib/creator/living-portrait.ts).
                It measures everything inside the element it finds, so it sits on the visible words only, not on the
                hidden text below. */}
            <span data-portrait-cig>Hi, i&apos;m {name}</span>
            {/* the full name and role, for screen readers and search engines (the heading looks exactly as before) */}
            {identity ? <span className="sr-only">: {identity}</span> : null}
          </h1>
        </FadeIn>
      </div>

      <div className="relative z-20 mt-auto flex items-end justify-between px-6 pb-7 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn delay={0.35} y={20}>
          <p className="max-w-[160px] font-light uppercase leading-snug tracking-wide text-[#D7E2EA] sm:max-w-[220px] md:max-w-[260px]" style={{ fontSize: "clamp(0.75rem, 1.4vw, 1.5rem)" }}>
            {/* data-portrait-gum: a click or tap makes the portrait blow a bubble (lib/creator/living-portrait.ts) */}
            <button type="button" data-portrait-gum className="cursor-pointer text-left uppercase transition-opacity duration-200 hover:opacity-70">
              {line}
            </button>
          </p>
        </FadeIn>
        <FadeIn delay={0.5} y={20}>
          <ContactButton />
        </FadeIn>
      </div>

      <LivingPortrait />
    </section>
  );
}
