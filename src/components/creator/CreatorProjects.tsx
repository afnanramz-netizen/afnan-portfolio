"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { FadeIn } from "@/components/creator/FadeIn";
import { LiveProjectButton } from "@/components/creator/LiveProjectButton";
import { PROJECT_CLIPS, type ProjectClip } from "@/lib/creator/project-clips";
import { PROJECT_CURSORS } from "@/lib/project-cursors";

type Picture = { src: string; alt: string };
/** One project as a card shows it. Everything comes from the site's own project data. */
export type CreatorProject = { slug: string; title: string; category: string; status: string | null; caseStudy: string; live: string | null; pictures: [Picture, Picture, Picture]; credit: string | null };

const ROUND = "rounded-[40px] sm:rounded-[50px] md:rounded-[60px]";

/**
 * A project's short clip in the card's big slot. It loads nothing until it is first needed, then plays only while its
 * middle can really be seen: when the next card slides over it, or it leaves the screen, it pauses. With reduced
 * motion it stays on its still picture.
 */
function ClipSlot({ clip }: { clip: ProjectClip }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let near = false;
    let frame = 0;
    const check = () => {
      frame = 0;
      // far from the screen: nothing to measure (measuring every card on every scroll is wasted work)
      if (!near) { if (!v.paused) v.pause(); return; }
      const r = v.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const seen = y > 0 && y < innerHeight && x > 0 && x < innerWidth && v.contains(document.elementFromPoint(x, y));
      if (seen && v.paused) v.play().catch(() => {});
      else if (!seen && !v.paused) v.pause();
    };
    const soon = () => { if (!frame) frame = requestAnimationFrame(check); };
    const io = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; soon(); }, { threshold: 0.2 });
    io.observe(v);
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    return () => { io.disconnect(); removeEventListener("scroll", soon); removeEventListener("resize", soon); if (frame) cancelAnimationFrame(frame); };
  }, []);
  return (
    <video ref={video} className="absolute inset-0 h-full w-full object-cover" src={clip.src} poster={clip.poster} muted loop playsInline preload="none" disablePictureInPicture disableRemotePlayback aria-label={clip.label} />
  );
}

function Card({ project, index, total, progress }: { project: CreatorProject; index: number; total: number; progress: MotionValue<number> }) {
  // each card shrinks a little as the ones after it slide over it, so the pile looks stacked
  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(progress, [index / total, 1], [1, targetScale]);
  const [top, bottom, tall] = project.pictures;
  const clip = PROJECT_CLIPS[project.slug];
  return (
    <div className="sticky top-24 h-[85vh] md:top-32">
      <motion.article style={{ scale, top: `${index * 28}px`, transformOrigin: "top center" }} className={`relative border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:p-6 md:p-8 ${ROUND}`}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 md:mb-7">
          <div className="flex items-center gap-5 md:gap-8">
            <span aria-hidden="true" className="hero-heading font-black leading-none" style={{ fontSize: "clamp(3rem, 10vw, 140px)" }}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-light uppercase tracking-widest text-[#D7E2EA]/70 sm:text-sm">
                {project.category}
                {project.status ? ` · ${project.status}` : ""}
              </p>
              <h3 className="font-medium uppercase text-[#D7E2EA]" style={{ fontSize: "clamp(1.1rem, 2.6vw, 2.4rem)" }}>
                {project.title}
              </h3>
            </div>
          </div>
          <div className="flex flex-wrap gap-3" data-cursor-picture={PROJECT_CURSORS[project.slug]}>
            {/* the project's name is part of the link's own text (hidden from the eye), so screen readers and search engines
                read "Case Study: AeroTrack, Flight Tracking Platform", not just "Case Study" */}
            <LiveProjectButton href={project.caseStudy}>
              Case Study
              <span className="sr-only">: {project.title}, {project.category}</span>
            </LiveProjectButton>
            {project.live && <LiveProjectButton href={project.live} label={`Live project: ${project.title} (opens in a new tab)`} />}
          </div>
        </div>
        <div className="flex gap-3 sm:gap-4 md:gap-5">
          <div className="flex w-[40%] flex-col gap-3 sm:gap-4 md:gap-5">
            <div className={`relative overflow-hidden ${ROUND}`} style={{ height: "clamp(130px, 16vw, 230px)" }}>
              <Image src={top.src} alt={top.alt} fill sizes="(min-width: 1024px) 36vw, 40vw" className="object-cover" />
            </div>
            <div className={`relative overflow-hidden ${ROUND}`} style={{ height: "clamp(160px, 22vw, 340px)" }}>
              <Image src={bottom.src} alt={bottom.alt} fill sizes="(min-width: 1024px) 36vw, 40vw" className="object-cover" />
            </div>
          </div>
          <div className={`relative w-[60%] overflow-hidden ${ROUND}`}>
            {clip ? <ClipSlot clip={clip} /> : <Image src={tall.src} alt={tall.alt} fill sizes="(min-width: 1024px) 54vw, 60vw" className="object-cover" />}
          </div>
        </div>
        {project.credit && (
          <p className="mt-3 px-2 text-[11px] font-light leading-relaxed text-[#D7E2EA]/60 sm:text-xs">
            {project.credit}{" "}
            <Link href={`${project.caseStudy}#credits`} className="underline underline-offset-2 hover:text-[#D7E2EA]">
              Image &amp; Asset Credits
            </Link>
          </p>
        )}
      </motion.article>
    </div>
  );
}

/**
 * Projects: a dark panel that slides up over the white one, with one card per project. Each card stays put near the
 * top of the window while the next one scrolls up over it, and shrinks slightly as it is covered.
 */
export function CreatorProjects({ projects }: { projects: CreatorProject[] }) {
  const pile = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: pile, offset: ["start start", "end end"] });
  return (
    <section id="projects" className={`relative z-10 -mt-10 bg-[#0C0C0C] px-4 pb-24 pt-20 sm:-mt-12 sm:px-8 sm:pt-24 md:-mt-14 md:px-10 md:pt-32 rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px]`}>
      <FadeIn delay={0} y={40}>
        <h2 className="hero-heading mb-12 text-center font-black uppercase leading-none tracking-tight sm:mb-16 md:mb-20" style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}>
          Projects
        </h2>
      </FadeIn>
      <div ref={pile} className="mx-auto max-w-6xl">
        {projects.map((project, i) => (
          <Card key={project.slug} project={project} index={i} total={projects.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
