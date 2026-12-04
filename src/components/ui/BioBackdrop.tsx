"use client";

import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: "cyan" | "emerald" | "neutral";
}

/**
 * Subtle, theme-adaptive biomedical & bioinformatics backdrop:
 * - Dual-scale clinical ECG calibration grid (CSS)
 * - Slowly drifting molecular / bioinformatics network graph (Canvas)
 * Automatically adapts to dark/light mode, pauses when tab is hidden,
 * and renders a single static frame when `prefers-reduced-motion` is set.
 */
export function BioBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    let palette = readPalette();
    function readPalette() {
      const isLight = document.documentElement.classList.contains("light");
      return isLight
        ? {
            cyan: "rgba(8, 145, 178, 0.32)",
            emerald: "rgba(5, 150, 105, 0.28)",
            neutral: "rgba(10, 12, 13, 0.16)",
            edgeRgb: "8, 145, 178",
            edgeAlpha: 0.12,
          }
        : {
            cyan: "rgba(34, 211, 238, 0.32)",
            emerald: "rgba(16, 185, 129, 0.28)",
            neutral: "rgba(236, 239, 240, 0.15)",
            edgeRgb: "34, 211, 238",
            edgeAlpha: 0.11,
          };
    }

    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      if (reduceMotion) drawFrame();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let nodes: Node[] = [];
    const buildNodes = () => {
      const count = Math.min(30, Math.max(14, Math.floor((width * height) / 58_000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: i % 5 === 0 ? 2.6 : 1.7,
        kind: i % 4 === 0 ? "cyan" : i % 6 === 0 ? "emerald" : "neutral",
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
      if (reduceMotion) drawFrame();
    };

    const drawHexRing = (cx: number, cy: number, radius: number, stroke: string) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + radius * Math.cos(angle);
        const py = cy + radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    };

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const linkDist = Math.min(185, Math.max(125, width * 0.13));

      // Connect nearby molecular/network vertices
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * palette.edgeAlpha;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${palette.edgeRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      // Draw nodes + occasional subtle benzene/hex ring around anchor nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const fill = n.kind === "cyan" ? palette.cyan : n.kind === "emerald" ? palette.emerald : palette.neutral;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();

        if (i % 7 === 0) {
          drawHexRing(n.x, n.y, 11, fill);
        }
      }
    }

    const tick = () => {
      if (!document.hidden) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = width + 20;
          else if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          else if (n.y > height + 20) n.y = -20;
        }
        drawFrame();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduceMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener("resize", resize);
      themeObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Soft biomedical ambient glow (cyan + clinical emerald) */}
      <div className="absolute -left-24 top-[18%] h-[420px] w-[420px] rounded-full bg-cyan/[0.05] blur-[120px] light:bg-cyan/[0.06]" />
      <div className="absolute -right-24 top-[62%] h-[380px] w-[380px] rounded-full bg-emerald/[0.045] blur-[120px] light:bg-emerald/[0.055]" />

      {/* Gentle molecular / bioinformatics network */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
