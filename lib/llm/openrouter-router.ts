export interface OpenRouterCatalogModel {
  id: string;
  pricing?: {
    prompt?: string;
    completion?: string;
  };
  context_length?: number;
}

const CATALOG_URL = "https://openrouter.ai/api/v1/models";
const CATALOG_TTL_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 2 * 60 * 1000;
const MAX_FALLBACK_ATTEMPTS = 4;

export const FALLBACK_FREE_MODELS: string[] = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemma-3-27b-it:free",
  "qwen/qwen3-14b:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "deepseek/deepseek-r1-0528:free",
];

const EXCLUDED_KEYWORDS = [
  "embed",
  "whisper",
  "tts",
  "flux",
  "image",
  "vision-only",
  "guard",
  "moderation",
];

const MODEL_TIER_SCORES: { pattern: RegExp; score: number }[] = [
  { pattern: /llama-3\.3-70b/i, score: 100 },
  { pattern: /qwen3.*(32b|30b|235b|14b)|qwen-?2\.5-72b/i, score: 95 },
  { pattern: /gemma-3-27b/i, score: 90 },
  { pattern: /deepseek-(chat|v3|r1)/i, score: 85 },
  { pattern: /mistral-small-3|mistral-nemo/i, score: 80 },
  { pattern: /gemini-2\.0-flash/i, score: 78 },
  { pattern: /qwen/i, score: 70 },
  { pattern: /llama-3\.[12]/i, score: 65 },
  { pattern: /gemma/i, score: 60 },
];

let cachedModels: { models: string[]; fetchedAt: number } | null = null;
const cooldownMap = new Map<string, number>();

function isFreeModel(model: OpenRouterCatalogModel): boolean {
  const idLower = model.id.toLowerCase();
  if (EXCLUDED_KEYWORDS.some((kw) => idLower.includes(kw))) {
    return false;
  }
  if (idLower.endsWith(":free")) return true;
  const promptCost = Number(model.pricing?.prompt ?? "1");
  const completionCost = Number(model.pricing?.completion ?? "1");
  return promptCost === 0 && completionCost === 0;
}

function scoreModel(model: OpenRouterCatalogModel): number {
  let score = 10;
  for (const tier of MODEL_TIER_SCORES) {
    if (tier.pattern.test(model.id)) {
      score = Math.max(score, tier.score);
    }
  }
  const ctxBonus = Math.min(20, Math.floor((model.context_length ?? 0) / 16384));
  return score + ctxBonus;
}

export function rankFreeModels(catalog: OpenRouterCatalogModel[]): string[] {
  return catalog
    .filter(isFreeModel)
    .sort((a, b) => scoreModel(b) - scoreModel(a))
    .map((m) => m.id);
}

export function markModelCoolingDown(modelId: string): void {
  cooldownMap.set(modelId, Date.now() + COOLDOWN_MS);
}

export function isModelCoolingDown(modelId: string): boolean {
  const expiresAt = cooldownMap.get(modelId);
  if (!expiresAt) return false;
  if (Date.now() >= expiresAt) {
    cooldownMap.delete(modelId);
    return false;
  }
  return true;
}

export function resetRouterState(): void {
  cachedModels = null;
  cooldownMap.clear();
}

export async function getBestFreeOpenRouterModels(): Promise<string[]> {
  if (cachedModels && Date.now() - cachedModels.fetchedAt < CATALOG_TTL_MS) {
    return cachedModels.models;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(CATALOG_URL, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      return FALLBACK_FREE_MODELS;
    }

    const payload = (await res.json()) as { data?: OpenRouterCatalogModel[] };
    const ranked = rankFreeModels(payload.data ?? []);
    const merged = Array.from(new Set([...ranked, ...FALLBACK_FREE_MODELS]));

    cachedModels = { models: merged, fetchedAt: Date.now() };
    return merged;
  } catch {
    return FALLBACK_FREE_MODELS;
  } finally {
    clearTimeout(timer);
  }
}

export async function executeWithModelFallback<T>(
  candidates: string[],
  runner: (modelId: string) => Promise<T>
): Promise<T> {
  const ready = candidates.filter((id) => !isModelCoolingDown(id));
  const pool = (ready.length > 0 ? ready : candidates).slice(
    0,
    MAX_FALLBACK_ATTEMPTS
  );

  let lastError: unknown;
  for (const modelId of pool) {
    try {
      return await runner(modelId);
    } catch (err) {
      lastError = err;
      markModelCoolingDown(modelId);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All free OpenRouter models failed or are rate-limited.");
}
