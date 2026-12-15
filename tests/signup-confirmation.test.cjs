const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function mount(t, submitCredentials, {
  mode = 'signup', hydrated = true, origin = 'https://example.test', intent = 'test-intent',
} = {}) {
  const originalWindow = global.window;
  const redirects = [];
  const intentCalls = [];
  const oauthOptions = [];
  const challenge = 'g'.repeat(43);
  global.window = { location: { origin, assign: url => redirects.push(url) } };
  t.after(() => { global.window = originalWindow; });
  const slots = [];
  let cursor = 0, tree, oauthCalls = 0;
  let mountEffect;
  const auth = {
    [mode === 'signup' ? 'signUp' : 'signInWithPassword']: submitCredentials,
    async signInWithOAuth({ options }) {
      oauthCalls++;
      oauthOptions.push(options);
      return { data: { url: `https://auth.example.test/authorize?code_challenge=${challenge}` }, error: null };
    },
  };
  const mockRequire = name => {
    if (name === 'react') return {
      useState(initial) {
        const i = cursor++;
        if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial;
        return [slots[i], value => { slots[i] = value; }];
      },
      useRef(initial) {
        const i = cursor++;
        if (!(i in slots)) slots[i] = { current: initial };
        return slots[i];
      },
      useEffect(effect) { mountEffect ??= effect; },
    };
    if (name === 'react/jsx-runtime') return require(name);
    if (name === 'next/navigation') return { useRouter: () => ({ push() {}, refresh() {} }) };
    if (name === 'next/link') return { __esModule: true, default: 'a' };
    if (name === '@/lib/supabase/client') return { createClient: () => ({ auth }) };
    if (name === '@/lib/site-policy') return require('../lib/site-policy.ts');
    if (name === '@/lib/signup-attribution') return {
      FAA107_SIGNUP_ORIGINS: new Set(['https://faa107training.org', 'https://faa107-training.vercel.app']),
      async requestSignupIntent(...args) { intentCalls.push(args); return intent; },
    };
    if (name === '@/components/auth-policy-links') return { AuthPolicyLinks: 'div' };
    if (name === 'lucide-react') return new Proxy({}, { get: (_, key) => String(key) });
    if (name.endsWith('.css')) return { __esModule: true, default: {} };
    throw new Error(`Unexpected dependency: ${name}`);
  };
  const compiled = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../components/auth-form.tsx'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  class TestFormData extends Map {
    constructor(form) { super(Object.entries(form)); }
  }
  new Function('require', 'module', 'exports', 'FormData', compiled)(mockRequire, module, module.exports, TestFormData);
  const find = (predicate, node) => {
    if (!node || typeof node !== 'object') return null;
    if (Array.isArray(node)) return node.map(child => find(predicate, child)).find(Boolean) ?? null;
    return predicate(node) ? node : find(predicate, node.props?.children);
  };
  function render() { cursor = 0; tree = module.exports.AuthForm({ mode }); return tree; }
  render();
  function hydrate() { mountEffect(); render(); }
  if (hydrated) hydrate();
  return {
    render,
    hydrate,
    form: () => find(node => node.type === 'form', tree),
    input: name => find(node => node.type === 'input' && node.props.name === name, tree),
    submitButton: () => find(node => node.type === 'button' && node.props.type === 'submit', tree),
    status: () => find(node => node.props.role === 'status', tree),
    alert: () => find(node => node.props.role === 'alert', tree),
    google: () => find(node => node.type === 'button' && node.props.type === 'button', tree),
    oauthCalls: () => oauthCalls,
    oauthOptions,
    intentCalls,
    redirects,
    challenge,
  };
}

function submitEvent(preventDefault = () => {}, mode = 'signup') {
  const currentTarget = { email: 'learner@example.test', password: 'test-only-fixture' };
  if (mode === 'signup') currentTarget['confirm-password'] = currentTarget.password;
  return { currentTarget, preventDefault };
}

