"use client";

import "./globals.css";

/**
 * The last safety net: used only if the page frame itself (the layout) breaks.
 * It replaces the whole page, so it brings its own <html> and <body>.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="grid min-h-full place-items-center px-5 py-24 text-center">
        <main className="flex max-w-xl flex-col items-center gap-6">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Something went wrong</h1>
          <p className="text-base font-light leading-relaxed text-secondary">
            The site could not load properly. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center rounded-full bg-brand px-8 text-[12px] font-bold uppercase tracking-[0.16em] text-[#0b0714] active:scale-[0.97]"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
