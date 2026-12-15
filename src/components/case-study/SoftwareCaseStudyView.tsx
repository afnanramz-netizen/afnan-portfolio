import { FadeIn } from "@/components/animations/FadeIn";
import { CaseHero } from "@/components/case-study/CaseHero";
import { CaseIndex } from "@/components/case-study/CaseIndex";
import { CaseSection, GlassPanel } from "@/components/case-study/CaseSection";
import { Gallery, GalleryPlaceholder, type GalleryShot } from "@/components/case-study/Gallery";
import { NextProject } from "@/components/case-study/NextProject";
import { StatusBadge, StatusLegend } from "@/components/case-study/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getPosition } from "@/lib/projects";
import { padNumber } from "@/lib/utils";
import type { Project } from "@/types";
import type { SoftwareCaseStudy } from "@/types/case-study";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Goals" },
  { id: "role", label: "My role" },
  { id: "approach", label: "Approach" },
  { id: "features", label: "Features" },
  { id: "stack", label: "Stack" },
  { id: "gallery", label: "Gallery" },
  { id: "outcomes", label: "Outcomes" },
];

/**
 * The layout for AeroTrack, AUTOVÉRA and SONORA: hero, overview, problem and
 * objectives, role, approach, features, stack, gallery, outcomes and learnings,
 * then the next project. All of the words come from src/data/case-studies.ts.
 */
