"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Award, BadgeCheck } from "lucide-react";
import { useRef } from "react";
import { credentials, education, leadership, work, type TimelineItem } from "@/data/portfolioData";
import { SectionHeading } from "@/components/ui/SectionHeading";

const items: TimelineItem[] = [...work, ...education, ...credentials, ...leadership];

export function Experience() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.65", "end 0.55"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative scroll-mt-20 px-4 py-24 sm:px-6 md:py-32">
      <div aria-hidden className="bg-lines pointer-events-none absolute inset-0 opacity-25 [mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)]" />
      <div className="relative mx-auto max-w-7xl">
        <SectionHeading id="experience-title" index="04" label="Experience" codon="GCT" title="Work, education, credentials & leadership." />

        <ol ref={ref} className="relative">
          {/* rail + progress fill */}
          <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-line md:left-[167px]" />
          <motion.span
            aria-hidden
            style={{ scaleY: reduce ? 1 : fill }}
            className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-cyan shadow-[0_0_12px_var(--cyan)] md:left-[167px]"
          />
          {items.map((item) => (
            <Row key={item.title + item.org} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Row({ item }: { item: TimelineItem }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      initial="idle"
      whileInView="lit"
      viewport={{ once: true, amount: 0.25 }}
      className="relative grid gap-2 pb-14 pl-8 last:pb-0 md:grid-cols-[160px_minmax(0,1fr)] md:gap-10 md:pl-0"
    >
      <p className={`font-mono text-xs md:pr-3 md:pt-2 md:text-right ${item.date ? "text-subtle" : "uppercase tracking-[0.2em] text-cyan"}`}>
        {item.date ?? item.kind}
      </p>

      {/* node */}
      <motion.span
        aria-hidden
        variants={{
          idle: { scale: 0.6, backgroundColor: "var(--line-strong)", boxShadow: "0 0 0 0 transparent" },
          lit: { scale: 1, backgroundColor: "var(--cyan)", boxShadow: "0 0 14px 2px var(--cyan)" },
        }}
        transition={{ duration: 0.4 }}
        className="absolute left-[2px] top-1.5 h-3 w-3 rounded-full border-2 border-bg md:left-[162px]"
      />

      <motion.div
        variants={{
          idle: reduce ? { opacity: 0.4 } : { opacity: 0.35, x: 10 },
          lit: { opacity: 1, x: 0 },
        }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="md:pl-6"
      >
        {item.date && <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan">{item.kind}</p>}
        <div className={`flex flex-col gap-3 sm:flex-row ${item.date ? "mt-2" : ""} sm:items-start sm:justify-between`}>
          <h3 className="flex items-center gap-2 text-2xl font-semibold tracking-[-0.03em] text-fg md:text-3xl">
            {item.title}
            {item.kind === "Credential" && <BadgeCheck size={20} className="shrink-0 text-emerald" aria-label="Verified" />}
          </h3>
          {item.highlight && (
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1 font-mono text-xs font-semibold text-cyan">
              <Award size={13} /> {item.highlight}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-muted">{item.org}</p>
        {item.meta && <p className="mt-2 max-w-2xl font-mono text-[11px] leading-relaxed text-subtle">{item.meta}</p>}
        {item.detail && (
          <p className="mt-3 flex gap-3 text-sm text-fg/85">
            <span aria-hidden className="text-subtle">—</span>
            {item.detail}
          </p>
        )}
      </motion.div>
    </motion.li>
  );
}
