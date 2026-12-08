import { buildPortfolioSystemInstruction } from "@/lib/portfolioContext";
import { checkDailyCap, checkRateLimit, validateOrigin } from "@/lib/rateLimit";
import { styleForTurn, type TurnStyle } from "@/lib/toneSkill";
import { ReplyGuard } from "@/lib/replyGuard";
import { readBodyWithLimit } from "@/lib/readBody";

// Hard stop for the whole function; REQUEST_DEADLINE_MS ends the work a little earlier.
export const maxDuration = 60;

const MAX_BODY_BYTES = 24_000;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_TURNS = 8;
const MAX_HISTORY_ITEM_LENGTH = 2000;
const MAX_OUTPUT_TOKENS = 2048;
const PROVIDER_CONNECT_TIMEOUT_MS = 12_000;
/** Longest silence allowed between two chunks from a provider. */
const PROVIDER_IDLE_TIMEOUT_MS = 15_000;
/** Total time for one visitor request, across all provider fallbacks. */
const REQUEST_DEADLINE_MS = 55_000;
/** Shown when a reply was nothing but echoed instructions. */
const LEAK_REPLY = "I'll keep my own instructions to myself, but ask me anything about Asif's research, projects or availability.";
const GROQ_PRIMARY = "openai/gpt-oss-120b";
const GROQ_FALLBACK = "openai/gpt-oss-20b";
const OPENROUTER_PINNED = "google/gemma-4-31b-it:free";

interface HistoryTurn {
  role: "user" | "assistant";
  content: string;
}

interface AssistantRequestBody {
  message?: unknown;
  history?: unknown;
}

type ProviderId = "openrouter" | "groq";

interface ProviderSpec {
  id: ProviderId;
  model: string;
  apiKey: string;
}

