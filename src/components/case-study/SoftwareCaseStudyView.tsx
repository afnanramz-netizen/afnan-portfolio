import { FadeIn } from "@/components/animations/FadeIn";
import { CaseHero } from "@/components/case-study/CaseHero";
import { CaseIndex } from "@/components/case-study/CaseIndex";
import { CaseSection, GlassPanel } from "@/components/case-study/CaseSection";
import { Gallery, GalleryPlaceholder, type GalleryShot } from "@/components/case-study/Gallery";
import { NextProject } from "@/components/case-study/NextProject";
import { ScreenGallery } from "@/components/case-study/ScreenGallery";
import { StatusBadge, StatusLegend } from "@/components/case-study/StatusBadge";
import { ChallengeList, DesignSystemBlock, PlanningBlock, SectionJump, SignatureBlock, Spotlights, TechRoles } from "@/components/case-study/StorySections";
import { Button } from "@/components/ui/Button";
import { getPosition } from "@/lib/projects";
import { padNumber } from "@/lib/utils";
import type { Project } from "@/types";
import type { SoftwareCaseStudy } from "@/types/case-study";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Goals" },
  { id: "role", label: "My role" },
  { id: "planning", label: "Planning" },
  { id: "design", label: "Design" },
  { id: "features", label: "Features" },
  { id: "gallery", label: "Gallery" },
  { id: "technology", label: "Technology" },
  { id: "challenges", label: "Challenges" },
  { id: "outcomes", label: "Outcome" },
];

/**
 * The layout for AeroTrack, AUTOVÉRA and SONORA: hero, overview, problem and objectives, role, research and
 * planning, the project's own design system, features told with their screenshots, the gallery, development and
 * technology (with the one diagram that belongs to this project), challenges and solutions, the outcome, then the
 * next project. All of the words come from src/data/case-studies.ts.
 */
