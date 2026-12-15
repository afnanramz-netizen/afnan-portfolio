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
        <Link href="/" className="text-lg font-extrabold tracking-[0.2em] text-foreground">
          {profile.brand}
        </Link>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Something went wrong</h1>
        <p className="text-base font-light leading-relaxed text-secondary">
          This page hit an unexpected problem. You can try again, or go back to the home page.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center rounded-full bg-brand px-8 text-[12px] font-bold uppercase tracking-[0.16em] text-[#0b0714] transition-[filter,transform] duration-300 hover:brightness-110 active:scale-[0.97]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="glass inline-flex h-12 items-center rounded-full px-8 text-[12px] font-bold uppercase tracking-[0.16em] transition-colors hover:bg-white/[0.1]"
          >
            Back to home
          </Link>
        </div>
        {error.digest && <p className="text-[11px] text-muted">Reference: {error.digest}</p>}
      </div>
    </main>
  );
}
