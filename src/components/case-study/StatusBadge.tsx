import { cn } from "@/lib/utils";
import type { FeatureStatus } from "@/types/case-study";

const COPY: Record<FeatureStatus, { label: string; hint: string }> = {
  checked: { label: "Checked live", hint: "Built, and seen working live" },
  built: { label: "Built", hint: "Built and tested on a developer machine; not yet seen working with real people" },
  planned: { label: "Planned", hint: "Not built yet" },
};

/**
 * A label that says how real a feature is. It never relies on colour alone:
 * each state has its own wording and its own mark (a filled dot, a ring, or a
 * dashed ring).
 */
export function StatusBadge({ status, className }: { status: FeatureStatus; className?: string }) {
  const { label, hint } = COPY[status];
  return (
    <span
      title={hint}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]",
        status === "checked" && "border-transparent bg-[color-mix(in_srgb,var(--cs-accent)_22%,transparent)] text-foreground",
        status === "built" && "border-line text-secondary",
        status === "planned" && "border-dashed border-white/25 text-muted",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-2 rounded-full",
          status === "checked" && "bg-[var(--cs-accent)]",
          status === "built" && "border-[1.5px] border-[var(--cs-accent)]",
          status === "planned" && "border-[1.5px] border-dashed border-white/40",
        )}
      />
      {label}
      <span className="sr-only">: {hint}</span>
    </span>
  );
}

/** The key that explains the three labels, shown above a feature list that uses them. */
export function StatusLegend() {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-secondary" aria-label="What the labels mean">
      {(Object.keys(COPY) as FeatureStatus[]).map((status) => (
        <li key={status} className="flex items-center gap-3">
          <StatusBadge status={status} />
          <span className="max-w-[16rem] leading-snug">{COPY[status].hint}</span>
        </li>
      ))}
    </ul>
  );
}
