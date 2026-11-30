"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Construction } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { projects, projectsNote, type Project, type ProjectStatus } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";

const statusStyle: Record<ProjectStatus, string> = {
  "In Development": "border-amber-500/40 bg-amber-500/10 text-amber-300 light:text-amber-700",
  "Coming Soon": "border-line-strong bg-card text-muted",
  Live: "border-emerald/40 bg-emerald/10 text-emerald",
};

/** Degrees between neighbouring cards on the ring, and the ring radius. */
const STEP = 42;
const RADIUS = 620;

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative scroll-mt-20">
      <div className="px-4 pt-24 sm:px-6 md:pt-32">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            id="projects-title"
            index="02"
            label="Selected Work"
            title="Active builds across ML, data systems and hardware."
          />
          <FadeIn>
            <p className="flex items-start gap-3 rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm text-muted">
              <Construction size={16} className="mt-0.5 shrink-0 text-cyan" aria-hidden />
              {projectsNote}
            </p>
          </FadeIn>
        </div>
      </div>

      <RingCarousel />
      <MobileList />
    </section>
  );
}

/* ───────────── Desktop: pinned 3D ring driven by scroll ───────────── */

function RingCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const n = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, [0.05, 0.95], [0, n - 1], { clamp: true });
  const pos = useSpring(raw, { stiffness: 120, damping: 24, mass: 0.4 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(raw, "change", (v) => setActive(Math.round(v)));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(n - 1, i));
    const span = el.offsetHeight - window.innerHeight;
    const progress = 0.05 + (clamped / Math.max(n - 1, 1)) * 0.9;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + span * progress, behavior: reduce ? "auto" : "smooth" });
  };

  const current = projects[active];

  return (
    <div ref={ref} className="relative hidden md:block" style={{ height: `${n * 90 + 60}vh` }}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div aria-hidden className="bg-lines absolute inset-0 opacity-30" />

        <div className="relative mx-auto grid h-full w-full max-w-7xl grid-cols-[180px_minmax(0,1fr)_200px] items-center gap-8 px-6 pb-28 pt-20">
          {/* Left: details of the active project */}
          <dl className="relative z-10 space-y-5 self-center text-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <Detail label="Status">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusStyle[current.status]}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {current.status}
                  </span>
                </Detail>
                <Detail label="Stack">{current.stack.length ? current.stack.join(" · ") : "—"}</Detail>
              </motion.div>
            </AnimatePresence>
          </dl>

          {/* Center: the ring */}
          <div className="relative h-[52vh] max-h-[480px] [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] [perspective:1600px]">
            <div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform: `translateZ(-${RADIUS}px)` }}>
              {projects.map((p, i) => (
                <RingCard key={p.title} project={p} index={i} pos={pos} />
              ))}
            </div>
          </div>

          {/* Right: index list */}
          <ol className="relative z-10 space-y-3 self-center text-right">
            {projects.map((p, i) => (
              <li key={p.title}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  className={`w-full text-right font-semibold uppercase leading-tight tracking-tight transition-all duration-300 ${
                    i === active ? "text-xl text-fg" : "text-sm text-subtle hover:text-muted"
                  }`}
                  aria-current={i === active ? "true" : undefined}
                >
                  {p.title}
                </button>
                {i === active && <p className="mt-1 font-mono text-[10px] text-cyan">{p.stack[0] ?? p.status}</p>}
              </li>
            ))}
            <li className="pt-2 font-semibold uppercase text-subtle/60">More soon</li>
          </ol>
        </div>

        {/* Bottom bar: counter + arrows */}
        <div className="absolute inset-x-0 bottom-8 mx-auto flex max-w-7xl items-end justify-between px-6">
          <div className="flex items-end gap-6">
            <div>
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">Selected work</p>
              <p className="flex items-baseline font-semibold leading-none tracking-[-0.05em]">
                <span className="relative inline-block h-[1em] overflow-hidden text-6xl text-cyan">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={active}
                      initial={{ y: "100%" }}
                      animate={{ y: "0%" }}
                      exit={{ y: "-100%" }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="block"
                    >
                      {String(active + 1).padStart(2, "0")}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="ml-1 font-mono text-base text-subtle">/{String(n).padStart(2, "0")}</span>
              </p>
            </div>
            <div className="mb-1 flex gap-2">
              <ArrowBtn label="Previous project" onClick={() => goTo(active - 1)} disabled={active === 0}>
                <ArrowLeft size={15} />
              </ArrowBtn>
              <ArrowBtn label="Next project" onClick={() => goTo(active + 1)} disabled={active === n - 1}>
                <ArrowRight size={15} />
              </ArrowBtn>
            </div>
          </div>
          <ProjectCta project={current} />
        </div>
      </div>
    </div>
  );
}

