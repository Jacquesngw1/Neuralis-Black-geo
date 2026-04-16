import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { getFreeTierRateLimit } from "@/lib/env";
import {
  getTierFromHeaders,
  isPaidFeaturesEnabled,
  isPaidTier,
  isTierAllowed,
  type UserTier,
} from "@/lib/tier";

export const runtime = "nodejs";

const WINDOW_MS = 60_000;
const freeTierUsage = new Map<string, { count: number; resetAt: number }>();

type AuditPayload = {
  content?: string;
  requiredTier?: UserTier;
};

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() || "local";
}

function enforceFreeTierRateLimit(ip: string): boolean {
  const now = Date.now();
  const current = freeTierUsage.get(ip);
  const maxRequests = getFreeTierRateLimit();

  if (!current || current.resetAt < now) {
    freeTierUsage.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }

  if (current.count >= maxRequests) {
    return false;
  }

  current.count += 1;
  return true;
}

function getAnthropicClient(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => ({}))) as AuditPayload;
  const content = payload.content?.trim();

  if (!content) {
    return NextResponse.json({ error: "content is required" }, { status: 400 });
  }

  const requiredTier = payload.requiredTier ?? "free";
  const userTier = getTierFromHeaders(request.headers);

  if (isPaidTier(requiredTier)) {
    if (!isPaidFeaturesEnabled()) {
      return NextResponse.json(
        { error: "Paid tiers are not configured yet." },
        { status: 503 }
      );
    }

    if (!isTierAllowed(userTier, requiredTier)) {
      return NextResponse.json(
        { error: `The ${requiredTier} tier is required for this request.` },
        { status: 402 }
      );
    }
  } else {
    const ip = getClientIp(request);
    if (!enforceFreeTierRateLimit(ip)) {
      return NextResponse.json(
        { error: "Free tier rate limit exceeded. Please upgrade your plan." },
        { status: 429 }
      );
    }
  }

  const anthropic = getAnthropicClient();
  if (!anthropic) {
    return NextResponse.json({
      audit:
        "Audit endpoint is running in stub mode. Set ANTHROPIC_API_KEY to enable live model calls.",
      tier: userTier,
      stub: true,
    });
  }

  const completion = await anthropic.messages.create({
    model: "claude-3-haiku-20240307",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Audit this SaaS input and provide concise, practical feedback:\n\n${content}`,
      },
    ],
  });

  const firstTextBlock = completion.content.find((item) => item.type === "text");
  const audit = firstTextBlock?.type === "text" ? firstTextBlock.text : "";

  return NextResponse.json({
    audit,
    tier: userTier,
    stub: false,
  });
}
