const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// Exercise the real component's render/effect cycles with delayed auth and sync.
// No browser credentials or external service is involved.
function harness(t) {
  const previousWindow = global.window;
  const previousNavigator = Object.getOwnPropertyDescriptor(global, 'navigator');
  const connection = { onLine: true };
  Object.defineProperty(global, 'navigator', { configurable: true, value: connection });
  global.window = { addEventListener() {}, removeEventListener() {} };
  t.after(() => {
    global.window = previousWindow;
    if (previousNavigator) Object.defineProperty(global, 'navigator', previousNavigator);
    else delete global.navigator;
  });
  const slots = [];
  let cursor = 0, dirty = false, effects = [], tree;
  const state = {
    auth: { user: null, loading: true, progressSync: { userId: null, status: 'idle' } },
    progress: { modules: {} }, visits: [], activities: [],
  };
  const hooks = {
    useState(initial) {
      const id = cursor++;
      if (!(id in slots)) slots[id] = initial;
      return [slots[id], value => {
        const next = typeof value === 'function' ? value(slots[id]) : value;
        if (!Object.is(next, slots[id])) { slots[id] = next; dirty = true; }
      }];
    },
    useRef(initial) {
      const id = cursor++;
      if (!(id in slots)) slots[id] = { current: initial };
      return slots[id];
    },
    useMemo(fn) { return fn(); },
    useEffect(fn, deps) {
      const id = cursor++;
      const prior = slots[id];
      if (!prior || deps.some((value, i) => !Object.is(value, prior.deps[i]))) {
        effects.push(() => {
          prior?.cleanup?.();
          slots[id] = { deps, cleanup: fn() };
        });
      }
    },
  };
  const module = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../components/slide-viewer.tsx'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const localRequire = name => {
    if (name === 'react') return hooks;
    if (name === 'react/jsx-runtime') return require(name);
    if (name === '@/components/auth-provider') return { useAuth: () => state.auth };
    if (name === '@/lib/progress-storage') return {
      useProgress: () => state.progress, getProgress: () => state.progress,
      markSlideVisited: (...args) => state.visits.push(args), addActivity: activity => state.activities.push(activity),
    };
    if (name === 'framer-motion') return { useReducedMotion: () => true, AnimatePresence: 'div', motion: { article: 'article' } };
    if (name === '@/lib/utils') return { isFocusContained: () => true };
    if (name.endsWith('.css')) return { __esModule: true, default: {} };
    if (name.startsWith('next/')) return { __esModule: true, default: 'a' };
    if (name === 'lucide-react' || name.startsWith('@/components/ui/')) return new Proxy({}, { get: (_, key) => String(key) });
    throw new Error(`Unexpected dependency ${name}`);
  };
  new Function('require', 'module', 'exports', source)(localRequire, module, module.exports);
  const courseModule = {
    id: '1', number: 1, title: 'Lesson', description: 'Test lesson',
    slides: Array.from({ length: 4 }, (_, i) => ({ id: `m1-${i + 1}`, title: `Slide ${i + 1}`, blocks: [] })),
  };
  function render() {
    let attempts = 0;
    do {
      assert.ok(++attempts < 12, 'render/effects must settle');
      dirty = false; cursor = 0; effects = [];
      tree = module.exports.SlideViewer({ courseModule });
      effects.forEach(fn => fn());
    } while (dirty);
    return tree;
  }
  function find(predicate, node = tree) {
    if (!node || typeof node !== 'object') return null;
    if (Array.isArray(node)) return node.map(child => find(predicate, child)).find(Boolean);
    return predicate(node) ? node : find(predicate, node.props?.children ?? null);
  }
  return {
    state, render, courseModule, connection,
    title: () => find(node => node.type === 'h2')?.props.children,
    waiting: () => Boolean(find(node => node.props?.role === 'status')),
    slideButton: number => find(node => node.props?.['aria-label'] === `Go to slide ${number}`),
    navigate(number) { find(node => node.props?.['aria-label'] === `Go to slide ${number}`).props.onClick(); render(); },
  };
}

function bookmark(slide) {
  return { modules: { '1': { lastSlideId: `m1-${slide}`, visitedSlideIds: [`m1-${slide}`], completed: false } } };
}

test('waits for authenticated cloud restoration without writing an anonymous first-slide visit', t => {
  const h = harness(t);
  h.state.progress = bookmark(1);
  h.render();
  assert.equal(h.waiting(), true);
  assert.equal(h.title(), 'Slide 1');
  assert.equal(h.slideButton(2).props.disabled, true);
  h.state.auth = { user: { id: 'account-a' }, loading: false, progressSync: { userId: 'account-a', status: 'saving' } };
  h.render();
  assert.equal(h.waiting(), true);
  assert.deepEqual(h.state.visits, []);
  h.state.progress = bookmark(3);
  h.state.auth.progressSync.status = 'synced';
  h.render();
  assert.equal(h.title(), 'Slide 3');
  assert.deepEqual(h.state.visits, []);
  assert.deepEqual(h.state.activities, []);
  h.navigate(4);
  assert.deepEqual(h.state.visits, [['1', 'm1-4', 4]]);
  h.state.progress = bookmark(2); // A later sync must not move an active learner.
  h.render();
  assert.equal(h.title(), 'Slide 4');
  assert.equal(h.state.visits.length, 1);
});

