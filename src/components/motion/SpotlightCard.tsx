"use client";

import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import type { MouseEvent, ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  /** Spotlight colour (any CSS colour). */
  color?: string;
  size?: number;
}

/**
 * Glass card with a mouse-tracking radial spotlight on the surface
 * and a matching glow on the 1px border.
 */
export function SpotlightCard({
  children,
  className = "",
  color = "rgb(6 182 212 / 0.55)",
  size = 380,
}: SpotlightCardProps) {
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
  };
  const onLeave = () => {
    x.set(-1000);
    y.set(-1000);
  };

  const surface = useMotionTemplate`radial-gradient(${size}px circle at ${x}px ${y}px, var(--spot), transparent 70%)`;
  const border = useMotionTemplate`radial-gradient(${size * 0.75}px circle at ${x}px ${y}px, ${color}, transparent 70%)`;

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`group relative overflow-hidden rounded-2xl border border-line bg-card backdrop-blur-xl transition-colors duration-300 hover:bg-card-hover ${className}`}
    >
      {/* border glow: masked to show only the 1px ring */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: border,
          padding: 1,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: surface }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
