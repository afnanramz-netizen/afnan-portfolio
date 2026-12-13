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
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
    ],
  },
  {
    id: "backend-database",
    title: "Backend & Database",
    skills: [
      "Supabase",
      "PostgreSQL",
      "Authentication",
      "Database integration",
      "APIs",
      "Server-side functionality",
    ],
  },
  {
    id: "design-interactive",
    title: "Design & Interactive Experiences",
    skills: [
      "UI/UX Design",
      "Responsive Design",
      "3D Web Experiences",
      "Framer Motion",
      "GSAP",
      "Three.js / React Three Fiber",
    ],
  },
  {
    id: "workflow",
    title: "Development Workflow",
    skills: [
      "Git",
      "GitHub",
      "Claude Code",
      "AI-assisted development",
      "Debugging",
      "Deployment",
    ],
  },
];
