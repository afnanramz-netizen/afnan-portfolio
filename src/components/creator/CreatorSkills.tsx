import { FadeIn } from "@/components/creator/FadeIn";

/**
 * Skills, in the brief's "Services" layout: a white panel with rounded top corners and a numbered list.
 * Each row is one of the site's own skill groups, with its skills as the description.
 */
export function CreatorSkills({ groups }: { groups: { title: string; skills: string[] }[] }) {
  return (
    <section id="skills" className="rounded-t-[40px] bg-white px-5 py-20 sm:rounded-t-[50px] sm:px-8 sm:py-24 md:rounded-t-[60px] md:px-10 md:py-32">
      <FadeIn delay={0} y={40}>
        <h2 className="mb-16 text-center font-black uppercase leading-none tracking-tight text-[#0C0C0C] sm:mb-20 md:mb-28" style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}>
          Skills
        </h2>
      </FadeIn>
      <ol className="mx-auto max-w-5xl list-none p-0">
        {groups.map((group, i) => (
          <FadeIn as="li" key={group.title} delay={i * 0.1} className="flex items-center gap-6 py-8 sm:gap-10 sm:py-10 md:gap-14 md:py-12" style={{ borderTop: "1px solid rgba(12, 12, 12, 0.15)", ...(i === groups.length - 1 ? { borderBottom: "1px solid rgba(12, 12, 12, 0.15)" } : null) }}>
            <span aria-hidden="true" className="font-black leading-none text-[#0C0C0C]" style={{ fontSize: "clamp(3rem, 10vw, 140px)" }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col gap-2">
              <h3 className="font-medium uppercase text-[#0C0C0C]" style={{ fontSize: "clamp(1rem, 2.2vw, 2.1rem)" }}>
                {group.title}
              </h3>
              <p className="max-w-2xl font-light leading-relaxed text-[#0C0C0C]" style={{ fontSize: "clamp(0.85rem, 1.6vw, 1.25rem)", opacity: 0.6 }}>
                {group.skills.join(" · ")}
              </p>
            </div>
          </FadeIn>
        ))}
      </ol>
    </section>
  );
}
