import type { LlmMessage } from "@/lib/arena/prompt-builder";
import { parseArenaResponse } from "@/lib/llm/json-parser";
import {
  executeWithModelFallback,
  getBestFreeOpenRouterModels,
} from "@/lib/llm/openrouter-router";
import { validateOllamaUrl } from "@/lib/llm/ssrf-guard";
import type { ArenaTurnResponse, ProviderConfig } from "@/types/arena";

const DEFAULT_OLLAMA_MODEL = "qwen2.5:14b";
const REQUEST_TIMEOUT_MS = 35_000;

export class LlmProviderError extends Error {
  constructor(
    message: string,
    public readonly code: "INVALID_OLLAMA_URL" | "PROVIDER_ERROR" | "PARSE_ERROR",
    public readonly status: number = 502
  ) {
    super(message);
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      redirect: "error",
    });
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenRouterSingle(
  apiKey: string,
  model: string,
  messages: LlmMessage[]
): Promise<ArenaTurnResponse> {
  const response = await fetchWithTimeout(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://rubberduck-arena.vercel.app",
        "X-Title": "RubberDuck Arena",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.6,
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new LlmProviderError(
      `OpenRouter (${model}) returned ${response.status}: ${errText.slice(0, 160)}`,
      "PROVIDER_ERROR",
      response.status === 429 ? 429 : 502
    );
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new LlmProviderError(
      `OpenRouter (${model}) returned an empty response.`,
      "PROVIDER_ERROR",
      502
    );
  }

  try {
    return parseArenaResponse(content);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON";
    throw new LlmProviderError(
      `Failed to parse structured output from ${model}: ${msg}`,
      "PARSE_ERROR",
      502
    );
  }
}

async function callOpenRouterAuto(
  apiKey: string,
  requestedModel: string | undefined,
  messages: LlmMessage[]
): Promise<ArenaTurnResponse> {
  const trimmed = requestedModel?.trim();
  if (trimmed && trimmed.toLowerCase() !== "auto") {
    return callOpenRouterSingle(apiKey, trimmed, messages);
  }

  const envPreferred = process.env.OPENROUTER_FREE_MODEL?.trim();
  const discovered = await getBestFreeOpenRouterModels();
  const candidates = envPreferred
    ? Array.from(new Set([envPreferred, ...discovered]))
    : discovered;

  return executeWithModelFallback(candidates, (modelId) =>
    callOpenRouterSingle(apiKey, modelId, messages)
  );
}

async function callOllama(
  rawUrl: string,
  model: string,
  messages: LlmMessage[]
): Promise<ArenaTurnResponse> {
  const validation = validateOllamaUrl(rawUrl);
  if (!validation.valid || !validation.normalizedUrl) {
    throw new LlmProviderError(
      validation.reason || "Invalid Ollama URL.",
      "INVALID_OLLAMA_URL",
      400
    );
  }

  const response = await fetchWithTimeout(
    `${validation.normalizedUrl}/api/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        format: "json",
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new LlmProviderError(
      `Ollama returned ${response.status}: ${errText.slice(0, 180)}`,
      "PROVIDER_ERROR",
      502
    );
  }

  const data = (await response.json()) as { message?: { content?: string } };
  const content = data.message?.content;
  if (!content) {
    throw new LlmProviderError(
      "Ollama returned an empty response.",
      "PROVIDER_ERROR",
      502
    );
  }

  try {
    return parseArenaResponse(content);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid JSON from LLM";
    throw new LlmProviderError(
      `Failed to parse structured arena output: ${message}`,
      "PARSE_ERROR",
      502
    );
  }
}

export async function callArenaLlm(
  provider: ProviderConfig,
  messages: LlmMessage[]
): Promise<ArenaTurnResponse> {
  if (provider.mode === "demo") {
    const serverKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!serverKey) {
      throw new LlmProviderError(
        "Server demo OpenRouter key is not configured. Switch to OpenRouter BYOK or Ollama ngrok in Provider Settings.",
        "PROVIDER_ERROR",
        503
      );
    }
    return callOpenRouterAuto(serverKey, "auto", messages);
  }

  if (provider.mode === "openrouter") {
    const userKey = provider.openRouterApiKey?.trim();
    if (!userKey) {
      throw new LlmProviderError(
        "Please provide your OpenRouter API key in Provider Settings.",
        "PROVIDER_ERROR",
        400
      );
    }
    return callOpenRouterAuto(
      userKey,
      provider.openRouterModel,
      messages
    );
  }

  if (!provider.ollamaBaseUrl) {
    throw new LlmProviderError(
      "Please provide your Ollama ngrok URL in Provider Settings.",
      "INVALID_OLLAMA_URL",
      400
    );
  }
  return callOllama(
    provider.ollamaBaseUrl,
    provider.ollamaModel || DEFAULT_OLLAMA_MODEL,
    messages
  );
}
