import { describe, it, expect, beforeEach } from "vitest";
import {
  checkAndConsumeDemoQuota,
  resetDemoQuotaStore,
  DEMO_CALL_LIMIT,
} from "@/lib/llm/rate-limiter";

describe("checkAndConsumeDemoQuota", () => {
  beforeEach(() => {
    resetDemoQuotaStore();
  });

  it("allows up to DEMO_CALL_LIMIT (5) calls and blocks the 6th", () => {
    for (let i = 1; i <= DEMO_CALL_LIMIT; i++) {
      const res = checkAndConsumeDemoQuota("session-1");
      expect(res.allowed).toBe(true);
      expect(res.remaining).toBe(DEMO_CALL_LIMIT - i);
    }

    const blocked = checkAndConsumeDemoQuota("session-1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("tracks quotas independently per session key", () => {
    for (let i = 0; i < DEMO_CALL_LIMIT; i++) {
      checkAndConsumeDemoQuota("session-a");
    }
    expect(checkAndConsumeDemoQuota("session-a").allowed).toBe(false);
    const b1 = checkAndConsumeDemoQuota("session-b");
    expect(b1.allowed).toBe(true);
    expect(b1.remaining).toBe(DEMO_CALL_LIMIT - 1);
  });
});
