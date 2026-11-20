import { ArrowDown, ArrowRight } from "lucide-react";
import { intro, profile } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { DotSphere } from "@/components/ui/DotSphere";

export function Intro() {
  return (
    <section id="intro" aria-label="Introduction" className="relative overflow-hidden px-4 py-28 sm:px-6 md:py-40">
      <DotSphere className="absolute -right-24 top-1/2 h-[460px] w-[460px] -translate-y-1/2 opacity-60 md:right-0 md:h-[560px] md:w-[560px]" />
      <div className="relative mx-auto max-w-7xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">{"// Intro"}</p>

        <ScrollWords
          text={intro.statement}
          highlight={intro.highlight}
          className="mt-8 max-w-5xl text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-fg md:text-5xl md:leading-[1.1]"
        />

        <FadeIn className="mt-12 max-w-md md:ml-auto md:mr-[8%]">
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
