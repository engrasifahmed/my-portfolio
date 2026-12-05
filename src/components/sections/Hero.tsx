"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { profile, socials } from "@/data/portfolioData";
import { SocialIcon } from "@/components/icons/SocialIcon";
import { DotSphere } from "@/components/ui/DotSphere";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Hero recedes as you scroll past it.
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.9]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative h-[max(100svh,calc(530px_+_min(36svh,300px,68vw)))] min-h-[620px] overflow-hidden md:h-[100svh]"
    >
      <h1 id="hero-title" className="sr-only">
        {profile.name}, {profile.headline}
      </h1>

      <motion.div style={{ scale, opacity }} className="absolute inset-0 origin-top">
        {/* Backdrop */}
        <motion.div style={{ y: bgY }} className="absolute inset-0 light:z-[5]">
          <HeroBackdrop />
        </motion.div>
        <div aria-hidden className="bg-lines absolute inset-0 opacity-40" />
        {/* Subtle biomedical ECG telemetry baseline across the lower hero */}
        <svg
          aria-hidden
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-[22%] h-20 w-full opacity-25 [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)] light:opacity-35"
        >
          <path
            d="M0 64 H260 L278 64 L288 46 L298 64 L314 64 L322 72 L334 14 L346 102 L356 64 L376 64 L390 50 L404 64 H740 L758 64 L768 46 L778 64 L794 64 L802 72 L814 14 L826 102 L836 64 L856 64 L870 50 L884 64 H1200"
            fill="none"
            stroke="var(--cyan)"
            strokeWidth="1.25"
            strokeDasharray="6 6"
            className="animate-dash"
          />
        </svg>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg via-bg/70 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg/80 to-transparent" />

        {/* Name marquee */}
        <div className="absolute inset-x-0 top-[calc(192px_+_min(36svh,300px,68vw))] md:top-1/2 md:-translate-y-[60%]">
          <NameMarquee text={profile.name} />
        </div>

        {/* Availability */}
        <motion.a
          href="#contact"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7, ease }}
          className="absolute left-4 top-[84px] z-10 inline-flex max-w-[calc(100%-2rem)] items-start gap-2.5 rounded-2xl border border-cyan/30 bg-bg/60 px-3.5 py-2 text-xs leading-snug text-fg backdrop-blur-md transition-colors hover:border-cyan/70 sm:left-6 sm:max-w-md md:top-28"
        >
          <span className="relative mt-1 flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-cyan/60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
          </span>
          {profile.availability}
        </motion.a>

        {/* Bottom row */}
        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-7xl flex-col-reverse items-start justify-between gap-6 px-4 pb-16 sm:px-6 md:flex-row md:items-end md:pb-12">
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="flex gap-2"
            aria-label="Social links"
          >
            {socials.map((s) => (
              <li key={s.kind}>
                <a
                  href={s.href}
                  {...(s.kind !== "email" && { target: "_blank", rel: "noreferrer" })}
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-line bg-bg/50 text-muted backdrop-blur transition-colors hover:border-cyan/60 hover:text-cyan light:border-line-strong light:bg-elevated/90 light:text-fg/80"
                >
                  <SocialIcon kind={s.kind} size={16} />
                </a>
              </li>
            ))}
          </motion.ul>

          <div className="md:text-right">
            {profile.heroLines.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ delay: 0.35 + i * 0.12, duration: 0.9, ease }}
                  className={`block text-3xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-4xl md:text-5xl ${
                    i === 0 ? "text-cyan" : "text-fg"
                  }`}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </div>
        </div>

        <a
          href="#intro"
          className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 font-mono text-[10px] tracking-[0.25em] text-subtle transition-colors hover:text-fg md:flex"
        >
          SCROLL
          <ArrowDown size={13} className="animate-nudge" />
        </a>
      </motion.div>
    </section>
  );
}

