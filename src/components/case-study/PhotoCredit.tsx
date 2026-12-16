import { cn } from "@/lib/utils";
import type { ProjectCredit } from "@/types";

const LINK = "underline decoration-line-strong underline-offset-2 hover:text-secondary";

/**
 * The credit a licence asks for, shown right beside the picture it belongs to: title, author, licence, source and a
 * note that the photograph was changed. Renders nothing for a picture with no credited photographs.
 */
export function PhotoCredit({ credits, className }: { credits?: ProjectCredit[]; className?: string }) {
  if (!credits || credits.length === 0) return null;
  return (
    <ul className={cn("space-y-1 break-words text-[12px] leading-relaxed text-muted", className)} aria-label="Photo credits for this picture">
      {credits.map((credit) => (
        <li key={credit.work}>
          “{credit.work}” by {credit.author},{" "}
          <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
            {credit.license}
          </a>
          ,{" "}
          <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
            source<span className="sr-only"> of {credit.work}</span>
          </a>
          {credit.modified ? " (cropped, with interface on top)" : ""}
        </li>
      ))}
    </ul>
  );
}

/** A one-line form for small tiles that are links themselves, where full credits would not fit. */
export function PhotoCreditLine({ credits, className }: { credits?: ProjectCredit[]; className?: string }) {
  if (!credits || credits.length === 0) return null;
  return (
    <p className={cn("text-[12px] leading-relaxed text-muted", className)}>
      Photos, CC BY: {credits.map((credit) => credit.author.split(" / ")[0]).join(", ")}. Titles and sources in the case
      study and the footer.
    </p>
  );
}
