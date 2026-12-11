import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { humanizePersonaReply } from "@/lib/arena/humanizer";
import { buildArenaMessages } from "@/lib/arena/prompt-builder";
import { parseSkipDirectives } from "@/lib/arena/skip-parser";
import { callArenaLlm, LlmProviderError } from "@/lib/llm/provider-client";
import {
  checkAndConsumeDemoQuota,
  getRemainingDemoQuota,
} from "@/lib/llm/rate-limiter";
import { ArenaTurnRequestSchema, type ApiErrorResponse } from "@/types/arena";

const DEMO_COOKIE_NAME = "rd_demo_sid";

function getClientKey(req: NextRequest): { key: string; newCookieId?: string } {
  const existingCookie = req.cookies.get(DEMO_COOKIE_NAME)?.value;
  if (existingCookie) {
    return { key: `cookie:${existingCookie}` };
  }
  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const newCookieId = crypto.randomUUID();
  const key = forwardedFor ? `ip:${forwardedFor}` : `cookie:${newCookieId}`;
  return { key, newCookieId };
}

function errorJson(
  error: string,
  code: ApiErrorResponse["code"],
  status: number
): NextResponse<ApiErrorResponse> {
  return NextResponse.json({ error, code }, { status });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorJson("Invalid JSON request body.", "INVALID_REQUEST", 400);
  }

  const parsed = ArenaTurnRequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorJson(
      parsed.error.issues[0]?.message || "Invalid arena request.",
      "INVALID_REQUEST",
      400
    );
  }

  const {
    topic,
    userMessage,
    arenaMode,
    activePersonas,
    history,
    currentHeatmap,
    provider,
  } = parsed.data;

  const { targetPersonas, skippedPersonas } = parseSkipDirectives(
    userMessage,
    activePersonas,
    arenaMode
  );

  if (targetPersonas.length === 0) {
    return errorJson(
      "You skipped every active persona. Leave at least one persona to respond.",
      "INVALID_REQUEST",
      400
    );
  }

  const { key, newCookieId } = getClientKey(req);
  let demoRemaining = getRemainingDemoQuota(key);

  if (provider.mode === "demo") {
    const quota = checkAndConsumeDemoQuota(key);
    demoRemaining = quota.remaining;
    if (!quota.allowed) {
      const res = errorJson(
        "Free demo limit (5 calls) reached. Add your own OpenRouter API key or Ollama ngrok URL in Provider Settings to keep debating.",
        "FREE_TIER_LIMIT_REACHED",
        429
      );
      if (newCookieId) {
        res.cookies.set(DEMO_COOKIE_NAME, newCookieId, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24,
        });
      }
      return res;
    }
  }

  try {
    const llmMessages = buildArenaMessages({
      topic,
      userMessage,
      arenaMode,
      targetPersonas,
      skippedPersonas,
      history,
      currentHeatmap,
    });

    const result = await callArenaLlm(provider, llmMessages);
    const humanizedReplies = result.replies.map((reply) => ({
      ...reply,
      message: humanizePersonaReply(reply.message),
    }));

    const res = NextResponse.json({
      ...result,
      replies: humanizedReplies,
      skippedPersonas,
      demoRemaining,
    });

    if (newCookieId) {
      res.cookies.set(DEMO_COOKIE_NAME, newCookieId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
    }

    return res;
  } catch (err) {
    if (err instanceof LlmProviderError) {
      return errorJson(err.message, err.code, err.status);
    }
    return errorJson(
      "Unexpected error while generating arena response.",
      "PROVIDER_ERROR",
      500
    );
  }
}
