import type { ReactNode } from "react";
import { Tag } from "@/components/ui/Tag";
import { skillUsage } from "@/data/skill-usage";
import { cn, padNumber } from "@/lib/utils";
import type { SkillCategory } from "@/types";

const ICONS: Record<string, ReactNode> = {
  frontend: (<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01" /></>),
  "backend-database": (<><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>),
  "motion-3d": (<><path d="M12 2.8 20 7v10l-8 4.2L4 17V7z" /><path d="M4 7l8 4 8-4M12 11v10" /></>),
  design: (<><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" /><rect x="8.5" y="8.5" width="7" height="7" /></>),
  workflow: (<><circle cx="6" cy="6" r="2.4" /><circle cx="6" cy="18" r="2.4" /><circle cx="18" cy="8" r="2.4" /><path d="M6 8.4v7.2M18 10.4c0 4-6 3-11.6 5.6" /></>),
};

/** One group of skills, drawn like a panel of a specification sheet: a raised Obsidian panel with a copper index number. */
export function SkillPanel({ category, index, className }: { category: SkillCategory; index: number; className?: string }) {
  const wide = category.id === "workflow";
  return (
    <article
      data-scene-hover
      className={cn(
        "group/panel relative h-full rounded-card border border-line bg-elevated p-5 transition-colors duration-500 hover:border-line-strong sm:p-7",
        // a short copper inlay at the top edge; a quieter line draws across when the panel is pointed at
        "before:absolute before:left-7 before:top-0 before:h-px before:w-10 before:bg-copper",
        "after:absolute after:inset-x-7 after:top-0 after:h-px after:origin-left after:scale-x-0 after:bg-[var(--copper-line)] after:transition-transform after:duration-700 hover:after:scale-x-100 focus-within:after:scale-x-100",
        className,
      )}
    >
      <header className="flex items-center gap-3 sm:gap-4">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 fill-none stroke-muted" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[category.id]}
        </svg>
        <span aria-hidden="true" className="lx-index text-sm">{padNumber(index + 1)}</span>
        <h3 className="text-[15px] font-semibold uppercase tracking-label-tight text-foreground sm:text-lg">{category.title}</h3>
        <span className="ml-auto hidden shrink-0 whitespace-nowrap text-label text-muted sm:block">{category.skills.length} skills</span>
      </header>

      {/* a fine measuring rule, like an instrument panel */}
      <div aria-hidden="true" className="mt-4 h-2 bg-[repeating-linear-gradient(90deg,var(--line-strong)_0_1px,transparent_1px_12px)] [mask-image:linear-gradient(90deg,#000,transparent)]" />

      <ul className={cn("mt-2 grid grid-cols-1 gap-x-7 sm:grid-cols-2", wide && "lg:grid-cols-3")}>
        {category.skills.map((skill) => {
          const used = skillUsage[skill] ?? [];
          return (
            <li
              key={skill}
              tabIndex={used.length ? 0 : undefined}
              className="group/row relative flex min-h-[3.25rem] flex-wrap content-center items-center gap-x-3 gap-y-1 border-b border-line py-2 outline-offset-2 transition-colors duration-300 hover:bg-[linear-gradient(90deg,var(--lx-surface-3),transparent)] focus-visible:bg-[linear-gradient(90deg,var(--lx-surface-3),transparent)]"
            >
              {/* marker and name stay together; only the project tag may move to a second line */}
              <span className="flex min-w-0 max-w-full items-center gap-3">
                <span aria-hidden="true" className="ml-px size-1.5 shrink-0 rotate-45 border border-[var(--lx-ash-rose)] transition-colors duration-300 group-hover/row:border-copper group-hover/row:bg-copper group-focus-visible/row:border-copper group-focus-visible/row:bg-copper" />
                <span className="name min-w-0 text-base text-foreground sm:text-[17px]">{skill}</span>
              </span>
              {used.length > 0 && (
                <>
                  <Tag className="ml-auto transition-colors duration-300 group-hover/row:border-line-strong group-hover/row:text-foreground">
                    {used.length} {used.length > 1 ? "projects" : "project"}
                  </Tag>
                  <span className="sr-only">Used in {used.join(", ")}</span>
                  <span aria-hidden="true" className="pointer-events-none absolute right-0 top-[calc(100%-6px)] z-20 whitespace-nowrap rounded-panel border border-line-strong bg-[var(--lx-surface-3)] px-4 py-2 text-[13px] text-secondary opacity-0 shadow-[0_18px_40px_-16px_var(--shadow-deep)] transition-opacity duration-200 group-hover/row:opacity-100 group-focus-visible/row:opacity-100">
                    Used in {used.join(" · ")}
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
}
