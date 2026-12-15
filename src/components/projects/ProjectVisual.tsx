import Image from "next/image";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

/**
 * The large picture of a project: its real cover screenshot, or the clearly
 * labelled placeholder artwork until one exists. The frame is always 16:10, so
 * nothing on the page jumps while images load.
 */
export function ProjectVisual({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  const { cover } = project.images;

  return (
    <div
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_40px_90px_-40px_var(--shadow-deep)]",
        className,
      )}
    >
      {cover ? (
        <Image
          src={cover.src}
          alt={cover.alt}
          width={cover.width}
          height={cover.height}
          sizes="(min-width: 1024px) 52vw, 92vw"
          className="size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <ProjectPlaceholder kind={project.placeholder} title={project.title} />
      )}
      {/* soft inner edge highlight */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
    </div>
  );
}