function RingCard({ project, index, pos }: { project: Project; index: number; pos: MotionValue<number> }) {
  const transform = useTransform(pos, (p) => `rotateY(${(index - p) * STEP}deg) translateZ(${RADIUS}px)`);
  const opacity = useTransform(pos, (p) => Math.max(0, 1 - Math.abs(index - p) * 0.7));
  const glow = useTransform(pos, (p) => (Math.abs(index - p) < 0.5 ? 1 : 0));

  return (
    <motion.article
      style={{ transform, opacity }}
      className="absolute inset-0 [backface-visibility:hidden]"
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-3xl"
        style={{ opacity: glow, boxShadow: "0 0 0 1px var(--cyan), 0 30px 120px -30px var(--cyan)" }}
        transition={{ duration: 0.3 }}
      />
      <ProjectVisual project={project} />
    </motion.article>
  );
}

/** Card face: screenshot if provided, otherwise a generated editorial cover. */
function ProjectVisual({ project, compact = false }: { project: Project; compact?: boolean }) {
  const dense = (project.points?.length ?? 0) > 0;
  return (
    <div className="relative h-full overflow-hidden rounded-3xl border border-line bg-elevated">
      {project.image ? (
        <Image src={project.image} alt={`${project.title} screenshot`} fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
      ) : (
        <>
          <div aria-hidden className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_70%_30%,#000,transparent_75%)]" />
          <div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan/20 blur-[90px]" />
          <span
            aria-hidden
            className={`absolute -bottom-6 right-4 font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_var(--line-strong)] ${
              compact ? "text-[9rem]" : "text-[15rem]"
            }`}
          >
            {project.index}
          </span>
          <div className={`relative flex h-full flex-col ${compact ? "p-6" : "p-10"}`}>
            <div className="flex items-center justify-between font-mono text-[11px] text-subtle">
              <span>project/{project.index}</span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 uppercase tracking-wider ${statusStyle[project.status]}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {project.status}
              </span>
            </div>
            <h3
              className={`mt-auto max-w-[85%] font-semibold leading-[1.02] tracking-[-0.04em] text-fg ${
                compact ? "text-3xl" : dense ? "text-4xl" : "text-5xl"
              }`}
            >
              {project.title}
            </h3>
            {project.subtitle && <p className="mt-2 font-mono text-[11px] text-cyan">{project.subtitle}</p>}
            <p className={`max-w-lg leading-relaxed text-muted ${compact || dense ? "mt-3 text-sm" : "mt-4 text-base"}`}>
              {project.summary}
            </p>
            {dense && (
              <ul className="mt-3 max-w-lg space-y-1.5 text-sm leading-snug text-muted">
                {project.points!.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span aria-hidden className="text-cyan">—</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}
            {project.stack.length > 0 && (
              <ul className={`flex flex-wrap gap-1.5 ${dense ? "mt-4" : "mt-6"}`} aria-label="Tech stack">
                {project.stack.map((s) => (
                  <li key={s} className="rounded-md border border-line bg-bg/60 px-2 py-0.5 font-mono text-[11px] text-fg">
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ProjectCta({ project }: { project: Project }) {
  const href = project.demo ?? project.repo;
  if (!href) {
    return (
      <a
        href="#contact"
        className="group inline-flex items-center gap-2 rounded-full bg-cyan px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-[0_0_30px_-8px_var(--cyan)]"
      >
        Ask about this build
        <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
      </a>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 rounded-full bg-cyan px-5 py-2.5 text-sm font-semibold text-accent-ink"
    >
      {project.demo ? "Visit the site" : "View repository"}
      <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">{label}</dt>
      <dd className="mt-1.5 text-fg">{children}</dd>
    </div>
  );
}

function ArrowBtn({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-10 w-10 place-items-center rounded-full border border-line text-fg transition-colors hover:border-cyan/60 hover:text-cyan disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/* ───────────── Mobile: stacked cards ───────────── */

function MobileList() {
  return (
    <ul className="space-y-4 px-4 pb-24 pt-10 sm:px-6 md:hidden">
      {projects.map((p, i) => (
        <li key={p.title}>
          <FadeIn delay={i * 0.06}>
            <div className="h-[420px]">
              <ProjectVisual project={p} compact />
            </div>
          </FadeIn>
        </li>
      ))}
    </ul>
  );
}
