"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";

const RUNGS = 44;
const H = 440;
const W = 18;

/**
 * Fixed scroll-progress indicator drawn as a DNA strand on the right edge:
 * base pairs light up from top to bottom as you read down the page.
 */
export function GenomeRail() {
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const clipPath = useTransform(fill, (v) => `inset(0 0 ${((1 - v) * 100).toFixed(2)}% 0)`);

  const strand = (phase: number) =>
    Array.from({ length: 89 }, (_, i) => {
      const y = (i / 88) * H;
      const x = W / 2 + Math.sin((y / H) * Math.PI * 6 + phase) * (W / 2 - 2);
      return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
    }).join(" ");

  const rungs = Array.from({ length: RUNGS }, (_, i) => {
    const y = ((i + 0.5) / RUNGS) * H;
    const t = (y / H) * Math.PI * 6;
    // Rounded so server and client render identical attribute strings.
    const r2 = (v: number) => Math.round(v * 100) / 100;
    const x1 = r2(W / 2 + Math.sin(t) * (W / 2 - 2));
    const x2 = r2(W / 2 + Math.sin(t + Math.PI) * (W / 2 - 2));
    return { y: r2(y), x1, x2 };
  });

  const helix = (dim: boolean) => (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="none">
      <path d={strand(0)} fill="none" stroke={dim ? "var(--line-strong)" : "var(--cyan)"} strokeWidth="1.2" />
      <path d={strand(Math.PI)} fill="none" stroke={dim ? "var(--line-strong)" : "var(--emerald)"} strokeWidth="1.2" />
      {rungs.map((r) => (
        <line
          key={r.y}
          x1={r.x1}
          x2={r.x2}
          y1={r.y}
          y2={r.y}
          stroke={dim ? "var(--line)" : "var(--cyan)"}
          strokeOpacity={dim ? 1 : 0.6}
          strokeWidth="1"
        />
      ))}
    </svg>
  );

  return (
    <div aria-hidden className="pointer-events-none fixed right-2 top-1/2 z-40 hidden h-[50vh] w-[14px] -translate-y-1/2 xl:block">
      {helix(true)}
      <motion.div className="absolute inset-0" style={{ clipPath }}>
        <div className="h-full w-full [filter:drop-shadow(0_0_4px_var(--cyan))]">{helix(false)}</div>
      </motion.div>
    </div>
  );
}
