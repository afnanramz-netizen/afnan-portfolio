import { CaseSection } from "@/components/case-study/CaseSection";
import type { ProjectCredit } from "@/types";

/** The section's entry in a case study's contents (jump bar and side dots). */
export const CREDITS_SECTION = { id: "credits", label: "Credits" };

const LINK = "underline decoration-line-strong underline-offset-2 hover:text-foreground";

/**
 * "Image & Asset Credits": every work by another maker that the project uses, with what each Creative Commons licence
 * asks to be shown: its title, its author, the licence (linked), whether it was changed, and the source (linked).
 * The details come from the project data (src/data/projects.ts). Renders nothing for a project without credits.
 */
export function AssetCredits({ number, project, credits, note }: { number: string; project: string; credits: ProjectCredit[]; note?: string }) {
  if (credits.length === 0) return null;
  return (
    <CaseSection id={CREDITS_SECTION.id} number={number} label="Attribution" title="Image & Asset Credits">
      <p className="max-w-2xl text-[15px] leading-relaxed text-secondary">{project} uses the work of other makers, shared under Creative Commons licences.</p>
      <ul className="mt-8 border-b border-line">
        {credits.map((credit) => (
          <li key={credit.work} className="grid gap-x-8 gap-y-2 border-t border-line py-5 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-baseline">
            <p className="text-[12px] font-semibold uppercase tracking-label" style={{ color: "var(--cs-accent)" }}>
              {credit.kind ?? "3D model"}
            </p>
            <div className="min-w-0 break-words">
              <p className="text-[16px] leading-snug text-foreground">“{credit.work}”</p>
              <p className="mt-1 text-[14px] leading-relaxed text-secondary">by {credit.author}</p>
            </div>
            <p className="text-[13px] leading-relaxed text-muted md:text-right">
              <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
                {credit.license}
                <span className="sr-only"> licence of {credit.work}</span>
              </a>
              {credit.modified ? ", modified" : ""}
              <span aria-hidden="true"> · </span>
              <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
                Source<span className="sr-only"> of {credit.work}</span>
              </a>
            </p>
          </li>
        ))}
      </ul>
      {note && <p className="mt-5 max-w-3xl text-[13px] leading-relaxed text-muted">{note}</p>}
    </CaseSection>
  );
}

/** A short pointer to the credits, for right under a film that uses them. */
export function CreditsLink({ className }: { className?: string }) {
  return (
    <p className={className ?? "text-[13px] leading-relaxed text-muted"}>
      Pictures in this film by other makers are listed under{" "}
      <a href={`#${CREDITS_SECTION.id}`} className={LINK}>
        Image &amp; Asset Credits
      </a>
      .
    </p>
  );
}
