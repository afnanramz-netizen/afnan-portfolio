import type { ReactNode } from "react";
import { FadeIn } from "@/components/animations/FadeIn";
import { SectionRule } from "@/components/motion/SectionRule";
import { WordReveal } from "@/components/motion/WordReveal";
import { cn } from "@/lib/utils";

/**
 * One titled block of a case study: a small number and label, a heading and
 * the content. The id lets the side index and in-page links find it.
 */
export function CaseSection({
  id,
  number,
  label,
  title,
  children,
  className,
}: {
  id: string;
  number: string;
  label: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-case-section
      className={cn("relative scroll-mt-28 py-16 md:py-24", className)}
    >
      <SectionRule className="absolute inset-x-0 top-0" />
      <FadeIn>
        <p className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-secondary">
          <span style={{ color: "var(--cs-accent)" }}>{number}</span>
          <span aria-hidden="true" className="h-px w-10 bg-white/20" />
          {label}
        </p>
      </FadeIn>
      <WordReveal
        as="h2"
        id={`${id}-title`}
        text={title}
        className="mt-5 block max-w-3xl text-[clamp(1.9rem,3.6vw,3.2rem)] font-bold leading-[1.05] tracking-[-0.03em] text-foreground"
      />
      <div className="mt-10 md:mt-14">{children}</div>
    </section>
  );
}

/** A frosted panel used for facts, roles and cards inside a case study. */
export function GlassPanel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("glass rounded-[1.5rem] p-6 md:p-8", className)}>{children}</div>;
}
