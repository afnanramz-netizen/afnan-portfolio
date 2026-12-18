/**
 * YOUR SKILLS. Add, remove or rename categories and skills freely.
 *
 * Only list what you actually use or can confidently explain. There are
 * deliberately no percentage bars or "expert" labels: they say little.
 */

import type { SkillCategory } from "@/types";

export const skillCategories: SkillCategory[] = [
  {
    id: "frontend",
    title: "Frontend Development",
    skills: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS"],
  },
  {
    id: "backend-database",
    title: "Backend & Database",
    skills: ["Supabase", "PostgreSQL", "Authentication", "Database integration", "APIs", "Server-side functionality"],
  },
  {
    id: "motion-3d",
    title: "3D & Motion",
    skills: ["3D Web Experiences", "Three.js / React Three Fiber", "GSAP", "Framer Motion"],
  },
  {
    id: "design",
    title: "UI/UX & Design",
    skills: ["UI/UX Design", "Responsive Design"],
  },
  {
    id: "workflow",
    title: "Tools & Workflow",
    skills: ["Git", "GitHub", "VS Code", "Figma", "Supabase", "AI-assisted development", "Debugging", "Deployment"],
  },
];
