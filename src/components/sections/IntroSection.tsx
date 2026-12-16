import { profile } from "@/data/profile";
import { isIntroEngineEnabled } from "@/lib/aerospace/flags";

/**
 * The first thing on the home page when the engine is switched on (see src/lib/aerospace/flags.ts, local testing only):
 * the interactive jet-engine story. It renders nothing when the switch is off, so the page is exactly what it always was.
 *
 * It also carries the page's one main heading, visually hidden: with the engine first, the four big scene captions
 * (level 2) would otherwise come before any level-1 heading. The Hero's own heading becomes level 2 in this mode.
 * The heading is in the page HTML even when JavaScript is off.
 */
export async function IntroSection() {
  if (!isIntroEngineEnabled()) return null;
  // loaded only when the switch is on, so the switched-off site does not carry any of the engine's code
  const { IntroEngine } = await import("@/components/sections/IntroEngine");
  return (
    <>
      <h1 className="sr-only">
        {profile.name}: {profile.title}
      </h1>
      <IntroEngine />
    </>
  );
}
