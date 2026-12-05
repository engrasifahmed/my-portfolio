import { ArrowDown, ArrowRight } from "lucide-react";
import { intro, profile } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { DnaHelix } from "@/components/ui/DnaHelix";

export function Intro() {
  return (
    <section id="intro" aria-label="Introduction" className="relative overflow-hidden px-4 py-28 sm:px-6 md:py-40">
      <DnaHelix className="absolute -right-10 top-1/2 h-[560px] w-[220px] -translate-y-1/2 opacity-50 sm:right-4 md:right-[6%] md:h-[680px] md:w-[300px] md:opacity-80" turns={3} />
      <div className="relative mx-auto max-w-7xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">{"// Intro"}</p>

        <ScrollWords
          text={intro.statement}
          highlight={intro.highlight}
          className="mt-8 max-w-5xl text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-fg md:text-5xl md:leading-[1.1]"
        />

        <FadeIn className="mt-12 max-w-md md:ml-auto md:mr-[28%] lg:mr-[30%]">
          <p className="text-base leading-relaxed text-muted">{intro.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#research"
              className="group inline-flex items-center gap-2 rounded-full bg-cyan px-5 py-2.5 text-sm font-semibold text-accent-ink transition-transform hover:-translate-y-0.5"
            >
              See my research
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={profile.resumeUrl}
              download="Asif_Ahmed_CV.pdf"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm font-semibold text-fg transition-colors hover:border-cyan/60"
            >
              Download resume
              <ArrowDown size={15} className="transition-transform group-hover:translate-y-0.5" />
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