/** Portrait if present; otherwise a large rotating dot sphere. */
function HeroBackdrop() {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="absolute inset-0">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--spot),transparent_65%)]" />
        <DotSphere className="absolute left-1/2 top-1/2 h-[min(90vh,900px)] w-[min(90vh,900px)] -translate-x-1/2 -translate-y-1/2 opacity-70" points={1400} />
      </div>
    );
  }
  return (
    <>
      {/* Dark theme: the ~700px photo at roughly native size, dimmed grayscale, edges faded into the
          near-black page. Hidden in light mode, where its grey studio backdrop can't fade into white. */}
      <div className="absolute bottom-0 left-1/2 aspect-square h-[min(100%,820px)] -translate-x-1/2 [mask-image:radial-gradient(ellipse_50%_52%_at_50%_45%,#000_38%,transparent_100%)] light:hidden">
        <Image
          src={profile.portrait}
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 820px, 100vh"
          onError={() => setFailed(true)}
          className="object-cover object-top brightness-[0.6] grayscale"
        />
      </div>

      {/* Light theme: a full-colour portrait framed as a "cell" with a slowly turning orbit ring. */}
      <div className="absolute left-1/2 top-[176px] hidden aspect-square w-[min(36svh,300px,68vw)] -translate-x-1/2 md:top-[max(210px,24%)] md:w-[min(42vh,380px,74vw)] light:block">
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          className="absolute -inset-[9%] h-[118%] w-[118%] animate-[spin_40s_linear_infinite] motion-reduce:animate-none"
        >
          <circle cx="50" cy="50" r="49" fill="none" stroke="var(--cyan)" strokeOpacity="0.5" strokeWidth="0.3" strokeDasharray="1 2.2" />
          <circle cx="50" cy="1" r="1.2" fill="var(--cyan)" />
          <circle cx="99" cy="50" r="0.9" fill="var(--emerald)" />
        </svg>
        <div className="relative h-full w-full overflow-hidden rounded-full shadow-[0_0_0_1px_rgb(8_145_178/0.35),0_0_0_10px_rgb(8_145_178/0.06),0_30px_80px_-20px_rgb(8_145_178/0.45)]">
          <Image
            src={profile.portrait}
            alt=""
            fill
            sizes="(min-width: 768px) 400px, 74vw"
            onError={() => setFailed(true)}
            className="object-cover object-top"
          />
        </div>
      </div>
    </>
  );
}

/**
 * Oversized name banner. Drifts continuously, speeds up with scroll velocity
 * and flips direction with scroll direction. A glint layer sweeps over it.
 */
function NameMarquee({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const marqueeRef = useRef<HTMLDivElement>(null);
  const inViewRef = useRef(true);
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const direction = useRef(-1);

  useEffect(() => {
    const el = marqueeRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      inViewRef.current = entry.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const COPIES = 4;
  const x = useTransform(baseX, (v) => `${wrap(-100 / COPIES, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce || !inViewRef.current) return;
    const b = boost.get();
    if (b < -0.05) direction.current = 1;
    else if (b > 0.05) direction.current = -1;
    const step = direction.current * 1.4 * (delta / 1000) * (1 + Math.abs(b));
    baseX.set(baseX.get() + step);
  });

  const row = (extra: string) => (
    <motion.div style={{ x }} className={`flex w-max ${extra}`}>
      {Array.from({ length: COPIES }, (_, i) => (
        <span key={i} className="flex items-center whitespace-nowrap pr-[0.3em]">
          {text}
          <span className="pl-[0.3em] opacity-60">—</span>
        </span>
      ))}
    </motion.div>
  );

  return (
    <motion.div
      ref={marqueeRef}
      aria-hidden
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 1.1, ease }}
      className="relative select-none text-[clamp(2.75rem,14vw,5rem)] font-semibold leading-none tracking-[-0.05em] md:text-[clamp(5rem,19vw,17rem)]"
    >
      {row("text-cyan/90")}
      <div className="absolute inset-0 [&_span]:shine-text [&_span]:animate-glint">{row("")}</div>
    </motion.div>
  );
}

function wrap(min: number, max: number, v: number) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}
