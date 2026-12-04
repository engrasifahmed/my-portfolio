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
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Construction } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects, projectsNote, type Project, type ProjectStatus } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectArt } from "@/components/ui/ProjectArt";

const statusStyle: Record<ProjectStatus, string> = {
  "In Development": "border-amber-500/40 bg-amber-500/10 text-amber-300 light:text-amber-700",
  "Coming Soon": "border-line-strong bg-card text-muted",
  Live: "border-emerald/40 bg-emerald/10 text-emerald",
};

/** Degrees between neighbouring cards on the drum. */
const STEP = 38;

/** Stack chips shown on a drum card before collapsing the rest into "+N". */
const MAX_CARD_CHIPS = 5;

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative scroll-mt-20">
      <div className="px-4 pt-24 sm:px-6 md:pt-32">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            id="projects-title"
            index="02"
            label="Selected Work"
            codon="GAT"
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

      <Drum />
      <StackedList />
    </section>
  );
}

/* ───────────── Desktop: pinned vertical drum driven by scroll ───────────── */

function useStageSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 760, h: 440 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      // Card keeps a ~3:2 shape but never takes more than 64% of the viewport height.
      const h = Math.min(w * 0.66, window.innerHeight * 0.64);
      setSize({ w, h });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return [ref, size] as const;
}

