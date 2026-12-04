"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, FileText, Users } from "lucide-react";
import { useId, useState } from "react";
import { publication } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Heartbeat } from "@/components/ui/Heartbeat";

export function Research() {
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const p = publication;
  const automated = p.automatedPct;
  const deferred = p.deferredPct;

  return (
    <section id="research" aria-labelledby="research-title" className="scroll-mt-20 px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          id="research-title"
          index="01"
          label="Featured Research Publication"
          codon="ATG"
          title="Teaching clinical models when to defer to a human."
        />

        <div className="-mt-6 mb-10 md:-mt-8">
          <Heartbeat />
        </div>

        <FadeIn>
          <article className="relative overflow-hidden rounded-3xl border border-line bg-card">
            <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan to-transparent" />
            <div aria-hidden className="pointer-events-none absolute -top-40 right-0 h-80 w-80 rounded-full bg-cyan/10 blur-[110px]" />

            {/* Subtle editorial uncertainty-distribution & calibrated triage watermark */}
            <svg
              aria-hidden
              viewBox="0 0 360 180"
              className="pointer-events-none absolute right-4 top-6 hidden h-40 w-80 opacity-20 light:opacity-25 md:block"
            >
              {/* Axes */}
              <path d="M24 156 H336 M24 156 V24" fill="none" stroke="var(--line-strong)" strokeWidth="1" />
              {/* Shaded "defer to clinician" uncertainty band */}
              <rect x="136" y="28" width="88" height="128" fill="var(--emerald)" fillOpacity="0.14" />
              <path d="M136 28 V156 M224 28 V156" stroke="var(--emerald)" strokeWidth="1" strokeDasharray="3 4" />
              {/* Bimodal clinical risk distributions (low-risk & high-risk) */}
              <path
                d="M24 154 C60 154 78 52 108 52 C138 52 152 152 192 154"
                fill="none"
                stroke="var(--cyan)"
                strokeWidth="1.5"
              />
              <path
                d="M168 154 C208 152 222 62 254 62 C286 62 302 154 336 154"
                fill="none"
                stroke="var(--fg)"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              <text x="180" y="42" textAnchor="middle" className="fill-[var(--emerald)] font-mono text-[8px] uppercase">
                uncertain · defer
              </text>
              <text x="86" y="168" textAnchor="middle" className="fill-[var(--subtle)] font-mono text-[8px]">
                low risk
              </text>
              <text x="272" y="168" textAnchor="middle" className="fill-[var(--subtle)] font-mono text-[8px]">
                high risk
              </text>
            </svg>

            {/* Header */}
            <div className="relative border-b border-line p-6 md:p-10">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded-full border border-cyan/40 bg-cyan/10 px-2.5 py-1 text-cyan">{p.status}</span>
                <span className="rounded-full border border-line px-2.5 py-1 text-muted">{p.paperId}</span>
              </div>
              <h3 className="mt-6 max-w-3xl text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-fg md:text-4xl">
                {p.title}
              </h3>
              <p className="mt-3 text-sm text-fg/90">{p.venue}</p>
              <p className="mt-1 font-mono text-[11px] text-subtle">{p.venueDetail}</p>

              <div className="mt-6 flex gap-3 text-sm leading-relaxed">
                <Users size={16} className="mt-0.5 shrink-0 text-subtle" aria-hidden />
                <p className="text-muted">
                  {p.authors.map((a, i) => (
                    <span key={a}>
                      <span className={a === p.self ? "font-semibold text-fg underline decoration-cyan underline-offset-4" : ""}>
                        {a}
                      </span>
                      {i < p.authors.length - 2 ? ", " : i === p.authors.length - 2 ? ", and " : ""}
                    </span>
                  ))}
                  <span className="mt-1 block font-mono text-[11px] text-subtle">
                    {p.self} · {p.role}
                  </span>
                </p>
              </div>
            </div>

            {/* Metrics */}
            <dl className="relative grid grid-cols-2 border-b border-line lg:grid-cols-4">
              {p.metrics.map((m, i) => (
                <div
                  key={m.label}
                  className={`p-6 md:p-8 ${i % 2 === 0 ? "border-r border-line" : ""} ${i < 2 ? "border-b border-line lg:border-b-0" : ""} ${
                    i === 1 ? "lg:border-r" : ""
                  }`}
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">{m.label}</dt>
                  <dd className="mt-3">
                    <span className="block font-mono text-3xl font-semibold tracking-tight text-fg md:text-4xl">{m.value}</span>
                    <span className="mt-2 block text-xs leading-snug text-muted">{m.detail}</span>
                  </dd>
                </div>
              ))}
            </dl>

            {/* Coverage bar + methods */}
            <div className="relative grid gap-8 p-6 md:grid-cols-2 md:p-10">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Triage routing</p>
                <div
                  className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-line"
                  role="img"
                  aria-label={`${automated}% automated, ${deferred}% deferred to clinicians`}
                >
                  <motion.span
                    className="h-full bg-cyan"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${automated}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.span
                    className="h-full bg-emerald/70"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${deferred}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <div className="mt-3 flex justify-between gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-sm bg-cyan" /> Automated · {automated}%
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-sm bg-emerald/70" /> Human review · {deferred}%
                  </span>
                </div>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Methods</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {p.methods.map((m) => (
                    <li key={m} className="rounded-md border border-line bg-bg/50 px-2.5 py-1 font-mono text-[11px] text-fg">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Actions */}
            <div className="relative flex flex-wrap items-center gap-3 border-t border-line px-6 py-5 md:px-10">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={drawerId}
                className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
              >
                <FileText size={15} />
                {open ? "Hide abstract & methodology" : "Read abstract & methodology"}
                <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
                  <ChevronDown size={16} />
                </motion.span>
              </button>
              {p.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2.5 text-sm font-medium text-fg hover:border-cyan/60"
                >
                  {l.label} <ArrowUpRight size={14} />
                </a>
              ))}
            </div>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={drawerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative overflow-hidden border-t border-line bg-bg/40"
                >
                  <div className="grid gap-10 p-6 md:grid-cols-[180px_minmax(0,1fr)] md:p-10">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan">Abstract</p>
                    <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-muted">
                      {p.dataNote && (
                        <p className="rounded-xl border border-cyan/30 bg-cyan/5 px-4 py-3 font-mono text-xs leading-relaxed text-fg">
                          {p.dataNote}
                        </p>
                      )}
                      {p.abstract.map((para) => (
                        <p key={para.slice(0, 24)}>{para}</p>
                      ))}
                    </div>

                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan">Methodology</p>
                    <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
                      {p.methodology.map((m) => (
                        <li key={m.step} className="bg-bg p-4">
                          <span className="font-mono text-[11px] text-cyan">{m.step}</span>
                          <p className="mt-1 text-sm font-semibold text-fg">{m.title}</p>
                          <p className="mt-1.5 text-xs leading-relaxed text-muted">{m.body}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        </FadeIn>
      </div>
    </section>
  );
}
