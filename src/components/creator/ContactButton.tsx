import type { ReactNode } from "react";

/**
 * The "Contact Me" pill. The class name contact-btn matters: the living portrait watches for it
 * (heart eyes while the pointer is on the button, a grin when it leaves).
 */
export function ContactButton({ href = "#contact", children = "Contact Me" }: { href?: string; children?: ReactNode }) {
  return (
    <a
      href={href}
      className="contact-btn inline-block rounded-full px-8 py-3 text-xs font-medium uppercase tracking-widest text-white transition-opacity duration-200 hover:opacity-90 sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base"
      style={{
        background: "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)",
        boxShadow: "0px 4px 4px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset",
        outline: "2px solid #fff",
        outlineOffset: "-3px",
      }}
    >
      {children}
    </a>
  );
}