export function SoftwareCaseStudyView({ project, study }: { project: Project; study: SoftwareCaseStudy }) {
  const shots: GalleryShot[] = [project.images.cover, ...project.images.gallery]
    .filter((image): image is NonNullable<typeof image> => Boolean(image))
    .map((image, i) => ({ image, caption: study.galleryCaptions[i] ?? image.alt }));
  // Labels are only shown when features really differ in how real they are.
  const showStatus = study.features.some((feature) => feature.status !== "built");

  return (
    <>
      <CaseIndex items={SECTIONS} />
      <CaseHero project={project} study={study} position={getPosition(project.slug)} jumpTo={{ id: "features", label: "Jump to the features" }} />

      <div className="px-5 sm:px-8 md:px-12 lg:px-16">
        <div className="mx-auto max-w-[1500px] divide-y divide-white/[0.07]">
          <CaseSection id="overview" number="01" label="Overview" title="What it is">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="space-y-6 text-lg font-light leading-relaxed text-secondary lg:col-span-7 md:text-xl">
                {study.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <FadeIn className="lg:col-span-5">
                <GlassPanel>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">Built with</p>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
                    {project.technologies.map((technology) => (
                      <li key={technology} className="rounded-full border border-line px-3.5 py-1.5 text-[12px] font-semibold text-foreground">
                        {technology}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-7 text-[13px] leading-relaxed text-muted">{project.description}</p>
                </GlassPanel>
              </FadeIn>
            </div>
          </CaseSection>

          <CaseSection id="problem" number="02" label="Problem and objectives" title="What it had to solve">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">The problem</h3>
                <div className="mt-5 space-y-5 text-[17px] font-light leading-relaxed text-secondary">
                  {study.problem.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">The objectives</h3>
                <ol className="mt-5 space-y-4">
                  {study.objectives.map((objective, i) => (
                    <li key={objective} className="flex gap-4 text-[16px] leading-relaxed text-foreground/90">
                      <span aria-hidden="true" className="mt-0.5 text-[12px] font-bold tabular-nums" style={{ color: "var(--cs-accent)" }}>
                        {padNumber(i + 1)}
                      </span>
                      {objective}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </CaseSection>

          <CaseSection id="role" number="03" label="My role and responsibilities" title="What I did">
            <GlassPanel className="max-w-4xl">
              <p className="text-xl font-light leading-relaxed text-foreground md:text-2xl">{study.role.summary}</p>
              <ul className="mt-8 grid gap-4 md:grid-cols-2">
                {study.role.points.map((point) => (
                  <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-secondary">
                    <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full" style={{ background: "var(--cs-accent)" }} />
                    {point}
                  </li>
                ))}
              </ul>
            </GlassPanel>
          </CaseSection>

          <CaseSection id="approach" number="04" label="Design and development approach" title="How it was built">
            <ol className="grid gap-5 md:grid-cols-2">
              {study.approach.map((step, i) => (
                <li key={step.title}>
                  <FadeIn delay={(i % 2) * 0.08} className="h-full">
                    <GlassPanel className="h-full">
                      <p aria-hidden="true" className="text-[12px] font-bold tabular-nums" style={{ color: "var(--cs-accent)" }}>
                        {padNumber(i + 1)}
                      </p>
                      <h3 className="mt-3 text-xl font-bold tracking-tight text-foreground">{step.title}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-secondary">{step.text}</p>
                    </GlassPanel>
                  </FadeIn>
                </li>
              ))}
            </ol>
          </CaseSection>

          <CaseSection id="features" number="05" label="Key features" title="What it does">
            {showStatus ? (
              <div className="mb-10">
                <StatusLegend />
              </div>
            ) : (
              <p className="mb-10 max-w-2xl text-[15px] leading-relaxed text-secondary">These features are built into the app.</p>
            )}
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {study.features.map((feature, i) => (
                <li key={feature.title}>
                  <FadeIn delay={(i % 3) * 0.06} className="h-full">
                    <article className="glass flex h-full flex-col gap-3 rounded-[1.25rem] p-6">
                      {showStatus && <StatusBadge status={feature.status} className="self-start" />}
                      <h3 className="text-[17px] font-bold tracking-tight text-foreground">{feature.title}</h3>
                      <p className="text-[14.5px] leading-relaxed text-secondary">{feature.text}</p>
                    </article>
                  </FadeIn>
                </li>
              ))}
            </ul>
            {study.featuresNote && (
              <p className="mt-8 max-w-3xl border-l-2 pl-5 text-[14.5px] leading-relaxed text-secondary" style={{ borderColor: "var(--cs-accent)" }}>
                {study.featuresNote}
              </p>
            )}
          </CaseSection>

          <CaseSection id="stack" number="06" label="Technology stack" title="What it is made with">
            <dl className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
              {study.stack.map((group) => (
                <div key={group.label} className="border-t border-line pt-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">{group.label}</dt>
                  <dd className="mt-4">
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li key={item} className="glass rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold leading-snug text-foreground">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </CaseSection>

          <CaseSection id="gallery" number="07" label="Project gallery" title="Screens">
            {shots.length > 0 ? (
              <Gallery shots={shots} label={`${project.title} gallery`} />
            ) : (
              <GalleryPlaceholder text={study.galleryPlaceholder ?? "Screenshots are not on this page yet."} />
            )}
          </CaseSection>

          <CaseSection id="outcomes" number="08" label="Outcomes and learnings" title="Where it stands, and what I took from it">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">Where it stands</h3>
                <ul className="mt-5 space-y-4">
                  {study.outcomes.map((outcome) => (
                    <li key={outcome} className="flex gap-4 text-[16px] leading-relaxed text-foreground/90">
                      <span aria-hidden="true" className="mt-[0.65em] size-1.5 shrink-0 rounded-full" style={{ background: "var(--cs-accent)" }} />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">What I took from it</h3>
                <ul className="mt-5 space-y-4">
                  {study.learnings.map((learning) => (
                    <li key={learning} className="border-l-2 pl-5 text-[16px] leading-relaxed text-foreground/90" style={{ borderColor: "color-mix(in srgb, var(--cs-accent) 55%, transparent)" }}>
                      {learning}
                    </li>
                  ))}
                </ul>
                {project.links.live && (
                  <div className="mt-10">
                    <Button href={project.links.live} external variant="ghost">
                      {project.links.liveLabel ?? "Visit live site"}
                    </Button>
                  </div>
                )}
              </div>
            </div>
            {project.credits && project.credits.length > 0 && (
              <ul className="mt-12 space-y-1 text-[12px] leading-relaxed text-muted" aria-label="Image credits">
                {project.credits.map((credit) => (
                  <li key={credit.work}>
                    {credit.kind ?? "3D model"} “{credit.work}” by {credit.author} ({credit.license}
                    {credit.modified ? ", modified" : ""}),{" "}
                    <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-secondary">
                      source
                    </a>
                    .
                  </li>
                ))}
              </ul>
            )}
          </CaseSection>

          <NextProject current={project.slug} />
        </div>
      </div>
    </>
  );
}
