"use client";

import Link from "next/link";
import { useEffect } from "react";
import { profile } from "@/data/profile";

/**
 * Shown when something unexpected breaks while a page is open. The rest of the
 * site keeps working: the visitor can try again or go home.
 */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Leaves a trace in the browser console for whoever is debugging.
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="relative grid min-h-svh place-items-center px-5 py-24 text-center">
      <div className="flex max-w-xl flex-col items-center gap-6">
        <Link href="/" className="text-lg font-extrabold tracking-label text-foreground">
          {profile.brand}
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Something went wrong</h1>
        <p className="text-base font-normal leading-relaxed text-secondary">
          This page hit an unexpected problem. You can try again, or go back to the home page.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={reset}
            className="lx-btn lx-btn-primary"
          >
            Try again
          </button>
          <Link
            href="/"
            className="lx-btn lx-btn-secondary"
          >
            Back to home
          </Link>
        </div>
        {error.digest && <p className="text-[12px] text-muted">Reference: {error.digest}</p>}
      </div>
    </main>
  );
}
