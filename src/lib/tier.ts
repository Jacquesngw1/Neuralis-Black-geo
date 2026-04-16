export type UserTier = "free" | "pro" | "enterprise";

const PAID_TIERS: UserTier[] = ["pro", "enterprise"];

export function isPaidFeaturesEnabled(): boolean {
  return Boolean(
    process.env.CLERK_SECRET_KEY &&
      process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_WEBHOOK_SECRET
  );
}

export function normalizeTier(input: string | null | undefined): UserTier {
  if (input === "pro" || input === "enterprise") {
    return input;
  }

  return "free";
}

export function getTierFromHeaders(headers: Headers): UserTier {
  return normalizeTier(headers.get("x-user-tier"));
}

export function isTierAllowed(userTier: UserTier, requiredTier: UserTier): boolean {
  if (requiredTier === "free") return true;
  if (userTier === requiredTier) return true;
  return userTier === "enterprise" && requiredTier === "pro";
}

export function isPaidTier(tier: UserTier): boolean {
  return PAID_TIERS.includes(tier);
}
