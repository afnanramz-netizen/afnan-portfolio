import Link from "next/link";
import type { ReactNode } from "react";

const LOOK = "inline-block rounded-full border-2 border-[#D7E2EA] px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors duration-200 hover:bg-[#D7E2EA]/10 sm:px-10 sm:py-3.5 sm:text-base";

/** The outlined pill on a project card. A link inside the site uses the site's own page change; any other opens in a new tab. */
export function LiveProjectButton({ href, children = "Live Project", label }: { href: string; children?: ReactNode; label?: string }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} transitionTypes={["nav-forward"]} aria-label={label} className={LOOK}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={LOOK}>
      {children}
    </a>
  );
}