export function SoftwareCaseStudyView({ project, study }: { project: Project; study: SoftwareCaseStudy }) {
  const shots: GalleryShot[] = [
    ...[project.images.cover, ...project.images.gallery]
      .filter((image): image is NonNullable<typeof image> => Boolean(image))
      .map((image, i) => ({ image, caption: study.galleryCaptions[i] ?? image.alt })),
    // Pictures that only the case study shows.
    ...(study.extraShots ?? []),
  ];
  // The project's own credits, then those for pictures that only this page shows.
  const credits = [...(project.credits ?? []), ...(project.caseStudyCredits ?? [])];
  // A project with one real picture shows it once, large, under Features, and says plainly under Screens why there are no more.
  const onePicture = shots.length === 1;
  // Labels are only shown when features really differ in how real they are.
  const showStatus = study.features.some((feature) => feature.status !== "built");

  return (
    <>
      <CaseIndex items={SECTIONS} />
      <CaseHero project={project} study={study} position={getPosition(project.slug)} jumpTo={{ id: "features", label: "Jump to the features" }} />
      <SectionJump items={SECTIONS} />

      <div className="px-5 sm:px-8 md:px-12 lg:px-16">
        <div className="mx-auto max-w-[1500px]">
          <CaseSection id="overview" number="01" label="Overview" title="What it is">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="space-y-6 text-lg font-light leading-relaxed text-secondary lg:col-span-7 md:text-xl">
                {study.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <FadeIn className="lg:col-span-5">
                <GlassPanel>
                  <p className="text-[12px] font-semibold uppercase tracking-label text-secondary">Built with</p>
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
                <h3 className="text-[12px] font-semibold uppercase tracking-label text-secondary">The problem</h3>
                <div className="mt-5 space-y-5 text-[17px] font-normal leading-relaxed text-secondary">
                  {study.problem.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-[12px] font-semibold uppercase tracking-label text-secondary">The objectives</h3>
                <ol className="mt-5 space-y-4">
                  {study.objectives.map((objective, i) => (
                    <li key={objective} className="flex gap-4 text-[16px] leading-relaxed text-foreground/90">
                      <span aria-hidden="true" className="mt-0.5 text-[12px] font-semibold tabular-nums" style={{ color: "var(--cs-accent)" }}>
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

          <CaseSection id="planning" number="04" label="Research and planning" title="What was written down first">
            <PlanningBlock planning={study.planning} />
          </CaseSection>

          <CaseSection id="design" number="05" label="Design system" title="Its own colours and type">
            <DesignSystemBlock system={study.designSystem} />
          </CaseSection>

          <CaseSection id="features" number="06" label="Features and functionality" title="What it does">
            {onePicture ? (
              <div className="mb-16 md:mb-24">
                <Gallery shots={shots} label={`${project.title} gallery`} />
              </div>
            ) : (
              <Spotlights items={study.spotlights} variant={study.spotlightStyle} name={project.title} />
            )}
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
                    <article className="glass flex h-full flex-col gap-3 rounded-panel p-6">
                      {showStatus && <StatusBadge status={feature.status} className="self-start" />}
                      <h3 className="text-[17px] font-semibold tracking-tight text-foreground">{feature.title}</h3>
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

          <CaseSection id="gallery" number="07" label="Screenshots" title="Screens">
            {onePicture ? (
              <p className="max-w-3xl text-[15px] leading-relaxed text-secondary">
                {project.title} has one picture that can be shown publicly so far. It is{" "}
                <a href="#features" className="font-semibold text-foreground underline decoration-[var(--cs-accent)] underline-offset-4">
                  above, under Features
                </a>
                , and opens full screen there.
              </p>
            ) : shots.length > 0 ? (
              <Gallery shots={shots} label={`${project.title} gallery`} />
            ) : (
              <GalleryPlaceholder text={study.galleryPlaceholder ?? "Screenshots are not on this page yet."} />
            )}
            {study.phoneScreens && study.phoneScreens.length > 0 && (
              <div className="mt-16 md:mt-24">
                <h3 className="mb-8 text-[12px] font-semibold uppercase tracking-label text-secondary">On a phone</h3>
                <div className="max-w-4xl">
                  <ScreenGallery screens={study.phoneScreens} label={`${project.title} phone screens`} />
                </div>
              </div>
            )}
            {study.galleryNote && (
              <p role="note" className="mt-8 max-w-3xl border-l-2 pl-5 text-[14.5px] leading-relaxed text-secondary" style={{ borderColor: "var(--cs-accent)" }}>
                {study.galleryNote}
              </p>
            )}
          </CaseSection>

          <CaseSection id="technology" number="08" label="Development and technology" title="How it was built">
            <SignatureBlock signature={study.signature} />
            <ol className="grid gap-5 md:grid-cols-2">
              {study.approach.map((step, i) => (
                <li key={step.title}>
                  <FadeIn delay={(i % 2) * 0.08} className="h-full">
                    <GlassPanel className="h-full">
                      <p aria-hidden="true" className="text-[12px] font-semibold tabular-nums" style={{ color: "var(--cs-accent)" }}>
                        {padNumber(i + 1)}
                      </p>
                      <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">{step.title}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-secondary">{step.text}</p>
                    </GlassPanel>
                  </FadeIn>
                </li>
              ))}
            </ol>
            <h3 className="mb-6 mt-16 text-[12px] font-semibold uppercase tracking-label text-secondary">What each technology does here</h3>
            <TechRoles items={study.techRoles} />
          </CaseSection>

          <CaseSection id="challenges" number="09" label="Challenges and solutions" title="What went wrong, and what was done">
            <ChallengeList items={study.challenges} />
          </CaseSection>

          <CaseSection id="outcomes" number="10" label="Outcome" title="Where it stands, and what I took from it">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h3 className="text-[12px] font-semibold uppercase tracking-label text-secondary">Where it stands</h3>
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
                <h3 className="text-[12px] font-semibold uppercase tracking-label text-secondary">What I took from it</h3>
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
            {credits.length > 0 && (
              <ul className="mt-12 space-y-1 text-[12px] leading-relaxed text-muted" aria-label="Image credits">
                {credits.map((credit) => (
                  <li key={credit.work}>
                    {credit.kind ?? "3D model"} “{credit.work}” by {credit.author} ({credit.license}
                    {credit.modified ? ", modified" : ""}),{" "}
                    <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-secondary">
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
