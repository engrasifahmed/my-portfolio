"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Bot, CheckCircle2, RotateCcw, Sparkles, Square, X } from "lucide-react";
import { Fragment, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { profile } from "@/data/portfolioData";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
  error?: boolean;
}

const FIRST_NAME = profile.name.split(" ")[0];

const STARTER_PROMPTS = [
  {
    label: "Heart failure triage paper",
    prompt: `Summarize ${FIRST_NAME}'s heart failure readmission research and key metrics.`,
  },
  {
    label: "Internship AI agent",
    prompt: "How does his Internship Search AI Agent prevent hallucinations?",
  },
  {
    label: "Availability & stack",
    prompt: `When is ${FIRST_NAME} available for an internship, and what is his core ML stack?`,
  },
  {
    label: "Check role fit",
    prompt: `Evaluate ${FIRST_NAME}'s fit for this role (paste job description below):\n`,
    prefillOnly: true,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

function renderInline(text: string) {
  const cleaned = text.replace(/<br\s*\/?>/gi, " · ");
  const tokens = cleaned.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-fg">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic text-fg/90">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code key={idx} className="rounded bg-line px-1 py-0.5 font-mono text-[11px] text-cyan">
          {token.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split("\n");
  type Block =
    | { kind: "heading"; text: string }
    | { kind: "list"; items: string[] }
    | { kind: "para"; text: string };
  const blocks: Block[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    // Skip Markdown table separator rows like |------|------|
    if (/^\|?[\s:-]+\|[\s|:-]*$/.test(line)) continue;

    // Convert Markdown table rows into readable bullet points so raw pipes never appear.
    if (line.startsWith("|") && line.endsWith("|")) {
      const cells = line
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length === 0) continue;
      // Skip generic table header rows like "Area | Verified detail"
      if (blocks.length === 0 || blocks[blocks.length - 1]?.kind === "heading") {
        if (cells.length === 2 && cells[0].length < 24 && cells[1].length < 32) continue;
      }
      const formatted = cells.length >= 2 ? `**${cells[0]}:** ${cells.slice(1).join(" — ")}` : cells[0];
      const last = blocks[blocks.length - 1];
      if (last?.kind === "list") last.items.push(formatted);
      else blocks.push({ kind: "list", items: [formatted] });
      continue;
    }

    const headingMatch = line.match(/^#{1,6}\s+(.*)$/);
    if (headingMatch) {
      blocks.push({ kind: "heading", text: headingMatch[1] });
      continue;
    }

    const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
    if (bulletMatch) {
      const last = blocks[blocks.length - 1];
      if (last?.kind === "list") {
        last.items.push(bulletMatch[1]);
      } else {
        blocks.push({ kind: "list", items: [bulletMatch[1]] });
      }
    } else {
      const last = blocks[blocks.length - 1];
      if (last?.kind === "para") {
        last.text = `${last.text} ${line}`;
      } else {
        blocks.push({ kind: "para", text: line });
      }
    }
  }

  return (
    <div className="space-y-2 text-[13px] leading-relaxed text-muted">
      {blocks.map((block, i) =>
        block.kind === "heading" ? (
          <p key={i} className="pt-1 font-semibold text-fg">
            {renderInline(block.text)}
          </p>
        ) : block.kind === "list" ? (
          <ul key={i} className="space-y-1 pl-4">
            {block.items.map((item, j) => (
              <li key={j} className="list-disc marker:text-cyan">
                {renderInline(item)}
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>{renderInline(block.text)}</p>
        ),
      )}
    </div>
  );
}

export function PortfolioAssistant() {
  const reduce = useReducedMotion();
  const dialogId = useId();
  const titleId = useId();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeProvider, setActiveProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const dialogRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const nextIdRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const stopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setMessages((prev) =>
      prev.map((m) => (m.streaming ? { ...m, streaming: false, content: m.content || "Stopped." } : m)),
    );
  };

  const resetChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setMessages([]);
    setActiveProvider(null);
    setInput("");
    inputRef.current?.focus();
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const history = messages
      .filter((m) => !m.error && !m.streaming && m.content.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    const userId = `u-${++nextIdRef.current}`;
    const assistantId = `a-${++nextIdRef.current}`;
    const controller = new AbortController();
    abortRef.current = controller;

    setInput("");
    setLoading(true);
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", content: text },
      { id: assistantId, role: "assistant", content: "", streaming: true },
    ]);

    try {
      const response = await fetch("/api/portfolio-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history,
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        let errMsg = "Unable to reach the portfolio assistant right now.";
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload.error) errMsg = payload.error;
        } catch {
          /* ignore non-JSON error body */
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: errMsg, streaming: false, error: true } : m)),
        );
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          const event = JSON.parse(trimmed) as
            | { type: "meta"; provider?: string; model?: string }
            | { type: "delta"; text: string }
            | { type: "error"; message: string }
            | { type: "done" };

          if (event.type === "meta" && event.provider) {
            setActiveProvider(event.provider);
          } else if (event.type === "delta") {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + event.text } : m)),
            );
          } else if (event.type === "error") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content || event.message, streaming: false, error: true }
                  : m,
              ),
            );
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                streaming: false,
                content: m.content || "No response was returned.",
              }
            : m,
        ),
      );
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: "Connection interrupted while streaming response.",
                streaming: false,
                error: true,
              }
            : m,
        ),
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const onTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating launcher */}
      <div className="fixed bottom-5 right-4 z-40 sm:right-6">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={dialogId}
          aria-label={open ? "Close portfolio AI assistant" : "Open portfolio AI assistant"}
          className="group flex items-center gap-2.5 rounded-full border border-cyan/40 bg-elevated/95 px-4 py-2.5 text-sm font-medium text-fg shadow-xl shadow-black/25 backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
        >
          <span className="relative flex h-2 w-2">
            {!reduce && <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-cyan/60" />}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
          </span>
          <Sparkles size={15} className="text-cyan" aria-hidden />
          <span>Ask AI</span>
        </button>
      </div>

      {/* Assistant dialog */}
      <AnimatePresence>
        {open && (
          <motion.section
            ref={dialogRef}
            id={dialogId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reduce ? 0.12 : 0.24, ease }}
            className="fixed bottom-20 right-4 z-50 flex h-[min(580px,calc(100dvh-6.5rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-line-strong bg-elevated/95 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:right-6 sm:w-[420px]"
          >
            {/* Accent hairline */}
            <div aria-hidden className="h-px w-full bg-gradient-to-r from-transparent via-cyan to-transparent" />

            {/* Header */}
            <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan">
                    <Bot size={15} aria-hidden />
                  </span>
                  <h2 id={titleId} className="truncate text-sm font-semibold text-fg">
                    {profile.name.split(" ")[0]}&apos;s Portfolio AI
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald/30 bg-emerald/10 px-2 py-0.5 font-mono text-[10px] text-emerald">
                    <CheckCircle2 size={10} aria-hidden />
                    Grounded
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[10px] tracking-wide text-subtle">
                  {activeProvider ? `Live via ${activeProvider}` : "Grounded AI"} · cites verified portfolio data only
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="Reset conversation"
                    title="New conversation"
                    className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  aria-label="Close assistant"
                  className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                >
                  <X size={15} />
                </button>
              </div>
            </header>

            {/* Transcript */}
            <div
              ref={scrollRef}
              aria-live="polite"
              aria-relevant="additions text"
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-line bg-card p-4 text-[13px] leading-relaxed text-muted">
                    Ask about {FIRST_NAME}&apos;s clinical ML research, active builds, technical stack, or paste a role
                    description to check alignment. Anything outside his verified portfolio is flagged honestly.
                  </div>

                  <div>
                    <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                      Quick prompts
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {STARTER_PROMPTS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            if (item.prefillOnly) {
                              setInput(item.prompt);
                              inputRef.current?.focus();
                            } else {
                              void sendMessage(item.prompt);
                            }
                          }}
                          className="rounded-full border border-line bg-card px-3 py-1.5 text-left text-xs text-fg transition-colors hover:border-cyan/50 hover:bg-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    {m.role === "user" ? (
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md border border-cyan/30 bg-cyan/10 px-3.5 py-2.5 text-[13px] leading-relaxed text-fg">
                        {m.content}
                      </div>
                    ) : (
                      <div
                        className={`max-w-[92%] rounded-2xl rounded-bl-md border px-4 py-3 ${
                          m.error
                            ? "border-red-500/35 bg-red-500/10 text-fg"
                            : "border-line bg-card"
                        }`}
                      >
                        {m.content ? (
                          <FormattedReply text={m.content} />
                        ) : (
                          <span className="inline-flex items-center gap-2 font-mono text-xs text-subtle">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" />
                            Checking verified portfolio…
                          </span>
                        )}
                        {m.streaming && m.content && (
                          <span aria-hidden className="ml-1 inline-block h-3.5 w-1.5 animate-blink bg-cyan align-middle" />
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Composer */}
            <form onSubmit={onSubmit} className="border-t border-line bg-bg/60 p-3.5">
              <div className="flex items-end gap-2 rounded-2xl border border-line bg-card px-3 py-2 focus-within:border-cyan/60">
                <label htmlFor="portfolio-ai-input" className="sr-only">
                  Ask about {FIRST_NAME}&apos;s portfolio or paste a job description
                </label>
                <textarea
                  id="portfolio-ai-input"
                  ref={inputRef}
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onTextareaKeyDown}
                  placeholder="Ask a question or paste a job description…"
                  className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent text-[13px] leading-snug text-fg placeholder:text-subtle focus:outline-none"
                />
                {loading ? (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    aria-label="Stop generating"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line-strong bg-card-hover text-fg transition-colors hover:border-cyan/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                  >
                    <Square size={13} fill="currentColor" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                  >
                    <ArrowUp size={16} />
                  </button>
                )}
              </div>
              <p className="mt-2 px-1 font-mono text-[10px] text-subtle">
                Enter to send · Shift+Enter for newline · Multi-turn conversation
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