function ndjsonLine(payload: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(payload)}\n`);
}

function parseHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const valid: HistoryTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role === "user" || role === "assistant") && typeof content === "string") {
      const trimmed = content.trim();
      if (trimmed) {
        valid.push({ role, content: trimmed.slice(0, MAX_HISTORY_ITEM_LENGTH) });
      }
    }
  }
  return valid.slice(-MAX_HISTORY_TURNS);
}

/**
 * Builds an ordered list of configured free-tier AI providers:
 * 1. Groq openai/gpt-oss-120b (primary)
 * 2. OpenRouter, pinned to one capable free model (OPENROUTER_MODEL overrides it)
 * 3. Groq openai/gpt-oss-20b
 * 4. OpenRouter openrouter/free (last resort: a random free model, weakest instruction following)
 * Groq retired the Llama 3.x models in 2026; check https://api.groq.com/openai/v1/models before changing.
 */
function resolveProviderChain(): ProviderSpec[] {
  // Order matters: "openrouter/free" routes each request to a random free model, and the weaker
  // ones ignore instructions (spoke as Asif, echoed the style note). Groq's gpt-oss-120b is one
  // consistent, capable model, so it answers first; the others are fallbacks only.
  const chain: ProviderSpec[] = [];
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  const primaryGroqModel = process.env.GROQ_MODEL?.trim() || GROQ_PRIMARY;

  if (groqKey) chain.push({ id: "groq", model: primaryGroqModel, apiKey: groqKey });
  const pinnedOpenRouterModel = process.env.OPENROUTER_MODEL?.trim() || OPENROUTER_PINNED;
  if (openRouterKey) chain.push({ id: "openrouter", model: pinnedOpenRouterModel, apiKey: openRouterKey });
  if (groqKey && primaryGroqModel !== GROQ_FALLBACK) {
    chain.push({ id: "groq", model: GROQ_FALLBACK, apiKey: groqKey });
  }
  if (openRouterKey && pinnedOpenRouterModel !== "openrouter/free") {
    chain.push({ id: "openrouter", model: "openrouter/free", apiKey: openRouterKey });
  }
  return chain;
}

async function openChatCompletionStream(
  provider: ProviderSpec,
  systemInstruction: string,
  history: HistoryTurn[],
  message: string,
  style: TurnStyle,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  const endpoint =
    provider.id === "openrouter"
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://api.groq.com/openai/v1/chat/completions";

  const headers: Record<string, string> = {
    Authorization: `Bearer ${provider.apiKey}`,
    "Content-Type": "application/json",
  };
  if (provider.id === "openrouter") {
    headers["HTTP-Referer"] = process.env.NEXT_PUBLIC_SITE_URL || "https://asif-portfolio.vercel.app";
    headers["X-Title"] = "Asif Ahmed Portfolio Assistant";
  }

  signal.throwIfAborted();

  // One controller covers the whole upstream call, so a visitor leaving, a stalled provider or the
  // request deadline all stop generation instead of letting it burn quota in the background.
  const upstreamAbort = new AbortController();
  const abortUpstream = () => upstreamAbort.abort();
  let timer = setTimeout(abortUpstream, PROVIDER_CONNECT_TIMEOUT_MS);
  signal.addEventListener("abort", abortUpstream, { once: true });
  const cleanup = () => {
    clearTimeout(timer);
    signal.removeEventListener("abort", abortUpstream);
  };

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: provider.model,
        stream: true,
        temperature: style.temperature,
        max_tokens: MAX_OUTPUT_TOKENS,
        // gpt-oss models reason before answering; keep it short so chat replies stay snappy.
        ...(provider.model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          { role: "system", content: systemInstruction },
          ...history,
          { role: "user", content: message },
        ],
      }),
      signal: upstreamAbort.signal,
    });
  } catch (err) {
    cleanup();
    throw err;
  }

  if (!upstream.ok || !upstream.body) {
    const errText = await upstream.text().catch(() => "");
    cleanup();
    throw new Error(`${provider.id}:${provider.model} HTTP ${upstream.status} ${errText.slice(0, 160)}`);
  }

  const reader = upstream.body.getReader();
  upstreamAbort.signal.addEventListener("abort", () => void reader.cancel().catch(() => {}), { once: true });
  let visitorLeft = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const decoder = new TextDecoder();
      // Drops any echo of the hidden style note / prompt before it reaches the visitor.
      const guard = new ReplyGuard();
      let buffer = "";
      let sentText = false;

      try {
        while (true) {
          if (guard.leaked) break;
          clearTimeout(timer);
          timer = setTimeout(abortUpstream, PROVIDER_IDLE_TIMEOUT_MS);
          const { done, value } = await reader.read();
          // Cancelling the reader ends the read with done=true, so check for an abort first.
          if (upstreamAbort.signal.aborted) throw new Error("upstream timed out or was cancelled");
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || !line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const text = parsed.choices?.[0]?.delta?.content ?? "";
              const safe = text ? guard.push(text) : "";
              if (safe) {
                sentText = true;
                controller.enqueue(ndjsonLine({ type: "delta", text: safe }));
              }
            } catch {
              /* ignore keep-alive or partial SSE chunks */
            }
          }
        }
        const rest = guard.flush();
        if (rest) controller.enqueue(ndjsonLine({ type: "delta", text: rest }));
        // Answer here rather than returning nothing, which would retry the leak on every fallback.
        else if (guard.leaked && !sentText) controller.enqueue(ndjsonLine({ type: "delta", text: LEAK_REPLY }));
        if (guard.leaked) console.warn(`[portfolio-assistant] ${provider.id}:${provider.model} echoed hidden instructions; trimmed.`);
        controller.enqueue(ndjsonLine({ type: "done" }));
        controller.close();
      } catch (err) {
        if (visitorLeft) return;
        if (!signal.aborted || signal.reason?.name === "TimeoutError") {
          console.error(`[portfolio-assistant] ${provider.id} stream error:`, err);
          controller.enqueue(
            ndjsonLine({ type: "error", message: "The response stream was interrupted. Please try again." }),
          );
        }
        controller.close();
      } finally {
        cleanup();
        abortUpstream(); // no-op after a complete reply; stops generation after a cut or an error
      }
    },
    cancel() {
      visitorLeft = true;
      abortUpstream();
    },
  });
}

/**
 * Reads our NDJSON stream until the first visible text arrives. Returns a stream that replays
 * what was read and then the rest, or null if the provider ended (or errored) without any text,
 * so the caller can try the next provider instead of showing the visitor an empty bubble.
 */
async function primeStream(stream: ReadableStream<Uint8Array>): Promise<ReadableStream<Uint8Array> | null> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  const seen: Uint8Array[] = [];
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return null;
    seen.push(value);
    text += decoder.decode(value, { stream: true });
    if (text.includes('{"type":"delta"')) break;
  }
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of seen) controller.enqueue(chunk);
    },
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}

export async function POST(request: Request) {
  if (!validateOrigin(request)) {
    return Response.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const rate = await checkRateLimit(request, { limit: 15, windowMs: 10 * 60 * 1000, namespace: "portfolio-ai" });
  if (!rate.allowed) {
    return Response.json(
      { error: "Too many requests. Please wait a few minutes before asking another question." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  const providers = resolveProviderChain();
  if (providers.length === 0) {
    console.error("[portfolio-assistant] No AI provider API key configured (OPENROUTER_API_KEY or GROQ_API_KEY).");
    return Response.json(
      { error: "The portfolio assistant is temporarily unavailable. Please use the contact section instead." },
      { status: 503 },
    );
  }

  let body: AssistantRequestBody;
  try {
    const rawText = await readBodyWithLimit(request, MAX_BODY_BYTES);
    if (rawText === null) {
      return Response.json({ error: "Request payload is too large." }, { status: 413 });
    }
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed as AssistantRequestBody;
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
  if (!rawMessage) {
    return Response.json({ error: "Please enter a question or job description." }, { status: 400 });
  }
  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: `Message is too long (max ${MAX_MESSAGE_LENGTH} characters).` },
      { status: 400 },
    );
  }

  // Site-wide budget, so many IPs together can't drain the AI quota. Only valid questions count.
  const daily = await checkDailyCap("portfolio-ai");
  if (!daily.allowed) {
    return Response.json(
      { error: "The assistant has reached its limit for today. Please use the contact section instead." },
      { status: 429, headers: { "Retry-After": String(daily.retryAfterSeconds) } },
    );
  }

  const history = parseHistory(body.history);
  // Tone skill: read the visitor's tone and add a style directive for this reply only.
  const style = styleForTurn(rawMessage, history);
  const systemInstruction = [buildPortfolioSystemInstruction(), style.directive].join("\n\n");

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(REQUEST_DEADLINE_MS)]);
  let lastError: unknown = null;
  for (const provider of providers) {
    if (signal.aborted) break; // visitor left or out of time: don't start another generation
    try {
      const raw = await openChatCompletionStream(
        provider,
        systemInstruction,
        history,
        rawMessage,
        style,
        signal,
      );
      const stream = await primeStream(raw);
      if (!stream) throw new Error(`${provider.id}:${provider.model} returned no text`);

      return new Response(stream, {
        headers: {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      lastError = err;
      console.error(`[portfolio-assistant] Provider ${provider.id} (${provider.model}) failed, trying fallback:`, err);
    }
  }

  console.error("[portfolio-assistant] All configured AI providers failed:", lastError);
  return Response.json(
    { error: "The assistant is temporarily busy. Please try again in a moment." },
    { status: 502 },
  );
}
