"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Project } from "@/types";

/** The screens where cards stick and stack (must match ".stack" in globals.css). */
const STACK_QUERY = "(min-width: 1024px) and (min-height: 720px)";

type StackItemProps = {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  /** Whether the sticky stacking effect is active on this screen. */
  animate: boolean;
};

/**
 * One sticky slot. As later cards slide over it, this card shrinks a little
 * and darkens, which gives the pile its depth.
 */
function StackItem({ project, index, total, progress, animate }: StackItemProps) {
  const isLast = index === total - 1;
  const range: [number, number] = [index / total, 1];
  const scale = useTransform(progress, range, [1, 1 - (total - 1 - index) * 0.06]);
  const shade = useTransform(progress, range, [0, isLast ? 0 : 0.55]);

  return (
    <div className="stack-item">
      <motion.div
        style={animate ? { scale, top: index * 26 } : undefined}
        className="relative w-full origin-top"
      >
        <ProjectCard project={project} index={index} />
        {animate && !isLast && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: shade }}
            className="pointer-events-none absolute inset-0 rounded-[2.25rem] bg-background"
          />
        )}
      </motion.div>
    </div>
  );
}

/**
 * The scroll-driven stack of project cards. It owns the sticking, scaling and
 * shading only; every word and picture comes from the `projects` list.
 */
export function ProjectStack({ projects }: { projects: Project[] }) {
  const reducedMotion = useReducedMotion();
  const stackingScreen = useMediaQuery(STACK_QUERY);
  const animate = stackingScreen && !reducedMotion;

  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <div ref={ref} className="stack relative">
      {projects.map((project, index) => (
        <StackItem
          key={project.slug}
          project={project}
          index={index}
          total={projects.length}
          progress={scrollYProgress}
          animate={animate}
        />
      ))}
    </div>
  );
}
