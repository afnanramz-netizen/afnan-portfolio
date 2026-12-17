import Image from "next/image";
import { AnimatedText } from "@/components/creator/AnimatedText";
import { ContactButton } from "@/components/creator/ContactButton";
import { FadeIn } from "@/components/creator/FadeIn";

/**
 * Decorative 3D icons in the corners, placed and moved as the brief gives them: each slides in from its own side the
 * first time About comes on screen. All three are Afnan's own pictures (luxury-3d/frontend-restart/source/about-icons-afnan/),
 * cut out of their black backgrounds: rainbow-glass skull (top left, in place of the brief's moon), aeroplane (top right,
 * in place of its toy brick) and trading chart (bottom left, in place of its smiley). Each is sized to look about as big
 * as the picture it replaces (the skull is tall, so it is a little narrower; the aeroplane and chart are long and flat,
 * so a little wider).
 * The bottom-right corner is empty for now: the brief's cursor arrow (the template designer's picture, licence not
 * stated) was taken out before the site went public (Afnan, 2026-12-18: "Hide it for now, I will add another"). Its
 * place, for when his picture comes: bottom-[8%] right-[3%] w-[130px] sm:right-[6%] sm:w-[170px] md:right-[10%] md:w-[220px].
 * The class names are written out in full so Tailwind finds them.
 */
const CORNER_ICONS = [
  { src: "/images/about-icons/skull-glass.webp", width: 480, height: 564, at: "top-[4%] left-[1%] w-[110px] sm:left-[2%] sm:w-[150px] md:left-[4%] md:w-[190px]", sizes: "(min-width: 768px) 190px, (min-width: 640px) 150px, 110px", delay: 0.1, x: -80 },
  { src: "/images/about-icons/plane.webp", width: 480, height: 217, at: "top-[4%] right-[1%] w-[170px] sm:right-[2%] sm:w-[220px] md:right-[4%] md:w-[290px]", sizes: "(min-width: 768px) 290px, (min-width: 640px) 220px, 170px", delay: 0.15, x: 80 },
  { src: "/images/about-icons/chart.webp", width: 480, height: 452, at: "bottom-[8%] left-[3%] w-[130px] sm:left-[6%] sm:w-[170px] md:left-[10%] md:w-[230px]", sizes: "(min-width: 768px) 230px, (min-width: 640px) 170px, 130px", delay: 0.25, x: -80 },
] as const;

/**
 * About: the four corner icons, the heading, the avatar, the story (its letters brighten as it is scrolled through) and
 * the Contact button. As in the design the icons have open space of their own above the heading and below the button:
 * the section's top and bottom padding is a little more than the tallest icon at each screen size, so they never cover
 * the text (with the avatar, the content is taller than in the design, so the corners alone would land on the heading).
 */
export function CreatorAbout({ story, avatar }: { story: string; avatar: { src: string; alt: string; width: number; height: number } }) {
  return (
    <section id="about" className="relative flex min-h-screen items-center justify-center px-5 pt-[220px] pb-[270px] sm:px-8 sm:pt-[275px] sm:pb-[310px] md:px-10 md:pt-[345px] md:pb-[370px]">
      {CORNER_ICONS.map((icon) => (
        <FadeIn key={icon.src} delay={icon.delay} duration={0.9} x={icon.x} y={0} className={`pointer-events-none absolute select-none ${icon.at}`}>
          <Image src={icon.src} alt="" aria-hidden="true" draggable={false} width={icon.width} height={icon.height} sizes={icon.sizes} className="h-auto w-full" />
        </FadeIn>
      ))}
      <div className="flex flex-col items-center gap-16 sm:gap-20 md:gap-24">
        <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <FadeIn delay={0} y={40}>
            <h2 className="hero-heading text-center font-black uppercase leading-none tracking-tight" style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}>
              About me
            </h2>
          </FadeIn>
          <FadeIn delay={0.1} y={30}>
            <Image
              src={avatar.src}
              alt={avatar.alt}
              width={avatar.width}
              height={avatar.height}
              sizes="(min-width: 768px) 220px, 170px"
              className="h-auto w-[170px] md:w-[220px]"
              style={{ WebkitMaskImage: "linear-gradient(to bottom, #000 72%, transparent 98%)", maskImage: "linear-gradient(to bottom, #000 72%, transparent 98%)" }}
            />
          </FadeIn>
          <AnimatedText text={story} className="max-w-[640px] text-center font-medium leading-relaxed text-[#D7E2EA]" style={{ fontSize: "clamp(1rem, 2vw, 1.35rem)" }} />
        </div>
        <ContactButton />
      </div>
    </section>
  );
}