function Drum() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const n = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, [0.06, 0.94], [0, n - 1], { clamp: true });
  const pos = useSpring(raw, { stiffness: 110, damping: 22, mass: 0.5 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(raw, "change", (v) => setActive(Math.round(v)));
  const [stageRef, size] = useStageSize<HTMLDivElement>();
  // Radius chosen so neighbouring cards peek in above and below the active one.
  const radius = size.h * 1.45;

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(n - 1, i));
    const span = el.offsetHeight - window.innerHeight;
    const progress = 0.06 + (clamped / Math.max(n - 1, 1)) * 0.88;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + span * progress, behavior: reduce ? "auto" : "smooth" });
  };

  const current = projects[active];

  return (
    <div ref={ref} className="relative hidden lg:block" style={{ height: `${n * 85 + 50}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <div aria-hidden className="bg-hex absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" />
        <div
          aria-hidden
          className="absolute left-1/2 top-1/2 h-[60vh] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan/10 blur-[120px]"
        />

        <div className="relative mx-auto grid h-full max-w-7xl grid-cols-[170px_minmax(0,1fr)_210px] items-center gap-8 px-6 pb-24 pt-24">
          {/* Left: details */}
          <AnimatePresence mode="wait">
            <motion.dl
              key={current.title}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 space-y-5 text-sm"
            >
              <Detail label="Status">
                <StatusPill status={current.status} />
              </Detail>
              {current.subtitle && <Detail label="Type">{current.subtitle}</Detail>}
              <Detail label="Stack">{current.stack.length ? current.stack.join(" · ") : "To be confirmed"}</Detail>
            </motion.dl>
          </AnimatePresence>

          {/* Center: the drum */}
          <div
            ref={stageRef}
            className="relative h-full [mask-image:linear-gradient(180deg,transparent,#000_16%,#000_84%,transparent)] [perspective:1800px]"
          >
            {projects.map((p, i) => (
              <DrumCard key={p.title} project={p} index={i} pos={pos} cardH={size.h} radius={radius} onSelect={() => goTo(i)} />
            ))}
          </div>

          {/* Right: index */}
          <ol className="relative z-10 space-y-4 text-right" aria-label="Projects">
            {projects.map((p, i) => (
              <li key={p.title}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === active ? "true" : undefined}
                  className={`w-full text-right font-semibold uppercase leading-tight tracking-tight transition-all duration-300 ${
                    i === active ? "text-2xl text-fg" : "text-base text-subtle hover:text-fg"
                  }`}
                >
                  {p.title}
                </button>
                <AnimatePresence initial={false}>
                  {i === active && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-1 overflow-hidden text-xs text-muted"
                    >
                      {p.subtitle ?? p.status}
                    </motion.p>
                  )}
                </AnimatePresence>
              </li>
            ))}
            <li className="pt-1 text-base font-semibold uppercase text-subtle/50">More soon</li>
          </ol>
        </div>

        {/* Bottom bar */}
        <div className="absolute inset-x-0 bottom-6 mx-auto flex max-w-7xl items-end justify-between px-6">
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
                <ArrowUp size={15} />
              </ArrowBtn>
              <ArrowBtn label="Next project" onClick={() => goTo(active + 1)} disabled={active === n - 1}>
                <ArrowDown size={15} />
              </ArrowBtn>
            </div>
          </div>
          <ProjectCta project={current} />
        </div>
      </div>
    </div>
  );
}

function DrumCard({
  project,
  index,
  pos,
  cardH,
  radius,
  onSelect,
}: {
  project: Project;
  index: number;
  pos: MotionValue<number>;
  cardH: number;
  radius: number;
  onSelect: () => void;
}) {
  // Cards after the active one sit below and tilt away, like the face of a turning drum.
  const transform = useTransform(
    pos,
    (p) => `translateZ(${-radius}px) rotateX(${(p - index) * STEP}deg) translateZ(${radius}px)`,
  );
  const opacity = useTransform(pos, (p) => Math.max(0, 1 - Math.abs(index - p) * 0.42));
  const shade = useTransform(pos, (p) => Math.min(0.75, Math.abs(index - p) * 0.7));
  const glow = useTransform(pos, (p) => Math.max(0, 1 - Math.abs(index - p) * 2));
  const [isActive, setIsActive] = useState(index === 0);
  useMotionValueEvent(pos, "change", (p) => setIsActive(Math.abs(index - p) < 0.5));

  return (
    <motion.article
      style={{ transform, opacity, height: cardH, marginTop: -cardH / 2 }}
      className="absolute inset-x-0 top-1/2 [backface-visibility:hidden]"
      aria-hidden={!isActive}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px z-10 rounded-[22px]"
        style={{ opacity: glow, boxShadow: "0 0 0 1.5px var(--cyan), 0 0 50px -6px var(--cyan), 0 40px 120px -40px var(--cyan)" }}
      />
      <CardFace project={project} />
      <motion.div className="pointer-events-none absolute inset-0 z-10 rounded-[22px] bg-bg" style={{ opacity: shade }} />
      {!isActive && (
        <button type="button" tabIndex={-1} onClick={onSelect} className="absolute inset-0 z-20 cursor-pointer" aria-label={`Show ${project.title}`} />
      )}
    </motion.article>
  );
}

/** Card face: screenshot when available, otherwise text + an animated diagram. */
function CardFace({ project, compact = false }: { project: Project; compact?: boolean }) {
  const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-elevated">
      {/* window chrome */}
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-cyan/70" />
        </span>
        <span className="min-w-0 truncate font-mono text-[11px] text-subtle">~/projects/{slug}</span>
        <span className="ml-auto shrink-0">
          <StatusPill status={project.status} />
        </span>
      </div>

      {project.image ? (
        <div className="flex flex-1 flex-col">
          <div className="relative flex-1 min-h-[200px]">
            <Image src={project.image} alt={`${project.title} screenshot`} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover object-top" />
          </div>
          {compact && (
            <div className="flex items-center justify-between gap-3 border-t border-line bg-bg/50 px-5 py-3.5">
              <p className="truncate font-semibold text-fg">{project.title}</p>
              <ProjectCta project={project} compact />
            </div>
          )}
        </div>
      ) : (
        <div className={`grid min-h-0 flex-1 ${compact ? "grid-rows-[170px_auto]" : project.points?.length ? "grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]" : "grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"}`}>
          {compact && project.visual && (
            <div className="relative border-b border-line bg-bg/40 p-3">
              <div aria-hidden className="bg-hex absolute inset-0 opacity-40" />
              <ProjectArt kind={project.visual} className="relative" />
            </div>
          )}
          <div className={`flex min-h-0 min-w-0 flex-col ${compact ? "p-5" : "p-6"}`}>
            <p className="font-mono text-[11px] text-cyan">project/{project.index}</p>
            <h3 className={`mt-2 font-semibold leading-[1.05] tracking-[-0.035em] text-fg ${compact ? "text-2xl" : project.points?.length ? "text-3xl" : "text-3xl xl:text-4xl"}`}>
              {project.title}
            </h3>
            {project.subtitle && <p className="mt-2 font-mono text-[11px] text-emerald">{project.subtitle}</p>}
            <p className="mt-3 text-sm leading-relaxed text-muted">{project.summary}</p>
            {project.points && (
              <ul className="mt-3 space-y-1.5 text-[13px] leading-snug text-muted">
                {project.points.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span aria-hidden className="text-cyan">—</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}
            {project.stack.length > 0 && (
              <ul className="mt-auto flex flex-wrap gap-1.5 pt-4" aria-label="Tech stack">
                {/* The drum card has a fixed height; the full stack is listed beside it, so cap the chips there. */}
                {(compact ? project.stack : project.stack.slice(0, MAX_CARD_CHIPS)).map((s) => (
                  <li key={s} className="rounded-md border border-line bg-bg/60 px-2 py-0.5 font-mono text-[11px] text-fg">
                    {s}
                  </li>
                ))}
                {!compact && project.stack.length > MAX_CARD_CHIPS && (
                  <li
                    className="rounded-md border border-dashed border-line-strong px-2 py-0.5 font-mono text-[11px] text-muted"
                    title={project.stack.slice(MAX_CARD_CHIPS).join(", ")}
                  >
                    +{project.stack.length - MAX_CARD_CHIPS}
                  </li>
                )}
              </ul>
            )}
            {compact && (
              <div className={`${project.stack.length > 0 ? "mt-5" : "mt-auto pt-5"} flex items-center justify-between gap-3 border-t border-line pt-4`}>
                <ProjectCta project={project} compact />
              </div>
            )}
          </div>
          {!compact && project.visual && (
            <div className="relative border-l border-line bg-bg/40 p-4">
              <div aria-hidden className="bg-hex absolute inset-0 opacity-40" />
              <ProjectArt kind={project.visual} className="relative" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusStyle[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${status === "Live" ? "animate-blink" : ""}`} />
      {status}
    </span>
  );
}

