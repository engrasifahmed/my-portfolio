"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { profile, socials } from "@/data/portfolioData";
import { SocialIcon } from "@/components/icons/SocialIcon";
import { Portrait } from "@/components/ui/Portrait";

const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease },
});

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pt-10 md:pt-16">
      <div aria-hidden className="bg-grid mask-fade pointer-events-none absolute inset-0 -z-10 opacity-50" />

      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end lg:gap-16">
        <div>
          <motion.a
            {...rise(0)}
            href="#contact"
            className="group inline-flex max-w-full items-start gap-2.5 rounded-2xl border border-emerald/30 bg-emerald/10 px-3.5 py-2 text-xs font-medium leading-snug text-emerald transition-colors hover:border-emerald/60 sm:rounded-full"
          >
            <span className="relative mt-1 flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-emerald/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
            </span>
            <span>{profile.availability}</span>
          </motion.a>

          <motion.p {...rise(0.08)} className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
            <span className="text-cyan">{"//"}</span> Portfolio · {profile.location}
          </motion.p>

          <motion.h1
            {...rise(0.14)}
            id="hero-title"
            className="mt-4 text-[clamp(3rem,10vw,7rem)] font-semibold leading-[0.92] tracking-[-0.055em] text-fg"
          >
            {profile.name}
            <span className="text-cyan">.</span>
          </motion.h1>

          <motion.p
            {...rise(0.22)}
            className="mt-6 max-w-2xl text-balance text-xl font-medium leading-snug tracking-tight text-fg/90 md:text-2xl"
          >
            {profile.headline}
          </motion.p>

          <motion.p {...rise(0.3)} className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            {profile.subheadline}
          </motion.p>

          <motion.div {...rise(0.38)} className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#research"
              className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-sm font-semibold text-bg transition-transform hover:-translate-y-0.5"
            >
              View research
              <ArrowDownRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm font-semibold text-fg transition-colors hover:border-cyan/60"
            >
              Selected work
            </a>
          </motion.div>

          <motion.ul {...rise(0.46)} className="mt-10 flex flex-wrap gap-x-6 gap-y-3" aria-label="Social links">
            {socials.map((s) => (
              <li key={s.kind}>
                <a
                  href={s.href}
                  {...(s.kind !== "email" && { target: "_blank", rel: "noreferrer" })}
                  className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
                >
                  <SocialIcon kind={s.kind} size={16} />
                  <span className="underline decoration-line-strong underline-offset-4 group-hover:decoration-cyan">
                    {s.label}
                  </span>
                  <ArrowUpRight size={13} className="text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div {...rise(0.3)} className="mx-auto w-full max-w-[300px] lg:max-w-none">
          <Portrait />
        </motion.div>
      </div>

      <Marquee text={profile.marquee} />
    </section>
  );
}

function Marquee({ text }: { text: string }) {
  const items = Array.from({ length: 6 }, () => text);
  return (
    <div aria-hidden className="mask-fade-x mt-20 overflow-hidden border-y border-line py-5 md:mt-24">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {[...items, ...items].map((t, i) => (
          <span
            key={i}
            className={`whitespace-nowrap pr-6 text-3xl font-semibold tracking-[-0.03em] md:text-5xl ${
              i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--line-strong)]" : "text-fg/80"
            }`}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
