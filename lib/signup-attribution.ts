export const FAA107_SIGNUP_ORIGINS = new Set([
  "https://faa107training.org",
  "https://faa107-training.vercel.app",
]);

export async function requestSignupIntent(method: "email" | "google", email?: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch("/auth/signup-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, email }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = await response.json();
    const value = method === "email" ? data.intent : data.authorizationUrl;
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
