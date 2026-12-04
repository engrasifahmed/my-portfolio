"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { contact, footer, navLinks, profile, socials } from "@/data/portfolioData";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialIcon } from "@/components/icons/SocialIcon";
import { CircleBadge } from "@/components/ui/CircleBadge";

/** Copy with a fallback for contexts where the async Clipboard API is blocked. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function Contact() {
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const notify = (msg: string, ok = true) => {
    setToast({ msg, ok });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  };

  const onCopy = async (email: string) => {
    const ok = await copyText(email);
    notify(ok ? `Copied ${email}` : `Couldn't copy — ${email}`, ok);
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 px-4 pt-24 sm:px-6 md:pt-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeading id="contact-title" index="05" label="Contact" codon="TAA" title={contact.heading} />

        <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
          <FadeIn className="space-y-8">
            <div>
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Currently open to</p>
              <ul className="space-y-3">
                {contact.openings.map((o) => (
                  <li key={o.title} className="rounded-xl border border-emerald/30 bg-emerald/5 p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-fg">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald" /> {o.title}
                    </p>
                    <p className="mt-1 pl-3.5 font-mono text-xs text-muted">{o.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Email</p>
              <ul className="space-y-2">
                {[
                  { label: "Personal", email: profile.emails.personal },
                  { label: "Academic", email: profile.emails.academic },
                ].map((e) => (
                  <li key={e.email}>
                    <button
                      type="button"
                      onClick={() => onCopy(e.email)}
                      aria-label={`Copy ${e.label.toLowerCase()} email ${e.email}`}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3 text-left transition-colors hover:border-cyan/50"
                    >
                      <span className="min-w-0">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-subtle">{e.label}</span>
                        <span className="block truncate text-sm text-fg">{e.email}</span>
                      </span>
                      <Copy size={15} className="shrink-0 text-subtle transition-colors group-hover:text-cyan" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="flex flex-wrap gap-3" aria-label="Social links">
              {socials.map((s) => (
                <li key={s.kind}>
                  <CircleBadge
                    label={s.label}
                    href={s.href}
                    external={s.kind !== "email"}
                    icon={<SocialIcon kind={s.kind} size={15} />}
                  />
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn delay={0.08}>
            <MessageForm onSent={() => notify("Opening your email app…")} />
          </FadeIn>
        </div>
      </div>

      <Footer />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="flex items-center gap-2.5 rounded-full border border-line-strong bg-elevated px-4 py-2.5 text-sm text-fg shadow-2xl shadow-black/30"
            >
              <span
                className={`grid h-5 w-5 place-items-center rounded-full ${toast.ok ? "bg-emerald/20 text-emerald" : "bg-red-500/20 text-red-400"}`}
              >
                <Check size={12} />
              </span>
              {toast.msg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/**
 * Static-site friendly form: composes an email in the visitor's mail client.
 * Swap `onSubmit` for a server action / form service later if you want in-page delivery.
 */
function MessageForm({ onSent }: { onSent: () => void }) {
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const topic = String(data.get("topic") ?? "");
    const message = String(data.get("message") ?? "").trim();
    const subject = `[Portfolio] ${topic} — ${name}`;
    const body = `${message}\n\n— ${name}${from ? ` (${from})` : ""}`;
    window.location.href = `mailto:${profile.emails.personal}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    onSent();
  };

  const field =
    "w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm text-fg placeholder:text-subtle outline-none transition-colors focus:border-cyan/60 focus:ring-2 focus:ring-cyan/20";

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-card p-5 md:p-7" aria-label="Send a message">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-subtle">Name</span>
          <input name="name" required autoComplete="name" className={field} placeholder="Jane Doe" />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-subtle">Email</span>
          <input name="email" type="email" required autoComplete="email" className={field} placeholder="jane@lab.org" />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-subtle">Topic</span>
        <select name="topic" className={field} defaultValue="Internship">
          <option>Internship</option>
          <option>Research collaboration</option>
          <option>Master&apos;s opportunity</option>
          <option>Other</option>
        </select>
      </label>
      <label className="mt-4 block">
        <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-subtle">Message</span>
        <textarea name="message" required rows={5} className={`${field} resize-y`} placeholder="Tell me about the role or project…" />
      </label>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-subtle">Opens your email app with the message pre-filled.</p>
        <button
          type="submit"
          className="group inline-flex items-center gap-2 rounded-full bg-cyan px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-[0_0_30px_-8px_var(--cyan)] transition-transform hover:-translate-y-0.5"
        >
          Send message
          <Send size={14} className="transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </form>
  );
}

const noopSubscribe = () => () => {};
const getClientYearLabel = () => {
  const currentYear = new Date().getFullYear();
  return currentYear > footer.year ? `${footer.year}–${currentYear}` : String(footer.year);
};
const getServerYearLabel = () => String(footer.year);

function Footer() {
  const yearLabel = useSyncExternalStore(noopSubscribe, getClientYearLabel, getServerYearLabel);
  const orcid = socials.find((s) => s.kind === "orcid");

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <footer className="mx-auto mt-28 max-w-7xl border-t border-line py-8">
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-fg">{profile.name}</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-subtle">{footer.note}</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-muted transition-colors hover:text-fg">
              {l.label}
            </a>
          ))}
        </nav>
        <ul className="flex gap-2" aria-label="Social links">
          {socials.map((s) => (
            <li key={s.kind}>
              <a
                href={s.href}
                {...(s.kind !== "email" && { target: "_blank", rel: "noreferrer" })}
                aria-label={s.label}
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                <SocialIcon kind={s.kind} size={15} />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-8 flex items-center justify-between gap-4 font-mono text-[11px] text-subtle">
        <span>© {yearLabel} {profile.name}</span>
        <button type="button" onClick={toTop} className="group inline-flex items-center gap-1.5 hover:text-fg">
          Back to top <ArrowUp size={12} className="transition-transform group-hover:-translate-y-0.5" />
        </button>
        {orcid && (
          <a href={orcid.href} target="_blank" rel="noreferrer" className="hidden items-center gap-1 hover:text-fg sm:inline-flex">
            ORCID <ArrowUpRight size={11} />
          </a>
        )}
      </div>
    </footer>
  );
}
