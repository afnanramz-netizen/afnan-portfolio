import Image from "next/image";
import { FadeIn } from "@/components/animations/FadeIn";
import { CaseHero } from "@/components/case-study/CaseHero";
import { CaseIndex } from "@/components/case-study/CaseIndex";
import { CaseSection, GlassPanel } from "@/components/case-study/CaseSection";
import { Gallery, type GalleryShot } from "@/components/case-study/Gallery";
import { NextProject } from "@/components/case-study/NextProject";
import { FilmPlayer } from "@/components/case-study/FilmPlayer";
import { RevealMask } from "@/components/motion/RevealMask";
import { getPosition } from "@/lib/projects";
import { padNumber } from "@/lib/utils";
import type { Project } from "@/types";
import type { FilmCaseStudy } from "@/types/case-study";
import { ChallengeList, PlanningBlock, SceneBar, SectionJump, TechRoles } from "@/components/case-study/StorySections";

const SECTIONS = [
  { id: "concept", label: "Concept" },
  { id: "objectives", label: "Objectives" },
  { id: "direction", label: "Direction" },
  { id: "exploration", label: "Planning" },
  { id: "interfaces", label: "Interfaces" },
  { id: "process", label: "Process" },
  { id: "animation", label: "Animation" },
  { id: "tools", label: "Tools" },
  { id: "film", label: "The film" },
  { id: "challenges", label: "Challenges" },
  { id: "learnings", label: "Outcome" },
];

/**
 * The layout for ORBIT. It is a design and motion film, not an application,
 * so it is told as one: concept, objectives, creative direction, exploration,
 * the interface designs, the motion process, animation techniques, tools, the
 * film itself and what was learned. It never uses the software template.
 */
