import { buildPortfolioSystemInstruction } from "@/lib/portfolioContext";
import { checkRateLimit, validateOrigin } from "@/lib/rateLimit";
import { styleForTurn, type TurnStyle } from "@/lib/toneSkill";

const MAX_BODY_BYTES = 24_000;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_TURNS = 8;
const MAX_HISTORY_ITEM_LENGTH = 2000;
const MAX_OUTPUT_TOKENS = 2048;
const PROVIDER_CONNECT_TIMEOUT_MS = 12_000;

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
 * 1. OpenRouter (Primary — defaults to openrouter/free)
 * 2. Groq (Backup — llama-3.3-70b-versatile, then llama-3.1-8b-instant fallback)
 */
function resolveProviderChain(): ProviderSpec[] {
  const chain: ProviderSpec[] = [];

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    chain.push({
      id: "openrouter",
      model: process.env.OPENROUTER_MODEL?.trim() || "openrouter/free",
      apiKey: openRouterKey,
    });
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const primaryGroqModel = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
    chain.push({ id: "groq", model: primaryGroqModel, apiKey: groqKey });
    if (primaryGroqModel !== "llama-3.1-8b-instant") {
      chain.push({ id: "groq", model: "llama-3.1-8b-instant", apiKey: groqKey });
    }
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

  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(), PROVIDER_CONNECT_TIMEOUT_MS);
  const onParentAbort = () => timeoutController.abort();
  signal.addEventListener("abort", onParentAbort, { once: true });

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
        messages: [
          { role: "system", content: systemInstruction },
          ...history,
          { role: "user", content: message },
        ],
      }),
      signal: timeoutController.signal,
    });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", onParentAbort);
  }

  if (!upstream.ok || !upstream.body) {
    const errText = await upstream.text().catch(() => "");
    throw new Error(`${provider.id}:${provider.model} HTTP ${upstream.status} ${errText.slice(0, 160)}`);
  }

  const upstreamBody = upstream.body;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(ndjsonLine({ type: "meta", provider: provider.id, model: provider.model, tone: style.read.tone }));
      const reader = upstreamBody.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          if (signal.aborted) break;
          const { done, value } = await reader.read();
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
              if (text) {
                controller.enqueue(ndjsonLine({ type: "delta", text }));
              }
            } catch {
              /* ignore keep-alive or partial SSE chunks */
            }
          }
        }
        controller.enqueue(ndjsonLine({ type: "done" }));
        controller.close();
      } catch (err) {
        if (!signal.aborted) {
          console.error(`[portfolio-assistant] ${provider.id} stream error:`, err);
          controller.enqueue(
            ndjsonLine({ type: "error", message: "The response stream was interrupted. Please try again." }),
          );
        }
        controller.close();
      } finally {
        reader.releaseLock();
      }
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

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: "Request payload is too large." }, { status: 413 });
  }

  let body: AssistantRequestBody;
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return Response.json({ error: "Request payload is too large." }, { status: 413 });
    }
    body = JSON.parse(rawText) as AssistantRequestBody;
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

  const history = parseHistory(body.history);
  // Tone skill: read the visitor's tone and add a style directive for this reply only.
  const style = styleForTurn(rawMessage, history);
  const systemInstruction = [buildPortfolioSystemInstruction(), style.directive].join("\n\n");

  let lastError: unknown = null;
  for (const provider of providers) {
    try {
      const stream = await openChatCompletionStream(
        provider,
        systemInstruction,
        history,
        rawMessage,
        style,
        request.signal,
      );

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
