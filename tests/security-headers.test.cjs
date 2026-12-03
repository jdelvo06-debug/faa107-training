const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const {
  unstable_getResponseFromNextConfig,
} = require("next/experimental/testing/server");

const root = path.resolve(__dirname, "..");
const applicationOrigin = "https://faa107training.org";

const representativeUrls = [
  "/",
  "/login",
  "/modules/1",
  "/auth/callback?code=x",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/_next/static/chunk.js",
  "/__security-header-catch-all-probe__/nested/path?x=1",
];

const baselineHeaders = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "x-frame-options": "DENY",
};

const expectedCspDirectives = [
  ["default-src", ["'self'"]],
  ["base-uri", ["'self'"]],
  ["object-src", ["'none'"]],
  ["frame-ancestors", ["'none'"]],
  ["script-src", ["'self'", "'unsafe-inline'"]],
  ["style-src", ["'self'", "'unsafe-inline'"]],
  ["img-src", ["'self'", "data:", "blob:", "https:"]],
  ["connect-src", ["'self'"]],
  ["font-src", ["'self'"]],
  ["form-action", ["'self'"]],
];

let configImportId = 0;

async function loadNextConfig({ url = "", key = "" } = {}) {
  const configUrl = pathToFileURL(path.join(root, "next.config.mjs"));
  configUrl.searchParams.set("test", String(++configImportId));
  const environment = {
    NODE_ENV: "production",
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: key,
  };
  const originalValues = Object.keys(environment).map((name) => [name, process.env[name]]);
  Object.assign(process.env, environment);
  try {
    return (await import(configUrl.href)).default;
  } finally {
    for (const [name, original] of originalValues) {
      if (original === undefined) delete process.env[name];
      else process.env[name] = original;
    }
  }
}

async function getConfiguredResponse(nextConfig, url) {
  return unstable_getResponseFromNextConfig({
    url: new URL(url, applicationOrigin).href,
    nextConfig,
  });
}

function parseDirectives(policy) {
  return policy
    .split(";")
    .map((directive) => directive.trim())
    .filter(Boolean)
    .map((directive) => {
      const [name, ...values] = directive.split(/\s+/);
      return [name, values];
    });
}

test("Next config applies the enforced security-header baseline to every route class", async () => {
  const nextConfig = await loadNextConfig();

  for (const url of representativeUrls) {
    const response = await getConfiguredResponse(nextConfig, url);

    for (const [name, value] of Object.entries(baselineHeaders)) {
      assert.equal(response.headers.get(name), name === "referrer-policy" && /^(\/auth(?:\/|$)|\/login$|\/signup$)/.test(url) ? "no-referrer" : value, `${url} must receive ${name}`);
    }

    assert.ok(
      response.headers.get("content-security-policy"),
      `${url} must receive enforced CSP`,
    );
    assert.equal(
      response.headers.get("content-security-policy-report-only"),
      null,
      `${url} must not receive report-only CSP`,
    );
    assert.equal(response.headers.get("report-to"), null, `${url} must not configure Report-To`);
    assert.equal(
      response.headers.get("reporting-endpoints"),
      null,
      `${url} must not configure Reporting-Endpoints`,
    );
  }
});

test("enforced CSP permits only the required directives and configured Supabase origins", async (t) => {
  const cases = [
    { name: "anonymous without provider configuration", sources: [] },
    { name: "incomplete provider configuration", url: "https://app-db.example", sources: [] },
    {
      name: "hosted provider",
      url: "https://app-db.example",
      key: "public-test-key",
      sources: ["https://app-db.example", "wss://app-db.example"],
    },
    {
      name: "local provider",
      url: "http://127.0.0.1:54321",
      key: "public-test-key",
      sources: ["http://127.0.0.1:54321", "ws://127.0.0.1:54321"],
    },
  ];

  for (const { name, url, key, sources } of cases) {
    await t.test(name, async () => {
      const nextConfig = await loadNextConfig({ url, key });
      const response = await getConfiguredResponse(nextConfig, "/login");
      const policy = response.headers.get("content-security-policy");
      const expected = expectedCspDirectives.map(([directive, values]) => [
        directive,
        directive === "connect-src" ? [...values, ...sources] : values,
      ]);

      assert.ok(policy, "enforced CSP header is required");
      assert.deepEqual(parseDirectives(policy), expected);
      assert.equal(policy, expected.map(([directive, values]) => `${directive} ${values.join(" ")}`).join("; "));
    });
  }
});

 test("authentication routes prohibit caching, indexing, and referrer disclosure", async () => {
  const config = await loadNextConfig();
  for (const url of ["/login", "/signup", "/auth/callback?code=secret", "/auth/forgot-password", "/auth/reset-password"]) {
    const response = await getConfiguredResponse(config, url);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  }
});