for (const mode of ['login', 'signup']) {
  test(`${mode} uses POST and waits to submit until the browser mounts the form`, async t => {
    const credentials = [];
    const h = mount(t, async ({ email, password }) => {
      credentials.push({ email, password });
      return { data: { session: null }, error: null };
    }, { mode, hydrated: false });
    assert.equal(h.form().props.method, 'post');
    assert.equal(h.submitButton().props.disabled, true);
    for (const name of mode === 'signup' ? ['email', 'password', 'confirm-password'] : ['email', 'password']) {
      assert.equal(h.input(name).props.value, undefined);
    }
    let prevented = false;
    await h.form().props.onSubmit(submitEvent(() => { prevented = true; }, mode));
    assert.equal(prevented, true);
    assert.deepEqual(credentials, []);
    h.hydrate();
    assert.equal(h.submitButton().props.disabled, false);
    await h.form().props.onSubmit(submitEvent(undefined, mode));
    assert.deepEqual(credentials, [{ email: 'learner@example.test', password: 'test-only-fixture' }]);
  });
}

test('email signup requests a server intent only on production origins', async t => {
  for (const origin of [
    'https://faa107training.org',
    'https://faa107-training.vercel.app',
    'http://localhost:3000',
    'https://example.test',
  ]) {
    await t.test(origin, async t => {
      const h = mount(t, async ({ options }) => {
        const production = origin === 'https://faa107training.org' || origin === 'https://faa107-training.vercel.app';
        assert.equal(options.emailRedirectTo, `${origin}/auth/callback`);
        assert.deepEqual(options.data, production ? { faa107_signup_intent: 'test-intent' } : undefined);
        return { data: { session: null }, error: null };
      }, { origin });
      await h.form().props.onSubmit(submitEvent());
      h.render();
      assert.ok(h.status());
    });
  }
});

test('email signup continues when a signup intent is unavailable', async t => {
  const h = mount(t, async ({ options }) => {
    assert.equal(options.data, undefined);
    return { data: { session: null }, error: null };
  }, { origin: 'https://faa107training.org', intent: null });
  await h.form().props.onSubmit(submitEvent());
  h.render();
  assert.ok(h.status());
});

test('Google preserves ordinary sign-in when the site kickoff is unavailable', async t => {
  const h = mount(t, async () => {}, { origin: 'https://faa107training.org', intent: null });
  await h.google().props.onClick();
  assert.deepEqual(h.intentCalls, [['google']]);
  assert.equal(h.oauthOptions[0].redirectTo, 'https://faa107training.org/auth/callback');
  assert.deepEqual(h.redirects, []);
});

test('Google navigates to the site-issued authorization URL without starting a second PKCE flow', async t => {
  const url = 'https://auth.example.test/authorize';
  const h = mount(t, async () => {}, { origin: 'https://faa107training.org', intent: url });
  await h.google().props.onClick();
  assert.deepEqual(h.intentCalls, [['google']]);
  assert.equal(h.oauthCalls(), 0);
  assert.deepEqual(h.redirects, [url]);
});

test('successful signup replaces credentials with confirmation instructions and prevents duplicate requests', async t => {
  let calls = 0, complete;
  const h = mount(t, () => { calls++; return new Promise(resolve => { complete = resolve; }); });
  const submit = h.form().props.onSubmit;
  const google = h.google().props.onClick;
  const first = submit(submitEvent());
  await submit(submitEvent());
  await google();
  assert.equal(calls, 1);
  assert.equal(h.oauthCalls(), 0);
  complete({ data: { session: null }, error: null });
  await first;
  h.render();
  assert.equal(h.form(), null);
  assert.equal(h.google(), null);
  assert.ok(h.status());
  assert.match(JSON.stringify(h.status()), /Check your email/);
  assert.match(JSON.stringify(h.status()), /same browser and device/);
  assert.ok(JSON.stringify(h.status()).includes('mailto:support@dronewire.org?subject=%5BFAA%20107%5D%20Support'));
});

test('a rate-limited signup keeps the form available for a deliberate retry', async t => {
  let calls = 0;
  const h = mount(t, async () => { calls++; return { data: {}, error: { message: 'Wait 60 seconds before trying again.' } }; });
  await h.form().props.onSubmit(submitEvent());
  h.render();
  assert.equal(h.alert().props.children, 'Wait 60 seconds before trying again.');
  assert.ok(h.form());
  await h.form().props.onSubmit(submitEvent());
  assert.equal(calls, 2);
});
