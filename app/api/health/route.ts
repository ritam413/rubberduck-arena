import { NextRequest, NextResponse } from "next/server";
import { DEMO_CALL_LIMIT, getRemainingDemoQuota } from "@/lib/llm/rate-limiter";

export async function GET(req: NextRequest): Promise<NextResponse> {
  const cookieId = req.cookies.get("rd_demo_sid")?.value;
  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = cookieId
    ? `cookie:${cookieId}`
    : forwardedFor
      ? `ip:${forwardedFor}`
      : "";

  const demoRemaining = key ? getRemainingDemoQuota(key) : DEMO_CALL_LIMIT;

  return NextResponse.json({
    ok: true,
    demoAvailable: Boolean(process.env.OPENROUTER_API_KEY),
    demoLimit: DEMO_CALL_LIMIT,
    demoRemaining,
  });
}
