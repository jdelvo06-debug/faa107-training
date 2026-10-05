import { timingSafeEqual } from "node:crypto";

type Environment = Record<string, string | undefined>;
type Dependencies = {
  env?: Environment;
  fetch?: typeof fetch;
  signal?: () => AbortSignal;
  sleep?: (milliseconds: number) => Promise<void>;
  log?: (event: Record<string, unknown>) => void;
};

// Four 2s requests plus three 1s waits leave headroom in the 15s route.
const TARGET_READS = 3;
const MAX_ATTEMPTS = 4;
const REQUEST_TIMEOUT_MS = 2000;
const DELAY_MS = 1000;

const responseHeaders = { "Cache-Control": "no-store" };

/** A public, non-sensitive marker verifies the Data API without accessing learners. */
export async function databaseHealth(request: Request, dependencies: Dependencies = {}): Promise<Response> {
  const env = dependencies.env ?? process.env;
  const fetcher = dependencies.fetch ?? fetch;
  const signal = dependencies.signal ?? (() => AbortSignal.timeout(REQUEST_TIMEOUT_MS));
  const log = dependencies.log ?? ((event) => console.info(JSON.stringify(event)));
  const sleep = dependencies.sleep ?? ((ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const started = Date.now();
  let successfulReads = 0;
  const diagnostics: { attempt: number; status?: number; type: string }[] = [];
  let attempts = 0;
  function finish(status: number, outcome: string): Response {
    log({ event: "database_health", timestamp: new Date().toISOString(), durationMs: Date.now() - started, attempts, successfulReads, diagnostics, outcome });
    return Response.json({ ok: status === 200, outcome }, { status, headers: responseHeaders });
  }

  if (!env.CRON_SECRET) return finish(503, "configuration_error");
  const supplied = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${env.CRON_SECRET}`);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return finish(401, "unauthorized");
  }
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return finish(503, "configuration_error");
  }
  let url: URL;
  try {
    url = new URL("/rest/v1/faa107_healthcheck?select=id,marker&id=eq.1", env.NEXT_PUBLIC_SUPABASE_URL);
    if (url.protocol !== "https:") return finish(503, "configuration_error");
  } catch {
    return finish(503, "configuration_error");
  }

  let outcome = "database_unreachable";
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    attempts += 1;
    let status: number | undefined;
    let retryable = true;
    try {
      const result = await fetcher(url, {
        cache: "no-store",
        redirect: "error",
        signal: signal(),
        headers: { apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY },
      });
      status = result.status;
      if (!result.ok) {
        outcome = "database_error";
        retryable = status === 429 || status >= 500;
        diagnostics.push({ attempt: attempts, status, type: status === 429 ? "rate_limited" : "http_error" });
        // Respect upstream cooldowns; never truncate a long Retry-After to fit.
        const retryAfter = result.headers.get("retry-after");
        if (retryAfter !== null) {
          const seconds = Number(retryAfter);
          const waitMs = retryAfter.trim() !== "" && Number.isFinite(seconds)
            ? seconds * 1000 : Date.parse(retryAfter) - Date.now();
          if (!Number.isFinite(waitMs) || waitMs > DELAY_MS) retryable = false;
        }
        await result.body?.cancel();
      } else {
        let rows: unknown;
        try {
          rows = await result.json();
        } catch (error) {
          if (error instanceof SyntaxError) {
            diagnostics.push({ attempt: attempts, status, type: "invalid_json" });
            return finish(503, "invalid_response");
          }
          throw error;
        }
        if (!Array.isArray(rows) || rows.length !== 1 || rows[0]?.id !== 1 || rows[0]?.marker !== "faa107-ok") {
          diagnostics.push({ attempt: attempts, status, type: "invalid_marker" });
          return finish(503, "invalid_response");
        }
        successfulReads += 1;
        diagnostics.push({ attempt: attempts, status, type: "marker_read" });
        if (successfulReads === TARGET_READS) return finish(200, "healthy");
        outcome = "insufficient_activity";
      }
    } catch (error) {
      // Never serialize upstream bodies, URLs, headers or exception messages.
      const type = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
        ? "timeout" : "network_error";
      diagnostics.push({ attempt: attempts, ...(status === undefined ? {} : { status }), type });
      outcome = "database_unreachable";
    }
    if (!retryable) return finish(503, outcome);
    if (attempts < MAX_ATTEMPTS) await sleep(DELAY_MS);
  }
  return finish(503, outcome);
}
