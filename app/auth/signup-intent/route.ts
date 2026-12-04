import { createHash, createHmac, randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { FAA107_SIGNUP_ORIGINS } from "@/lib/signup-attribution";

async function readSmallJson(request: Request) {
  const body = request.body?.getReader();
  if (!body) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await body.read();
      if (done) return JSON.parse(text + decoder.decode());
      size += value.byteLength;
      if (size > 1024) {
        await body.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const origin = new URL(request.url).origin;
  if (!FAA107_SIGNUP_ORIGINS.has(origin) || request.headers.get("origin") !== origin) {
    return new Response(null, { status: 403, headers });
  }

  const secret = process.env.FAA107_SIGNUP_ATTRIBUTION_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
    console.warn("FAA 107 signup attribution is unavailable.");
    return new Response(null, { status: 503, headers });
  }

  const { method, email } = (await readSmallJson(request)) ?? {};
  if (method !== "google" && (method !== "email" || typeof email !== "string"
    || email.length > 320 || !email.includes("@"))) {
    return new Response(null, { status: 400, headers });
  }

  try {
    const supabase = await createClient();
    let authorizationUrl: string | undefined;
    let intent: string = randomUUID();
    if (method === "google") {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${origin}/auth/callback`, skipBrowserRedirect: true },
      });
      if (error || !data?.url) throw new Error("Could not start Google sign-in.");
      authorizationUrl = data.url;
      const challenge = new URL(data.url).searchParams.get("code_challenge");
      if (!challenge || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) {
        throw new Error("Expected an S256 PKCE challenge.");
      }
      intent = challenge;
    }
    const binding = method === "email"
      ? createHash("sha256").update(email.trim().toLowerCase()).digest("hex")
      : "";
    const issued = Math.floor(Date.now() / 1000);
    const signature = createHmac("sha256", secret)
      .update(`faa107.signup.v1|${method}|${intent}|${binding}|${issued}`)
      .digest("hex");
    const { data, error } = await supabase.rpc("register_faa107_signup_intent", {
      signup_method: method,
      intent_id: intent,
      email_binding: binding,
      issued_at: issued,
      signature,
    }).abortSignal(AbortSignal.timeout(1500));
    if (!error && data === true) {
      return Response.json(authorizationUrl ? { authorizationUrl } : { intent }, { headers });
    }
  } catch {
    // Tracking is optional for an otherwise valid signup.
  }

  console.warn("FAA 107 signup attribution could not register an intent.");
  return new Response(null, { status: 503, headers });
}