function ProjectCta({ project, compact = false }: { project: Project; compact?: boolean }) {
  const href = project.demo ?? project.repo;
  const cls = `group inline-flex items-center gap-2 rounded-full bg-cyan font-semibold text-accent-ink shadow-[0_0_30px_-8px_var(--cyan)] transition-transform hover:-translate-y-0.5 ${
    compact ? "px-4 py-2 text-xs" : "px-5 py-2.5 text-sm"
  }`;
  if (!href) {
    return (
      <a href="#contact" className={cls}>
        Ask about this build
        <ArrowRight size={compact ? 14 : 15} className="transition-transform group-hover:translate-x-0.5" />
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {project.demo ? "Visit the site" : "View repository"}
      <ArrowUpRight size={compact ? 14 : 15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">{label}</dt>
      <dd className="mt-1.5 leading-snug text-fg">{children}</dd>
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

/* ───────────── Mobile & tablet: stacked cards ───────────── */

function StackedList() {
  return (
    <ul className="grid grid-cols-1 gap-5 px-4 pb-24 pt-10 sm:px-6 md:grid-cols-2 lg:hidden">
      {projects.map((p, i) => (
        <li key={p.title} className="min-w-0">
          <FadeIn delay={(i % 2) * 0.06} className="h-full">
            <div className="h-full">
              <CardFace project={p} compact />
            </div>
          </FadeIn>
        </li>
      ))}
    </ul>
  );
}
