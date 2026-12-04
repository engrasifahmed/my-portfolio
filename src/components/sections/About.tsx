import { about, languages, skills } from "@/data/portfolioData";
import { CountUp } from "@/components/motion/CountUp";
import { FadeIn } from "@/components/motion/FadeIn";
import { DotSphere } from "@/components/ui/DotSphere";
import { Portrait } from "@/components/ui/Portrait";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative scroll-mt-20 overflow-hidden px-4 py-24 sm:px-6 md:py-32">
      <div
        aria-hidden
        className="bg-hex pointer-events-none absolute inset-0 opacity-[0.14] [mask-image:radial-gradient(ellipse_65%_60%_at_75%_35%,#000_20%,transparent_80%)] light:opacity-[0.18]"
      />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <FadeIn className="mx-auto w-full max-w-sm lg:max-w-none">
            <Portrait />
          </FadeIn>

          <div>
            <SectionHeading id="about-title" index="03" label="About" codon="GCT" title="From clinical data to trustworthy decisions." />

            <FadeIn className="space-y-4 text-base leading-relaxed text-muted">
              {about.bio.map((b) => (
                <p key={b.slice(0, 24)}>{b}</p>
              ))}
            </FadeIn>

            <dl className="mt-10 grid grid-cols-3 border-y border-line">
              {about.stats.map((s, i) => (
                <FadeIn
                  key={s.label}
                  delay={i * 0.08}
                  className={`flex flex-col-reverse justify-end py-6 ${i > 0 ? "border-l border-line pl-4 sm:pl-6" : "pr-4"}`}
                >
                  <dt className="mt-2 text-xs leading-snug text-muted">{s.label}</dt>
                  <dd className="text-4xl font-semibold tracking-[-0.04em] text-cyan md:text-5xl">
                    <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
                  </dd>
                </FadeIn>
              ))}
            </dl>

            <FadeIn className="mt-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">Languages</p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {languages.map((l) => (
                  <li key={l.name} className="text-fg">
                    {l.name} <span className="text-subtle">({l.level})</span>
                  </li>
                ))}
              </ul>
            </FadeIn>
          </div>
        </div>

        {/* Skills */}
        <div className="relative mt-28 md:mt-36">
          <DotSphere className="absolute -right-32 -top-24 hidden h-[420px] w-[420px] opacity-50 md:block" points={500} />
          <SectionHeading index="03.1" label="Skills" codon="ACT" title="What I work with." />
          <div className="divide-y divide-line border-y border-line">
            {skills.map((g, gi) => (
              <div key={g.title} className="grid gap-4 py-8 md:grid-cols-[240px_minmax(0,1fr)]">
                <FadeIn>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">{g.title}</p>
                </FadeIn>
                <FadeIn delay={0.05 + gi * 0.05}>
                  <ul className="flex flex-wrap items-baseline text-2xl font-medium leading-snug tracking-[-0.02em] text-fg md:text-3xl">
                    {g.items.map((s, i) => (
                      <li key={s} className="group">
                        <span className="transition-colors duration-200 group-hover:text-cyan">{s}</span>
                        {i < g.items.length - 1 && <span className="px-2.5 text-cyan/70">/</span>}
                      </li>
                    ))}
                  </ul>
                </FadeIn>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
