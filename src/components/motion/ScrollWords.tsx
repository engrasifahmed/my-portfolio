"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

interface ScrollWordsProps {
  text: string;
  /** Substring rendered in the accent colour. */
  highlight?: string;
  className?: string;
}

/** Each word brightens as the paragraph scrolls through the viewport. */
export function ScrollWords({ text, highlight, className }: ScrollWordsProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });

  const hlStart = highlight ? text.indexOf(highlight) : -1;
  const hlEnd = hlStart >= 0 && highlight ? hlStart + highlight.length : -1;

  const words = splitWords(text, hlStart, hlEnd);

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map(({ w, accent }, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} accent={accent}>
            {w}
          </Word>
        ))}
      </span>
    </p>
  );
}

function Word({
  children,
  progress,
  range,
  accent,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  accent: boolean;
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <>
      <motion.span style={{ opacity }} className={accent ? "text-cyan" : undefined}>
        {children}
      </motion.span>{" "}
    </>
  );
}

/** Splits on spaces and flags words whose start offset falls inside [hlStart, hlEnd). */
function splitWords(text: string, hlStart: number, hlEnd: number) {
  const out: { w: string; accent: boolean }[] = [];
  let offset = 0;
  for (const w of text.split(" ")) {
    out.push({ w, accent: hlStart >= 0 && offset >= hlStart && offset < hlEnd });
    offset += w.length + 1;
  }
  return out;
}