export function FilmCaseStudyView({ project, study }: { project: Project; study: FilmCaseStudy }) {
  const screens: GalleryShot[] = study.interfaces.map((item) => ({
    image: item.image,
    caption: `${item.title}. ${item.text}`,
  }));

  return (
    <>
      <CaseIndex items={SECTIONS} />
      <CaseHero project={project} study={study} position={getPosition(project.slug)} jumpTo={{ id: "film", label: "Jump to the film" }} />
      <SectionJump items={SECTIONS} />

      <div className="px-5 sm:px-8 md:px-12 lg:px-16">
        <div className="mx-auto max-w-[1500px]">
          {/* what ORBIT is and is not */}
          <FadeIn>
            <p
              role="note"
              className="glass max-w-4xl rounded-panel border-l-2 px-6 py-5 text-[15px] leading-relaxed text-secondary"
              style={{ borderLeftColor: "var(--cs-accent)" }}
            >
              <strong className="font-semibold text-foreground">A film, not an app. </strong>
              {study.honesty}
            </p>
          </FadeIn>

          <div>
            <CaseSection id="concept" number="01" label="Concept and vision" title="Interface design, filmed">
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
                <div className="space-y-6 text-lg font-light leading-relaxed text-secondary md:text-xl lg:col-span-7">
                  {study.overview.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <FadeIn className="lg:col-span-5">
                  <GlassPanel>
                    <p className="text-[12px] font-semibold uppercase tracking-label text-secondary">My role</p>
                    <p className="mt-4 text-[15px] leading-relaxed text-foreground/90">{study.role.summary}</p>
                    <ul className="mt-5 space-y-3">
                      {study.role.points.map((point) => (
                        <li key={point} className="flex gap-3 text-[14px] leading-relaxed text-secondary">
                          <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full" style={{ background: "var(--cs-accent)" }} />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </GlassPanel>
                </FadeIn>
              </div>
            </CaseSection>

            <CaseSection id="objectives" number="02" label="Design objectives" title="What the film had to prove">
              <ol className="grid gap-5 md:grid-cols-2">
                {study.objectives.map((objective, i) => (
                  <li key={objective}>
                    <FadeIn delay={(i % 2) * 0.08} className="h-full">
                      <GlassPanel className="h-full">
                        <p aria-hidden="true" className="text-[12px] font-semibold tabular-nums" style={{ color: "var(--cs-accent)" }}>
                          {padNumber(i + 1)}
                        </p>
                        <p className="mt-3 text-[17px] leading-relaxed text-foreground">{objective}</p>
                      </GlassPanel>
                    </FadeIn>
                  </li>
                ))}
              </ol>
            </CaseSection>

            <CaseSection id="direction" number="03" label="Creative direction and visual identity" title="One system, one Sun">
              <h3 className="text-[12px] font-semibold uppercase tracking-label text-secondary">Palette, with each colour’s target share of the frame</h3>
              <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
                {study.direction.palette.map((swatch) => (
                  <li key={swatch.name} className="glass overflow-hidden rounded-panel">
                    <div className="h-20 border-b border-line" style={{ background: swatch.hex }} role="img" aria-label={`Colour swatch ${swatch.hex}`} />
                    <div className="p-4">
                      <p className="text-[14px] font-semibold text-foreground">{swatch.name}</p>
                      <p className="mt-1 text-[12px] font-semibold tabular-nums tracking-wide text-secondary">{swatch.hex}</p>
                      <p className="mt-2 text-[12px] leading-snug text-muted">
                        {swatch.use} · {swatch.share}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-4">
                  <h3 className="text-[12px] font-semibold uppercase tracking-label text-secondary">Typography, four voices</h3>
                  <dl className="mt-5 divide-y divide-white/[0.07] border-y border-line">
                    {study.direction.type.map((face) => (
                      <div key={face.name} className="flex items-baseline justify-between gap-6 py-3.5">
                        <dt className="text-[16px] font-semibold text-foreground">{face.name}</dt>
                        <dd className="text-[13px] text-secondary">{face.role}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
                  {study.direction.principles.map((principle, i) => (
                    <li key={principle.title}>
                      <FadeIn delay={(i % 2) * 0.08} className="h-full">
                        <GlassPanel className="h-full">
                          <h3 className="text-xl font-semibold tracking-tight text-foreground">{principle.title}</h3>
                          <p className="mt-3 text-[15px] leading-relaxed text-secondary">{principle.text}</p>
                        </GlassPanel>
                      </FadeIn>
                    </li>
                  ))}
                </ul>
              </div>
            </CaseSection>

            <CaseSection id="exploration" number="04" label="Planning and UI/UX exploration" title="The plan and the Phase 1 boards">
              <div className="mb-14 md:mb-20">
                <PlanningBlock planning={study.planning} />
              </div>
              <ul className="space-y-14">
                {study.exploration.map((board) => (
                  <li key={board.title}>
                    <figure>
                      <div className="skeleton overflow-hidden rounded-card border border-line">
                        <RevealMask>
                          <Image
                            src={board.image.src}
                            alt={board.image.alt}
                            width={board.image.width}
                            height={board.image.height}
                            sizes="(min-width: 1536px) 1400px, 92vw"
                            className="h-auto w-full"
                          />
                        </RevealMask>
                      </div>
                      <figcaption className="mt-5 max-w-2xl">
                        <p className="text-lg font-semibold tracking-tight text-foreground">{board.title}</p>
                        <p className="mt-2 text-[15px] leading-relaxed text-secondary">{board.text}</p>
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </CaseSection>

            <CaseSection id="interfaces" number="05" label="Interface design showcase" title="The screens of ORBIT">
              <Gallery shots={screens} label="ORBIT interface screens" />
            </CaseSection>

            <CaseSection id="process" number="06" label="Motion-design process" title="From boards to 5,400 frames">
              <SceneBar chapters={study.video.chapters} total={90} />
              <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
                <ol className="space-y-6 lg:col-span-6">
                  {study.motion.map((step, i) => (
                    <li key={step.title} className="flex gap-5">
                      <span aria-hidden="true" className="mt-1 text-[12px] font-semibold tabular-nums" style={{ color: "var(--cs-accent)" }}>
                        {padNumber(i + 1)}
                      </span>
                      <div>
                        <h3 className="text-lg font-semibold tracking-tight text-foreground">{step.title}</h3>
                        <p className="mt-2 text-[15px] leading-relaxed text-secondary">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="lg:col-span-6">
                  <h3 className="text-[12px] font-semibold uppercase tracking-label text-secondary">The eight scenes</h3>
                  <ol className="mt-5 divide-y divide-white/[0.07] border-y border-line">
                    {study.scenes.map((scene) => (
                      <li key={scene.title} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[7.5rem_1fr]">
                        <span className="text-[12px] font-semibold tabular-nums tracking-wide" style={{ color: "var(--cs-accent)" }}>
                          {scene.time}
                        </span>
                        <div>
                          <p className="text-[16px] font-semibold text-foreground">{scene.title}</p>
                          <p className="mt-1 text-[14px] leading-relaxed text-secondary">{scene.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </CaseSection>

            <CaseSection id="animation" number="07" label="Animation and interaction" title="Techniques behind the motion">
              <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {study.techniques.map((technique, i) => (
                  <li key={technique.title}>
                    <FadeIn delay={(i % 3) * 0.06} className="h-full">
                      <GlassPanel className="h-full">
                        <h3 className="text-lg font-semibold tracking-tight text-foreground">{technique.title}</h3>
                        <p className="mt-3 text-[15px] leading-relaxed text-secondary">{technique.text}</p>
                      </GlassPanel>
                    </FadeIn>
                  </li>
                ))}
              </ul>
            </CaseSection>

            <CaseSection id="tools" number="08" label="Tools and technologies" title="What it was made with">
              <TechRoles items={study.techRoles} />
              <p className="mt-8 max-w-2xl text-[14px] leading-relaxed text-muted">
                No stock music or sound samples: the score is generated by code. Planet textures and deep-space photography are credited below.
              </p>
            </CaseSection>

            <CaseSection id="film" number="09" label="Final video" title="Watch the film">
              <FilmPlayer video={study.video} name={project.title} />
              {project.credits && project.credits.length > 0 && (
                <ul className="mt-12 space-y-1 text-[12px] leading-relaxed text-muted" aria-label="Credits">
                  {project.credits.map((credit) => (
                    <li key={credit.work}>
                      {credit.kind ?? "3D model"} “{credit.work}” by {credit.author} ({credit.license}
                      {credit.modified ? ", modified" : ""}),{" "}
                      <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-secondary">
                        source
                      </a>
                      . Deep-space imagery otherwise from NASA and ESA.
                    </li>
                  ))}
                </ul>
              )}
            </CaseSection>

            <CaseSection id="challenges" number="10" label="Challenges and solutions" title="What went wrong, and what was done">
              <ChallengeList items={study.challenges} />
            </CaseSection>

            <CaseSection id="learnings" number="11" label="Outcome and learnings" title="Where it stands, and what I took from it">
              <ul className="mb-12 grid gap-x-10 md:grid-cols-2">
                {study.outcomes.map((outcome) => (
                  <li key={outcome} className="border-t border-line py-4 text-[16px] leading-relaxed text-foreground/90">
                    {outcome}
                  </li>
                ))}
              </ul>
              <ul className="grid gap-5 md:grid-cols-2">
                {study.learnings.map((learning) => (
                  <li key={learning} className="border-l-2 pl-5 text-[16px] leading-relaxed text-foreground/90" style={{ borderColor: "color-mix(in srgb, var(--cs-accent) 55%, transparent)" }}>
                    {learning}
                  </li>
                ))}
              </ul>
            </CaseSection>

            <NextProject current={project.slug} />
          </div>
        </div>
      </div>
    </>
  );
}
