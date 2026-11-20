"use client";

import { useEffect, useRef } from "react";

interface DotSphereProps {
  className?: string;
  points?: number;
  /** Radians per second. */
  speed?: number;
}

/**
 * A slowly rotating sphere of dots drawn on a canvas, tinted with the
 * current accent colour. Pauses when off-screen; static for reduced motion.
 */
export function DotSphere({ className = "", points = 700, speed = 0.18 }: DotSphereProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Fibonacci sphere: evenly distributed unit vectors.
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pts = Array.from({ length: points }, (_, i) => {
      const y = 1 - (i / (points - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      return [Math.cos(t) * r, y, Math.sin(t) * r] as const;
    });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let color = "#22d3ee";
    let angle = 0.6;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let frame = 0;

    const readColor = () => {
      color = getComputedStyle(canvas).color || color;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.42;
      const cx = w / 2;
      const cy = h / 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tilt = 0.35;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      ctx.fillStyle = color;
      for (const [x, y, z] of pts) {
        // rotate around Y, then tilt around X
        const x1 = x * cos + z * sin;
        const z1 = -x * sin + z * cos;
        const y1 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        const depth = (z2 + 1) / 2; // 0 back → 1 front
        ctx.globalAlpha = 0.08 + depth * 0.75;
        const size = 0.6 + depth * 1.3;
        ctx.fillRect(cx + x1 * R, cy + y1 * R, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      angle += dt * speed;
      if (++frame % 60 === 0) readColor();
      draw();
      if (visible) raf = requestAnimationFrame(tick);
    };

    resize();
    readColor();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    // Recolour immediately on theme change.
    const mo = new MutationObserver(() => {
      readColor();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, [points, speed]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none text-cyan ${className}`} />;
}
