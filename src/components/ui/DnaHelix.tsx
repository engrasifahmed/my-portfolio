"use client";

import { useEffect, useRef } from "react";

interface DnaHelixProps {
  className?: string;
  /** Number of full twists drawn along the length. */
  turns?: number;
  /** Base pairs (rungs) per twist. */
  pairsPerTurn?: number;
  /** Radians per second. */
  speed?: number;
  orientation?: "vertical" | "horizontal";
}

const BASES = ["A", "T", "G", "C"] as const;
const PAIR: Record<(typeof BASES)[number], string> = { A: "T", T: "A", G: "C", C: "G" };

/**
 * A rotating DNA double helix drawn on a canvas: two backbones in the accent
 * colours, base-pair rungs between them, depth-shaded for a 3D feel.
 * Pauses off-screen; draws a single still frame for reduced motion.
 */
export function DnaHelix({
  className = "",
  turns = 3,
  pairsPerTurn = 10,
  speed = 0.6,
  orientation = "vertical",
}: DnaHelixProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = turns * pairsPerTurn;
    // Deterministic base sequence so every render looks the same.
    const seq = Array.from({ length: total }, (_, i) => BASES[(i * 7 + (i >> 2)) % 4]);

    let w = 0;
    let h = 0;
    let phase = 0;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let cyan = "#22d3ee";
    let emerald = "#10b981";
    let ink = "#eceff0";

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      cyan = cs.getPropertyValue("--cyan").trim() || cyan;
      emerald = cs.getPropertyValue("--emerald").trim() || emerald;
      ink = cs.getPropertyValue("--muted").trim() || ink;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Map (along, across) helix coordinates to screen space.
    const pt = (along: number, across: number): [number, number] =>
      orientation === "vertical" ? [w / 2 + across, along] : [along, h / 2 + across];

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const length = orientation === "vertical" ? h : w;
      const amp = (orientation === "vertical" ? w : h) * 0.3;
      const pad = length * 0.06;
      const span = length - pad * 2;

      // Backbones as short depth-shaded segments.
      const steps = total * 6;
      for (const offset of [0, Math.PI]) {
        const color = offset === 0 ? cyan : emerald;
        for (let i = 0; i < steps; i++) {
          const t0 = (i / steps) * turns * Math.PI * 2 + phase + offset;
          const t1 = ((i + 1) / steps) * turns * Math.PI * 2 + phase + offset;
          const depth = (Math.sin(t0) + 1) / 2;
          const [x0, y0] = pt(pad + (i / steps) * span, Math.cos(t0) * amp);
          const [x1, y1] = pt(pad + ((i + 1) / steps) * span, Math.cos(t1) * amp);
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.15 + depth * 0.85;
          ctx.lineWidth = 1 + depth * 1.6;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }

      // Rungs: each half coloured by its base, with a node at each backbone.
      ctx.font = `${Math.max(9, amp * 0.13)}px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < total; i++) {
        const along = pad + ((i + 0.5) / total) * span;
        const t = ((i + 0.5) / total) * turns * Math.PI * 2 + phase;
        const a = Math.cos(t) * amp;
        const b = Math.cos(t + Math.PI) * amp;
        const depth = (Math.sin(t) + 1) / 2;
        const depthB = 1 - depth;
        const [ax, ay] = pt(along, a);
        const [bx, by] = pt(along, b);
        const [mx, my] = pt(along, (a + b) / 2);

        ctx.lineWidth = 1.2;
        ctx.globalAlpha = 0.12 + Math.max(depth, depthB) * 0.45;
        ctx.strokeStyle = cyan;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.strokeStyle = emerald;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(bx, by);
        ctx.stroke();

        for (const [x, y, d, c] of [
          [ax, ay, depth, cyan],
          [bx, by, depthB, emerald],
        ] as const) {
          ctx.globalAlpha = 0.2 + d * 0.8;
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(x, y, 1.4 + d * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Base letters on the near side only, so the front reads cleanly.
        if (Math.abs(a - b) > amp * 0.9) {
          const base = seq[i];
          ctx.fillStyle = ink;
          ctx.globalAlpha = 0.25 + depth * 0.5;
          const [lx, ly] = pt(along, a + Math.sign(a) * amp * 0.22);
          ctx.fillText(base, lx, ly);
          ctx.globalAlpha = 0.25 + depthB * 0.5;
          const [rx, ry] = pt(along, b + Math.sign(b) * amp * 0.22);
          ctx.fillText(PAIR[base], rx, ry);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      phase += dt * speed;
      draw();
      if (visible) raf = requestAnimationFrame(tick);
    };

    resize();
    readColors();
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

    const mo = new MutationObserver(() => {
      readColors();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, [turns, pairsPerTurn, speed, orientation]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} />;
}
