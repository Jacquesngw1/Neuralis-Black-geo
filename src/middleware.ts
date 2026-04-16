import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isPaidFeaturesEnabled, normalizeTier } from "@/lib/tier";

export function middleware(request: NextRequest) {
  if (!isPaidFeaturesEnabled()) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  const tierFromHeader = normalizeTier(requestHeaders.get("x-user-tier"));

  requestHeaders.set("x-user-tier", tierFromHeader);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/api/audit"],
};
