"use client";

import { motion } from "framer-motion";
import { RevealText } from "@/components/motion/RevealText";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  id?: string;
}

/** Accent rule + `// 01 · LABEL`, then a large title revealed word by word. */
export function SectionHeading({ index, label, title, description, id }: SectionHeadingProps) {
  return (
    <div className="mb-12 md:mb-16">
      <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-cyan">
        <motion.span
          aria-hidden
          className="h-px w-10 origin-left bg-cyan"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
        <span>
          {`// ${index}`} <span className="text-subtle">·</span> {label}
        </span>
      </p>
      <RevealText
        id={id}
        text={title}
        delay={0.1}
        className="mt-5 max-w-4xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-fg md:text-6xl"
      />
      {description && <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">{description}</p>}
    </div>
  );
}
