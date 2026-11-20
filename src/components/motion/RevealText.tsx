"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ElementType } from "react";

interface RevealTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  delay?: number;
  stagger?: number;
}

/** Words slide up from behind a mask, one after another, when scrolled into view. */
export function RevealText({ text, as: Tag = "h2", className, id, delay = 0, stagger = 0.05 }: RevealTextProps) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
        transition={{ staggerChildren: stagger, delayChildren: delay }}
      >
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: reduce ? { opacity: 0 } : { y: "105%" },
                show: reduce ? { opacity: 1 } : { y: "0%" },
              }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              {w}
            </motion.span>
            {i < words.length - 1 && " "}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
