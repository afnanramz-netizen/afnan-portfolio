/**
 * Small helpers for moving between projects: finding one by its slug and
 * finding the one before and after it. The order is the order of the list in
 * src/data/projects.ts, and it wraps around, so every project always has both.
 */

import { projects } from "@/data/projects";
import type { Project } from "@/types";

/** The address of a project's case study. */
export function projectPath(slug: string): string {
  return `/projects/${slug}`;
}

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

/** The project before and after this one in the list (wrapping around). */
export function getNeighbours(slug: string): { previous: Project; next: Project } {
  const index = Math.max(
    0,
    projects.findIndex((project) => project.slug === slug),
  );
  return {
    previous: projects[(index - 1 + projects.length) % projects.length],
    next: projects[(index + 1) % projects.length],
  };
}

/** 1-based position of a project, for "02 / 04". */
export function getPosition(slug: string): { index: number; total: number } {
  const index = projects.findIndex((project) => project.slug === slug);
  return { index: index + 1, total: projects.length };
}
