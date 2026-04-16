const DEFAULT_APP_URL = "http://localhost:3000";

export function getAppUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!rawUrl) return DEFAULT_APP_URL;

  try {
    return new URL(rawUrl).toString();
  } catch {
    return DEFAULT_APP_URL;
  }
}

export function getFreeTierRateLimit(): number {
  const rawLimit = process.env.FREE_TIER_RATE_LIMIT;
  const parsed = Number(rawLimit);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 10;
  }

  return Math.floor(parsed);
}