test('restores each account separately and never uses the previous owner while sync is pending', t => {
  const h = harness(t);
  h.state.auth = { user: { id: 'account-a' }, loading: false, progressSync: { userId: 'account-a', status: 'synced' } };
  h.state.progress = bookmark(3);
  h.render();
  h.state.auth = { user: { id: 'account-b' }, loading: false, progressSync: { userId: 'account-a', status: 'synced' } };
  h.render();
  assert.equal(h.waiting(), true);
  assert.equal(h.title(), 'Slide 1');
  h.state.auth.progressSync = { userId: 'account-b', status: 'synced' };
  h.state.progress = bookmark(2);
  h.render();
  assert.equal(h.title(), 'Slide 2');
  assert.deepEqual(h.state.visits, []);
});

test('restores anonymous and offline account bookmarks without new visits', t => {
  const h = harness(t);
  h.state.auth.loading = false;
  h.state.progress = bookmark(2);
  h.render();
  assert.equal(h.title(), 'Slide 2');
  h.state.auth = { user: { id: 'offline-account' }, loading: false, progressSync: { userId: 'offline-account', status: 'local-only' } };
  h.state.progress = bookmark(4);
  h.render();
  assert.equal(h.title(), 'Slide 4');
  assert.deepEqual(h.state.visits, []);
});

test('new lessons record their first visit only after account selection settles', t => {
  const h = harness(t);
  h.render();
  assert.deepEqual(h.state.visits, []);
  h.state.auth.loading = false;
  h.render();
  assert.equal(h.title(), 'Slide 1');
  assert.deepEqual(h.state.visits, [['1', 'm1-1', 4]]);
  h.render();
  assert.equal(h.state.visits.length, 1);
});

test('returning to an account after an unfinished switch restores its latest bookmark', t => {
  const h = harness(t);
  h.state.auth = { user: { id: 'account-a' }, loading: false, progressSync: { userId: 'account-a', status: 'synced' } };
  h.state.progress = bookmark(3);
  h.render();
  h.state.auth = { user: { id: 'account-b' }, loading: false, progressSync: { userId: 'account-b', status: 'saving' } };
  h.render();
  assert.equal(h.waiting(), true);
  h.state.auth = { user: { id: 'account-a' }, loading: false, progressSync: { userId: 'account-a', status: 'synced' } };
  h.state.progress = bookmark(4);
  h.render();
  assert.equal(h.title(), 'Slide 4');
  assert.deepEqual(h.state.visits, []);
});

test('switching to a shorter module restores safely and records only its actual first slide', t => {
  const h = harness(t);
  h.state.auth.loading = false;
  h.state.progress = bookmark(4);
  h.render();
  h.courseModule.id = '2';
  h.courseModule.number = 2;
  h.courseModule.slides = [{ id: 'm2-1', title: 'Second module', blocks: [] }];
  h.render();
  assert.equal(h.title(), 'Second module');
  assert.deepEqual(h.state.visits, [['2', 'm2-1', 1]]);
});

test('offline cached account lessons do not wait for a stalled cloud request', t => {
  const h = harness(t);
  h.connection.onLine = false;
  h.state.auth = { user: { id: 'offline-account' }, loading: false, progressSync: { userId: 'offline-account', status: 'saving' } };
  h.state.progress = bookmark(3);
  h.render();
  assert.equal(h.title(), 'Slide 3');
  assert.deepEqual(h.state.visits, []);
  h.navigate(4);
  assert.equal(h.title(), 'Slide 4');
  assert.deepEqual(h.state.visits, [['1', 'm1-4', 4]]);
});

test('offline missing bookmarks do not invent a first-slide visit before cloud reconciliation', t => {
  const h = harness(t);
  h.connection.onLine = false;
  h.state.auth = { user: { id: 'offline-account' }, loading: false, progressSync: { userId: 'offline-account', status: 'saving' } };
  h.render();
  assert.equal(h.title(), 'Slide 1');
  assert.deepEqual(h.state.visits, []);
  h.navigate(2);
  assert.deepEqual(h.state.visits, [['1', 'm1-2', 4]]);
  h.state.progress = bookmark(4);
  h.state.auth.progressSync.status = 'synced';
  h.render();
  assert.equal(h.title(), 'Slide 2');
  assert.equal(h.state.visits.length, 1);
});
