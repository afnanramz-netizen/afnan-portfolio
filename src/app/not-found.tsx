import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Page not found" };

/**
 * The 404 page: shown for any address that does not exist. It keeps the site's
 * look and gives two ways out. Search engines are told not to index it.
 */
export default function NotFound() {
  return (
    <main id="main" className="relative grid min-h-svh place-items-center px-5 py-24 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[50%] w-[min(90vw,48rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[140px]"
      />
      <div className="flex max-w-xl flex-col items-center gap-6">
        <Link href="/" className="text-lg font-extrabold tracking-label text-foreground">
          {profile.brand}
        </Link>
        <p className="text-silver text-[clamp(5rem,22vw,11rem)] font-extrabold leading-none tracking-[-0.06em]" aria-hidden="true">
          404
        </p>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">This page does not exist</h1>
        <p className="text-base font-normal leading-relaxed text-secondary">
          The address may be mistyped, or the page may have moved. The home page has everything on the site.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <Button href="/">Back to home</Button>
          <Button href="/#projects" variant="ghost">
            See projects
          </Button>
        </div>
      </div>
    </main>
  );
}
