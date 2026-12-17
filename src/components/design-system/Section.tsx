import type { ReactNode } from "react";

type SectionProps = {
  /** "01", "02" … shown in Copper. */
  index: string;
  /** Also the anchor, e.g. /design-system#colour. */
  id: string;
  title: string;
  /** One or two plain sentences on what the section is for. */
  note: string;
  children: ReactNode;
};

/** One numbered section of the design-system preview: its heading on the left, its specimens on the right. */
export function DsSection({ index, id, title, note, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-10 border-t border-lx-line py-[var(--lx-space-8)]">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <header className="lg:col-span-3">
          <div className="lg:sticky lg:top-12">
            <p className="lx-index">{index}</p>
            <h2 id={`${id}-title`} className="lx-title mt-4">
              {title}
            </h2>
            <p className="lx-small mt-4 max-w-[36ch]">{note}</p>
          </div>
        </header>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}

type SpecimenProps = {
  /** What the sample is, e.g. "Hero name". */
  label: string;
  /** Facts about it: class name, size, where it is used. */
  facts: string[];
  children: ReactNode;
};

/** One sample with its facts beside it, separated from the next by a hairline. */
export function DsSpecimen({ label, facts, children }: SpecimenProps) {
  return (
    <div className="grid gap-x-10 gap-y-4 border-b border-lx-line-faint py-8 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-[13rem_minmax(0,1fr)]">
      <div>
        <p className="lx-label">{label}</p>
        <ul className="lx-small mt-2 space-y-0.5">
          {facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
