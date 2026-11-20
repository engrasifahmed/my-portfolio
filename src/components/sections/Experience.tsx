import { Award, BadgeCheck, GraduationCap, Users } from "lucide-react";
import type { ReactNode } from "react";
import { credentials, education, leadership, type TimelineItem } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="scroll-mt-20 px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="experience-title"
          index="04"
          label="Education, Credentials & Leadership"
          title="Academic record, research clearance and campus leadership."
        />

        <div className="space-y-14">
          <Group icon={<GraduationCap size={15} />} title="Education">
            {education.map((e) => (
              <Row key={e.title} item={e} />
            ))}
          </Group>

          <Group icon={<BadgeCheck size={15} />} title="Research credentials">
            {credentials.map((c) => (
              <Row key={c.title} item={c} verified />
            ))}
          </Group>

          <Group icon={<Users size={15} />} title="Leadership & campus engagement">
            {leadership.map((l) => (
              <Row key={l.title + l.org} item={l} />
            ))}
          </Group>
        </div>
      </div>
    </section>
  );
}

function Group({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
      <FadeIn>
        <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle md:sticky md:top-24">
          <span className="text-cyan">{icon}</span>
          {title}
        </h3>
      </FadeIn>
      <ol className="relative border-l border-line">{children}</ol>
    </div>
  );
}

function Row({ item, verified = false }: { item: TimelineItem; verified?: boolean }) {
  return (
    <li className="relative pb-8 pl-6 last:pb-0">
      <span aria-hidden className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full border-2 border-bg bg-cyan" />
      <FadeIn direction="left" distance={12}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div>
            <p className="flex items-center gap-2 text-base font-semibold text-fg">
              {item.title}
              {verified && <BadgeCheck size={16} className="text-emerald" aria-label="Verified" />}
            </p>
            <p className="mt-0.5 text-sm text-muted">{item.org}</p>
          </div>
          {item.highlight && (
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1 font-mono text-xs font-semibold text-cyan">
              <Award size={13} /> {item.highlight}
            </span>
          )}
        </div>
        {(item.meta || item.detail) && (
          <div className="mt-2 space-y-0.5 text-sm">
            {item.meta && <p className="font-mono text-xs text-subtle">{item.meta}</p>}
            {item.detail && <p className="text-muted">{item.detail}</p>}
          </div>
        )}
      </FadeIn>
    </li>
  );
}
