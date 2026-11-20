import { ArrowUpRight, Construction } from "lucide-react";
import { projects, projectsNote, type ProjectStatus } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

const statusStyle: Record<ProjectStatus, string> = {
  "In Development": "border-amber-500/40 bg-amber-500/10 text-amber-300 light:text-amber-700",
  "Coming Soon": "border-line-strong bg-card text-muted",
  Live: "border-emerald/40 bg-emerald/10 text-emerald",
};

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-20 px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="projects-title"
          index="02"
          label="Selected Work & Projects"
          title="Active builds across ML, data systems and hardware."
        />

        <FadeIn className="mb-6">
          <p className="flex items-start gap-3 rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm text-muted">
            <Construction size={16} className="mt-0.5 shrink-0 text-cyan" aria-hidden />
            {projectsNote}
          </p>
        </FadeIn>

        <ul className="grid gap-4 md:grid-cols-3">
          {projects.map((p, i) => (
            <li key={p.title} className="h-full">
              <FadeIn delay={i * 0.08} className="h-full">
                <SpotlightCard className="h-full">
                  <div className="flex h-full flex-col p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-sm text-subtle">{p.index}</span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${statusStyle[p.status]}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {p.status}
                      </span>
                    </div>

                    <h3 className="mt-10 text-xl font-semibold leading-snug tracking-tight text-fg">{p.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{p.summary}</p>

                    <ul className="mt-auto flex flex-wrap gap-1.5 pt-8" aria-label="Tech stack">
                      {p.stack.map((s) => (
                        <li key={s} className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
                          {s}
                        </li>
                      ))}
                    </ul>

                    {(p.repo || p.demo) && (
                      <div className="mt-5 flex gap-4 border-t border-line pt-4 text-sm">
                        {p.repo && <ProjectLink href={p.repo} label="Repository" />}
                        {p.demo && <ProjectLink href={p.demo} label="Live demo" />}
                      </div>
                    )}
                  </div>
                </SpotlightCard>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProjectLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1 font-medium text-fg">
      {label}
      <ArrowUpRight size={14} className="text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}
