/**
 * The engine experience is built but NOT live. Nothing on the public site imports it.
 *
 * The private test view (/aerospace-test) answers only when BOTH of these hold:
 *   1. the site is not running on Vercel at all (no VERCEL / VERCEL_ENV variable), so a deployment of this code can
 *      never show it, even by mistake; and
 *   2. it is a local development server (`next dev`), or whoever started the site set AEROSPACE_ENGINE_TEST=1
 *      in its environment (for testing a local production build). Never put that variable on Vercel.
 * Otherwise the address is an ordinary "not found" page.
 */
export function isEngineTestEnabled(): boolean {
  const onVercel = !!process.env.VERCEL || !!process.env.VERCEL_ENV;
  if (onVercel) return false;
  return process.env.NODE_ENV === "development" || process.env.AEROSPACE_ENGINE_TEST === "1";
}

/**
 * The engine intro at the very top of the home page, above the Hero. Since Stage 6.6 it is the first thing every visitor
 * sees, on every build (local or deployed), unless INTRO_ENGINE=0 is set to switch it off (then the home page renders as
 * it did before the engine existed: the Hero first). Read on the server, at build time.
 */
export function isIntroEngineEnabled(): boolean {
  return process.env.INTRO_ENGINE !== "0";
}
