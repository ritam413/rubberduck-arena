export const DEMO_CALL_LIMIT = 5;

interface QuotaEntry {
  used: number;
}

const quotaStore = new Map<string, QuotaEntry>();

export interface QuotaCheckResult {
  allowed: boolean;
  used: number;
  remaining: number;
  limit: number;
}

export function getRemainingDemoQuota(key: string): number {
  const entry = quotaStore.get(key);
  const used = entry?.used ?? 0;
  return Math.max(0, DEMO_CALL_LIMIT - used);
}

export function checkAndConsumeDemoQuota(key: string): QuotaCheckResult {
  const current = quotaStore.get(key)?.used ?? 0;
  if (current >= DEMO_CALL_LIMIT) {
    return {
      allowed: false,
      used: current,
      remaining: 0,
      limit: DEMO_CALL_LIMIT,
    };
  }

  const nextUsed = current + 1;
  quotaStore.set(key, { used: nextUsed });

  return {
    allowed: true,
    used: nextUsed,
    remaining: Math.max(0, DEMO_CALL_LIMIT - nextUsed),
    limit: DEMO_CALL_LIMIT,
  };
}

export function resetDemoQuotaStore(): void {
  quotaStore.clear();
}
