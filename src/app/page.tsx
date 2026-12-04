import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { Research } from "@/components/sections/Research";
import { Projects } from "@/components/sections/Projects";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";
import { GenomeRail } from "@/components/ui/GenomeRail";
import { SequenceStrip } from "@/components/ui/SequenceStrip";
import { BioBackdrop } from "@/components/ui/BioBackdrop";
import { PortfolioAssistant } from "@/components/PortfolioAssistant";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-fg focus:px-3 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <BioBackdrop />
      <Navbar />
      <GenomeRail />
      <main id="main" className="overflow-x-clip">
        <Hero />
        <SequenceStrip messages={["ASIFAHMED", "DATASCIENCE"]} caption="Asif Ahmed · encoded in DNA" />
        <Intro />
        <Research />
        <Projects />
        <About />
        <Experience />
        <SequenceStrip messages={["HEALTHDATA", "MACHINELEARNING"]} caption="Biology × code" className="mt-8" />
        <Contact />
      </main>
      <PortfolioAssistant />
    </>
  );
}
