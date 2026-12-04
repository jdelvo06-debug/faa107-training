const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash, createHmac } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const origin = 'https://faa107training.org';
const secret = 'a'.repeat(64);
const challenge = 'G'.repeat(43);
const compiled = ts.transpileModule(
  fs.readFileSync(path.join(__dirname, '../app/auth/signup-intent/route.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText;

function setup(rpcResult = { data: true, error: null }) {
  const calls = [];
  const route = { exports: {} };
  const localRequire = (name) => {
    if (name === '@/lib/signup-attribution') return { FAA107_SIGNUP_ORIGINS: new Set([origin]) };
    if (name === '@/lib/supabase/server') return {
      async createClient() {
        return {
          auth: {
            async signInWithOAuth(options) {
              assert.deepEqual(options, {
                provider: 'google',
                options: { redirectTo: origin + '/auth/callback', skipBrowserRedirect: true },
              });
              return { data: { url: `https://auth.example.test/authorize?code_challenge=${challenge}` } };
            },
          },
          rpc(name, params) {
            calls.push([name, params]);
            return { async abortSignal(signal) { assert.ok(signal); return rpcResult; } };
          },
        };
      },
    };
    return require(name);
  };
  new Function('require', 'module', 'exports', 'process', 'console', compiled)(
    localRequire, route, route.exports, { env: { FAA107_SIGNUP_ATTRIBUTION_SECRET: secret } },
    { warn() {} },
  );
  async function post(body, pageOrigin = origin) {
    return route.exports.POST(new Request(origin + '/auth/signup-intent', {
      method: 'POST',
      headers: { origin: pageOrigin, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }));
  }
  return { post, calls };
}

test('the site signs a one-time email binding without passing the address or key to the RPC', async () => {
  const { post, calls } = setup();
  const email = 'Learner@example.test';
  const response = await post({ method: 'email', email });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const { intent } = await response.json();
  const [[name, params]] = calls;
  assert.equal(name, 'register_faa107_signup_intent');
  assert.equal(params.intent_id, intent);
  assert.equal(params.email_binding, createHash('sha256').update(email.toLowerCase()).digest('hex'));
  const message = ['faa107.signup.v1', 'email', intent, params.email_binding, params.issued_at].join('|');
  assert.equal(params.signature, createHmac('sha256', secret).update(message).digest('hex'));
  assert.ok(!JSON.stringify(params).includes(email));
  assert.ok(!JSON.stringify(params).includes(secret));
});

test('the site registers the exact Google PKCE challenge and preserves safe failure behavior', async () => {
  const { post, calls } = setup({ data: false, error: null });
  assert.equal((await post({ method: 'google' }, 'https://elsewhere.test')).status, 403);
  assert.equal((await post({ method: 'email', email: 'A'.repeat(1200) + '@example.test' })).status, 400);
  assert.deepEqual(calls, []);
  const unavailable = await post({ method: 'google' });
  assert.equal(unavailable.status, 503);
  assert.equal(calls[0][1].intent_id, challenge);
  assert.equal(calls[0][1].email_binding, '');
  const success = await setup().post({ method: 'google' });
  assert.equal(success.status, 200);
  assert.equal((await success.json()).authorizationUrl, `https://auth.example.test/authorize?code_challenge=${challenge}`);
});
