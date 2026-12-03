const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function load(file, mocks = {}) {
  const output = ts.transpileModule(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  Function("require", "module", "exports", output)((name) => {
    if (name in mocks) return mocks[name];
    if (name.endsWith(".css")) return {};
    if (name === "next/link") return "a";
    if (name === "@/lib/auth-recovery") return recovery;
    return require(name);
  }, module, module.exports);
  return module.exports;
}
const recovery = load("lib/auth-recovery.ts");

function authDouble(overrides = {}) {
  const calls = [];
  return {
    calls,
    async resetPasswordForEmail(...args) { calls.push(["request", ...args]); return { error: null }; },
    async getUser() { calls.push(["verify"]); return { data: { user: { id: "user-a" } }, error: null }; },
    async updateUser(...args) { calls.push(["update", ...args]); return { error: null }; },
    ...overrides,
  };
}

test("recovery requests use the PKCE callback and identical confirmation for unknown accounts", async () => {
  const auth = authDouble();
  await recovery.requestPasswordRecovery(auth, " learner@example.com ", "https://faa107training.org");
  assert.deepEqual(auth.calls, [["request", "learner@example.com", { redirectTo: "https://faa107training.org/auth/callback?next=/auth/reset-password" }]]);
  const unknown = authDouble({ async resetPasswordForEmail() { return { error: { code: "user_not_found", message: "private detail" } }; } });
  assert.equal(await recovery.requestPasswordRecovery(unknown, "unknown@example.com", "https://faa107training.org"), undefined);
  assert.match(recovery.RECOVERY_CONFIRMATION, /If an account/);
});

test("request failures expose actionable messages without provider or account details", async () => {
  for (const [error, expected] of [[{ status: 429 }, /Too many attempts/], [{ code: "over_email_send_rate_limit" }, /Too many attempts/], [{ status: 500, message: "secret provider detail" }, /could not request/]]) {
    const auth = authDouble({ async resetPasswordForEmail() { return { error }; } });
    await assert.rejects(recovery.requestPasswordRecovery(auth, "a@example.com", "http://localhost:3000"), expected);
  }
  const auth = authDouble({ async resetPasswordForEmail() { throw new Error("connection refused"); } });
  await assert.rejects(recovery.requestPasswordRecovery(auth, "a@example.com", "http://localhost:3000"), /Check your connection/);
});

test("password validation rejects mismatches and short passwords before any network call", async () => {
  const auth = authDouble();
  await assert.rejects(recovery.updateRecoveredPassword(auth, "user-a", "password-one", "password-two"), /do not match/);
  await assert.rejects(recovery.updateRecoveredPassword(auth, "user-a", "short", "short"), /at least 6/);
  assert.deepEqual(auth.calls, []);
});

test("password updates verify identity with the server before changing the password", async () => {
  const auth = authDouble();
  await recovery.updateRecoveredPassword(auth, "user-a", "new-password", "new-password");
  assert.deepEqual(auth.calls, [["verify"], ["update", { password: "new-password" }]]);
});

test("expired, missing, changed, and unverified sessions cannot update a password", async () => {
  for (const result of [{ data: { user: null }, error: null }, { data: { user: { id: "user-b" } }, error: null }, { data: { user: { id: "user-a" } }, error: { status: 401 } }]) {
    const auth = authDouble({ async getUser() { return result; } });
    await assert.rejects(recovery.updateRecoveredPassword(auth, "user-a", "new-password", "new-password"), /session is unavailable or has changed/);
    assert.deepEqual(auth.calls, []);
  }
  const auth = authDouble({ async getUser() { throw new Error("offline"); } });
  await assert.rejects(recovery.updateRecoveredPassword(auth, "user-a", "new-password", "new-password"), /Check your connection/);
  assert.deepEqual(auth.calls, []);
});

test("provider rejects weak, reused, expired, rate-limited, or failed password updates without false success", async () => {
  for (const [error, message] of [[{ code: "weak_password" }, /stronger password/], [{ code: "same_password" }, /different password/], [{ status: 401 }, /session is unavailable/], [{ status: 429 }, /Too many attempts/], [{ status: 500 }, /could not be updated/]]) {
    const auth = authDouble({ async updateUser() { return { error }; } });
    await assert.rejects(recovery.updateRecoveredPassword(auth, "user-a", "new-password", "new-password"), message);
  }
  const auth = authDouble({ async updateUser() { throw new Error("offline"); } });
  await assert.rejects(recovery.updateRecoveredPassword(auth, "user-a", "new-password", "new-password"), /Check your connection/);
});

test("server reset page only renders the form after successful user verification", async () => {
  const form = function PasswordRecoveryForm() {};
  for (const [result, allowed] of [[{ data: { user: { id: "user-a", email: "a@example.com" } }, error: null }, true], [{ data: { user: null }, error: null }, false], [{ data: { user: { id: "user-a" } }, error: new Error("expired") }, false], [new Error("offline"), false]]) {
    const page = load("app/auth/reset-password/page.tsx", {
      "@/components/password-recovery-form": { PasswordRecoveryForm: form },
      "@/lib/supabase/server": { createClient: async () => ({ auth: { getUser: async () => { if (result instanceof Error) throw result; return result; } } }) },
    });
    const tree = await page.default();
    assert.equal(tree.type === form, allowed);
    if (allowed) assert.equal(tree.props.userId, "user-a");
    else assert.match(require("react-dom/server").renderToStaticMarkup(tree), /Request a new reset link/);
  }
});

test("recovery forms render a disabled submit button and a POST method before JavaScript runs", () => {
  const { PasswordRecoveryForm } = load("components/password-recovery-form.tsx", {
    "@/lib/supabase/client": { createClient: () => ({ auth: {} }) },
    "@/app/auth/reset-password/actions": { updatePassword() { assert.fail("Unexpected password update"); } },
  });
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  for (const props of [{ mode: "request" }, { mode: "reset", userId: "user-a" }]) {
    const html = renderToStaticMarkup(createElement(PasswordRecoveryForm, props));
    assert.match(html, /<form[^>]*\bmethod="post"/);
    assert.match(html, /<button[^>]*type="submit"[^>]*disabled=""/);
    assert.doesNotMatch(html, /<input[^>]*\bvalue=/);
  }
});

test("design lab is unavailable in production and retained for development", () => {
  const notFound = () => { throw new Error("404"); };
  const layout = load("app/design-lab/layout.tsx", { "next/navigation": { notFound } });
  const previous = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = "production";
    assert.throws(() => layout.default({ children: "prototype" }), /404/);
    process.env.NODE_ENV = "development";
    assert.equal(layout.default({ children: "prototype" }), "prototype");
    assert.equal(layout.metadata.robots.index, false);
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});

test("password action uses its request-scoped client and rejects account changes", async () => {
  const captured = authDouble();
  let browserUser = "user-a";
  captured.getUser = async () => {
    browserUser = "user-b"; // Another tab changes browser cookies while this request is running.
    return { data: { user: { id: "user-a" } }, error: null };
  };
  const action = load("app/auth/reset-password/actions.ts", {
    "@/lib/supabase/server": { createClient: async () => ({ auth: captured }) },
  });
  assert.deepEqual(await action.updatePassword("user-a", "new-password", "new-password"), { error: null });
  assert.equal(browserUser, "user-b");
  assert.deepEqual(captured.calls, [["update", { password: "new-password" }]]);
  captured.calls.length = 0;
  const denied = await action.updatePassword("user-b", "new-password", "new-password");
  assert.match(denied.error, /session is unavailable/);
  assert.deepEqual(captured.calls, []);
});

test("password action rejects malformed input and hides service initialization failures", async () => {
  let calls = 0;
  const action = load("app/auth/reset-password/actions.ts", {
    "@/lib/supabase/server": { createClient: async () => { calls += 1; throw new Error("private configuration detail"); } },
  });
  assert.match((await action.updatePassword({}, "a", "a")).error, /Invalid password update/);
  assert.equal(calls, 0);
  assert.match((await action.updatePassword("user-a", "password", "password")).error, /service is unavailable/);
});
