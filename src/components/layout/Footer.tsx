import { CursorToggle } from "@/components/motion/CursorToggle";
import { FooterLinks } from "@/components/layout/FooterLinks";
import { profile } from "@/data/profile";
import { COPYRIGHT_YEAR } from "@/lib/constants";

/**
 * Closing strip: wordmark, links, back to top and copyright. The image credits that licences require are in each
 * project's case study, under "Image & Asset Credits" (components/case-study/AssetCredits.tsx).
 */
export function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-line px-5 pb-10 pt-16 sm:px-8 md:px-12 md:pt-24 lg:px-16">
      <p
        aria-hidden="true"
        className="pointer-events-none select-none text-center text-[clamp(5rem,27vw,30rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_var(--stroke-faint)]"
      >
        {profile.brand}
      </p>

      <FooterLinks />

      <div className="relative mx-auto mt-12 flex max-w-[1500px] flex-col gap-3 border-t border-line pt-6 pr-16 text-[12px] leading-relaxed text-muted lg:pr-0">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p>
            © {COPYRIGHT_YEAR} {profile.name}. Designed and built by {profile.brand}.
          </p>
          <CursorToggle />
        </div>
      </div>
    </footer>
  );
}
