import { about, languages, skills } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-20 px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="about-title"
          index="03"
          label="About, Skills & Languages"
          title="Bridging clinical ML, health informatics and human-in-the-loop AI."
        />

        <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
          {/* Bio */}
          <FadeIn>
            <div className="space-y-4 text-[15px] leading-relaxed text-muted">
              {about.bio.map((b) => (
                <p key={b.slice(0, 24)}>{b}</p>
              ))}
            </div>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {about.facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">{f.label}</dt>
                  <dd className="text-right text-sm font-medium text-fg">{f.value}</dd>
                </div>
              ))}
            </dl>
          </FadeIn>

          <div className="space-y-12">
            {/* Skills */}
            <div>
              <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Technical skills</h3>
              <div className="divide-y divide-line border-y border-line">
                {skills.map((g, i) => (
                  <FadeIn key={g.title} delay={i * 0.06}>
                    <div className="grid gap-3 py-5 sm:grid-cols-[170px_minmax(0,1fr)]">
                      <p className="text-sm font-semibold text-fg">{g.title}</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {g.items.map((s) => (
                          <li
                            key={s}
                            className="rounded-md border border-line bg-card px-2.5 py-1 font-mono text-xs text-fg transition-colors hover:border-cyan/50 hover:text-cyan"
                          >
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>

            {/* Languages */}
            <FadeIn>
              <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Languages</h3>
              <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
                {languages.map((l) => (
                  <li key={l.name} className="flex items-center justify-between gap-4 bg-bg p-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-fg">{l.name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">{l.level}</p>
                    </div>
                    <span className="flex shrink-0 gap-1" role="img" aria-label={`Proficiency ${l.score} of 5`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <span key={i} className={`h-3 w-1.5 rounded-sm ${i < l.score ? "bg-cyan" : "bg-line-strong"}`} />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}
