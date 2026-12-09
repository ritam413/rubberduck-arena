import { ArenaTurnResponseSchema, type ArenaTurnResponse } from "@/types/arena";

/**
 * Extracts JSON from raw model output (handling markdown code fences or
 * surrounding prose) and validates it against ArenaTurnResponseSchema.
 */
export function parseArenaResponse(rawText: string): ArenaTurnResponse {
  const trimmed = rawText.trim();

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Model response did not contain a valid JSON object.");
  }

  const jsonSlice = candidate.slice(firstBrace, lastBrace + 1);
  const parsedJson: unknown = JSON.parse(jsonSlice);
  return ArenaTurnResponseSchema.parse(parsedJson);
}
