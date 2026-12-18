import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

/**
 * The frame around every case study: the same top bar and footer, with the
 * browser's own scrolling (a gliding effect made these pages feel slow). It stays in place while you move from one project to
 * the next, so only the project itself changes. `id="home"` lets "Back to top"
 * work here too.
 */
export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return (
    <div id="home" className="relative">
      <Navbar />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
