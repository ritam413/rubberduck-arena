import { describe, it, expect, beforeEach } from "vitest";
import {
  FALLBACK_FREE_MODELS,
  getBestFreeOpenRouterModels,
  rankFreeModels,
  executeWithModelFallback,
  markModelCoolingDown,
  isModelCoolingDown,
  resetRouterState,
  type OpenRouterCatalogModel,
} from "@/lib/llm/openrouter-router";

describe("rankFreeModels", () => {
  it("filters to free models only and ranks top reasoning families first", () => {
    const catalog: OpenRouterCatalogModel[] = [
      {
        id: "openai/gpt-4o",
        pricing: { prompt: "0.000005", completion: "0.000015" },
        context_length: 128000,
      },
      {
        id: "some/unknown-tiny:free",
        pricing: { prompt: "0", completion: "0" },
        context_length: 8192,
      },
      {
        id: "google/gemma-3-27b-it:free",
        pricing: { prompt: "0", completion: "0" },
        context_length: 96000,
      },
      {
        id: "meta-llama/llama-3.3-70b-instruct:free",
        pricing: { prompt: "0", completion: "0" },
        context_length: 131072,
      },
    ];

    const ranked = rankFreeModels(catalog);
    expect(ranked).not.toContain("openai/gpt-4o");
    expect(ranked[0]).toBe("meta-llama/llama-3.3-70b-instruct:free");
    expect(ranked).toContain("google/gemma-3-27b-it:free");
    expect(ranked[ranked.length - 1]).toBe("some/unknown-tiny:free");
  });
});

describe("executeWithModelFallback & cooldown", () => {
  beforeEach(() => {
    resetRouterState();
  });

  it("falls back to the next candidate when the first model fails", async () => {
    const tried: string[] = [];
    const result = await executeWithModelFallback(
      ["model-a:free", "model-b:free", "model-c:free"],
      async (model) => {
        tried.push(model);
        if (model === "model-a:free") {
          throw new Error("429 Rate limit");
        }
        return `ok:${model}`;
      }
    );

    expect(result).toBe("ok:model-b:free");
    expect(tried).toEqual(["model-a:free", "model-b:free"]);
    expect(isModelCoolingDown("model-a:free")).toBe(true);
    expect(isModelCoolingDown("model-b:free")).toBe(false);
  });

  it("skips models currently in cooldown", async () => {
    markModelCoolingDown("model-a:free");
    const tried: string[] = [];

    const result = await executeWithModelFallback(
      ["model-a:free", "model-b:free"],
      async (model) => {
        tried.push(model);
        return `ok:${model}`;
      }
    );

    expect(result).toBe("ok:model-b:free");
    expect(tried).toEqual(["model-b:free"]);
  });

  it("rotates starting model across consecutive calls", async () => {
    const picked: string[] = [];
    const models = ["model-1:free", "model-2:free", "model-3:free"];

    for (let i = 0; i < 4; i++) {
      const res = await executeWithModelFallback(models, async (m) => {
        picked.push(m);
        return m;
      });
      expect(res).toBe(models[i % models.length]);
    }

    expect(picked).toEqual([
      "model-1:free",
      "model-2:free",
      "model-3:free",
      "model-1:free",
    ]);
  });

  it("returns curated chat-capable free models without non-chat endpoints", async () => {
    const models = await getBestFreeOpenRouterModels();
    expect(models).toEqual(FALLBACK_FREE_MODELS);
    expect(models).not.toContain("scaledown/toolcall:free");
    expect(models).not.toContain("perplexity/pplx-decider-v1.3:free");
  });
});
