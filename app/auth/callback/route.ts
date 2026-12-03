import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const CANONICAL_ORIGIN = "https://faa107training.org";
const APPROVED_REDIRECT_ORIGINS = new Set([
  CANONICAL_ORIGIN,
  "https://faa107-training.vercel.app",
  "http://localhost:3000",
]);

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const redirectOrigin = APPROVED_REDIRECT_ORIGINS.has(requestUrl.origin)
    ? requestUrl.origin
    : CANONICAL_ORIGIN;
  const { searchParams } = requestUrl;
  const code = searchParams.get("code");
  const requestedNext = searchParams.get("next") ?? "/dashboard";
  const next = requestedNext.startsWith("/")
    && !requestedNext.startsWith("//")
    && !requestedNext.includes("\\")
    && !Array.from(requestedNext).some((character) => character.charCodeAt(0) <= 32 || character.charCodeAt(0) === 127)
    && new URL(requestedNext, redirectOrigin).origin === redirectOrigin
    ? requestedNext
    : "/dashboard";

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        const response = NextResponse.redirect(new URL(next, redirectOrigin));
        response.headers.set("Cache-Control", "private, no-store");
        return response;
      }
    } catch {
      // Expired codes, a missing PKCE verifier, and network errors use the same safe recovery page.
    }
  }

  const response = NextResponse.redirect(new URL("/auth/auth-code-error", redirectOrigin));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
