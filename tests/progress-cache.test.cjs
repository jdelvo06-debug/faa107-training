const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const moduleCache = new Map();
const NOW = new Date("2026-07-12T18:00:00.000Z");
const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const GENERATION = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

function loadTypeScriptModule(relativePath) {
  const withExtension = relativePath.endsWith(".ts") ? relativePath : `${relativePath}.ts`;
  const absolutePath = path.join(root, withExtension);
  if (moduleCache.has(absolutePath)) return moduleCache.get(absolutePath).exports;
  const source = fs.readFileSync(absolutePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: absolutePath,
  }).outputText;
  const loaded = { exports: {} };
  moduleCache.set(absolutePath, loaded);
  const localRequire = (specifier) => {
    if (specifier === "react") return { useEffect: () => {}, useState: (value) => [value, () => {}] };
    if (specifier.startsWith("@/")) return loadTypeScriptModule(specifier.slice(2));
    if (specifier.startsWith("./")) return loadTypeScriptModule(path.join(path.dirname(withExtension), specifier));
    return require(specifier);
  };
  new Function("exports", "require", "module", "__filename", "__dirname", output)(
    loaded.exports,
    localRequire,
    loaded,
    absolutePath,
    path.dirname(absolutePath),
  );
  return loaded.exports;
}

class MemoryStorage {
  constructor(entries = {}) {
    this.values = new Map(Object.entries(entries));
    this.reads = [];
  }
  getItem(key) {
    this.reads.push(key);
    return this.values.get(key) ?? null;
  }
  setItem(key, value) {
    this.values.set(key, value);
  }
  removeItem(key) {
    this.values.delete(key);
  }
}

class ImmediateLocks {
  constructor() {
    this.requests = [];
  }
  request(name, options, callback) {
    this.requests.push({ name, options });
    return callback();
  }
}

function emptyProgress(overrides = {}) {
  return {
    version: 1,
    modules: {},
    quizAttempts: [],
    flashcards: {},
    examAttempts: [],
    recentActivity: [],
    ...overrides,
  };
}

function progressWithSlide(slideId) {
  return emptyProgress({ modules: { "1": { visitedSlideIds: [slideId], completed: false, lastSlideId: slideId } } });
}

test("owner-scoped keys are exact and invalid owner IDs are rejected", () => {
  const { anonymousProgressKey, progressKeyForUser, unsyncedKeyForUser, anonymousImportKey } = loadTypeScriptModule("lib/progress-cache");
  assert.equal(anonymousProgressKey, "faa107-progress-v1");
  assert.equal(progressKeyForUser(USER_A), `faa107-progress-v1:${USER_A}`);
  assert.equal(unsyncedKeyForUser(USER_A), `faa107-progress-unsynced-v1:${USER_A}`);
  assert.equal(anonymousImportKey, "faa107-progress-anonymous-import-v1");
  assert.throws(() => progressKeyForUser("NOT-A-UUID"), /valid lowercase UUID/);
});

test("reading user B never reads anonymous or user A bytes", () => {
  const { createNeverSyncedEnvelope, progressKeyForUser, readAuthenticatedCache } = loadTypeScriptModule("lib/progress-cache");
  const storage = new MemoryStorage({
    "faa107-progress-v1": JSON.stringify(progressWithSlide("m1-1")),
    [progressKeyForUser(USER_A)]: JSON.stringify(createNeverSyncedEnvelope(progressWithSlide("m1-2"), NOW)),
    [progressKeyForUser(USER_B)]: JSON.stringify(createNeverSyncedEnvelope(progressWithSlide("m1-3"), NOW)),
  });
  const result = readAuthenticatedCache(storage, USER_B, NOW);
  assert.equal(result.status, "ok");
  assert.deepEqual(result.envelope.progress.modules["1"].visitedSlideIds, ["m1-3"]);
  assert.deepEqual(storage.reads, [progressKeyForUser(USER_B)]);
});

test("authenticated envelope preserves generation epoch revision and base metadata on local writes", () => {
  const { progressKeyForUser, readAuthenticatedCache, updateAuthenticatedProgress, writeAuthenticatedCache } = loadTypeScriptModule("lib/progress-cache");
  const storage = new MemoryStorage();
  const base = progressWithSlide("m1-1");
  writeAuthenticatedCache(storage, USER_A, {
    envelopeVersion: 1,
    progress: base,
    resetGeneration: GENERATION,
    resetEpoch: "9007199254740993",
    revision: "9007199254740995",
    baseProgress: base,
  }, NOW);
  updateAuthenticatedProgress(storage, USER_A, progressWithSlide("m1-2"), NOW);
  const stored = readAuthenticatedCache(storage, USER_A, NOW);
  assert.equal(stored.status, "ok");
  assert.deepEqual({
    resetGeneration: stored.envelope.resetGeneration,
    resetEpoch: stored.envelope.resetEpoch,
    revision: stored.envelope.revision,
    baseProgress: stored.envelope.baseProgress,
  }, {
    resetGeneration: GENERATION,
    resetEpoch: "9007199254740993",
    revision: "9007199254740995",
    baseProgress: base,
  });
  assert.deepEqual(stored.envelope.progress.modules["1"].visitedSlideIds, ["m1-2"]);
  assert.equal(JSON.parse(storage.values.get(progressKeyForUser(USER_A))).resetEpoch, "9007199254740993");
});

test("untagged malformed and future-version scoped cache bytes remain unmodified and unpromoted", () => {
  const { progressKeyForUser, readAuthenticatedCache, updateAuthenticatedProgress } = loadTypeScriptModule("lib/progress-cache");
  for (const [raw, expectedStatus] of [
    [JSON.stringify(progressWithSlide("m1-1")), "invalid"],
    ["{malformed", "invalid"],
    [JSON.stringify({ envelopeVersion: 1, progress: { version: 2 }, resetGeneration: null, resetEpoch: null, revision: null, baseProgress: null }), "unsupported"],
  ]) {
    const key = progressKeyForUser(USER_A);
    const storage = new MemoryStorage({ [key]: raw });
    assert.equal(readAuthenticatedCache(storage, USER_A, NOW).status, expectedStatus);
    assert.throws(() => updateAuthenticatedProgress(storage, USER_A, emptyProgress(), NOW), /unverified authenticated cache/);
    assert.equal(storage.values.get(key), raw);
  }
});

test("envelope metadata accepts only lowercase UUIDs and canonical non-negative decimal strings", () => {
  const { progressKeyForUser, readAuthenticatedCache } = loadTypeScriptModule("lib/progress-cache");
  const variants = [
    { resetGeneration: GENERATION.toUpperCase(), resetEpoch: "0", revision: "0" },
    { resetGeneration: GENERATION, resetEpoch: "01", revision: "0" },
    { resetGeneration: GENERATION, resetEpoch: "0", revision: -1 },
    { resetGeneration: GENERATION, resetEpoch: null, revision: "0" },
  ];
  for (const metadata of variants) {
    const key = progressKeyForUser(USER_A);
    const raw = JSON.stringify({ envelopeVersion: 1, progress: emptyProgress(), baseProgress: emptyProgress(), ...metadata });
    const storage = new MemoryStorage({ [key]: raw });
    assert.equal(readAuthenticatedCache(storage, USER_A, NOW).status, "invalid");
    assert.equal(storage.values.get(key), raw);
  }
});

test("scoped envelopes classify generation and epoch mismatches as stale without merging bytes", () => {
  const { classifyAuthenticatedEnvelope } = loadTypeScriptModule("lib/progress-cache");
  const envelope = {
    envelopeVersion: 1,
    progress: progressWithSlide("m1-1"),
    resetGeneration: GENERATION,
    resetEpoch: "7",
    revision: "9",
    baseProgress: progressWithSlide("m1-1"),
  };
  assert.equal(classifyAuthenticatedEnvelope(envelope, GENERATION, "7"), "current");
  assert.equal(classifyAuthenticatedEnvelope(envelope, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", "7"), "stale");
  assert.equal(classifyAuthenticatedEnvelope(envelope, GENERATION, "8"), "stale");
  assert.equal(classifyAuthenticatedEnvelope({ ...envelope, resetGeneration: null, resetEpoch: null, revision: null, baseProgress: null }, GENERATION, "7"), "unverified");
});

test("anonymous import claims persist and verify the exact normalized snapshot and SHA-256 hash under a Web Lock", async () => {
  const { anonymousImportKey, anonymousProgressKey, claimAnonymousProgress, readAnonymousImportSnapshot } = loadTypeScriptModule("lib/progress-cache");
  const anonymous = progressWithSlide("m1-1");
  const storage = new MemoryStorage({ [anonymousProgressKey]: JSON.stringify(anonymous) });
  const locks = new ImmediateLocks();
  const result = await claimAnonymousProgress(storage, locks, USER_A, NOW);
  assert.equal(result.status, "claimed");
  assert.match(result.claim.snapshotHash, /^[a-f0-9]{64}$/);
  assert.deepEqual(result.claim.snapshot, anonymous);
  assert.deepEqual(locks.requests, [{ name: anonymousImportKey, options: { mode: "exclusive" } }]);
  assert.deepEqual(await readAnonymousImportSnapshot(storage, USER_A, NOW), result.claim);
  assert.equal(JSON.parse(storage.values.get(anonymousImportKey)).state, "pending");
});

test("pending import retry uses its durable snapshot when anonymous progress mutates", async () => {
  const { anonymousProgressKey, claimAnonymousProgress, readAnonymousImportSnapshot } = loadTypeScriptModule("lib/progress-cache");
  const original = progressWithSlide("m1-1");
  const later = progressWithSlide("m1-2");
  const storage = new MemoryStorage({ [anonymousProgressKey]: JSON.stringify(original) });
  const locks = new ImmediateLocks();
  const first = await claimAnonymousProgress(storage, locks, USER_A, NOW);
  storage.setItem(anonymousProgressKey, JSON.stringify(later));
  const retry = await claimAnonymousProgress(storage, locks, USER_A, NOW);
  assert.equal(retry.status, "pending");
  assert.deepEqual(retry.claim.snapshot, original);
  assert.deepEqual((await readAnonymousImportSnapshot(storage, USER_A, NOW)).snapshot, original);
});

test("claim ownership is pinned to the first user and completed claims never import twice", async () => {
  const { anonymousProgressKey, claimAnonymousProgress, completeAnonymousImport } = loadTypeScriptModule("lib/progress-cache");
  const storage = new MemoryStorage({ [anonymousProgressKey]: JSON.stringify({
    ...progressWithSlide("m1-1"), guestExamResetId: GENERATION,
  }) });
  const locks = new ImmediateLocks();
  const claimed = await claimAnonymousProgress(storage, locks, USER_A, NOW);
  assert.equal((await claimAnonymousProgress(storage, locks, USER_B, NOW)).status, "owned-by-other");
  const completed = await completeAnonymousImport(storage, locks, USER_A, claimed.claim.snapshotHash, NOW);
  assert.deepEqual(completed, { status: "complete", anonymousCleared: true });
  assert.deepEqual(JSON.parse(storage.getItem(anonymousProgressKey)), { ...emptyProgress(), guestExamResetId: GENERATION });
  assert.equal((await claimAnonymousProgress(storage, locks, USER_A, NOW)).status, "complete");
  assert.equal((await claimAnonymousProgress(storage, locks, USER_B, NOW)).status, "owned-by-other");
});

test("completion preserves anonymous progress changed after a pending claim", async () => {
  const { anonymousProgressKey, claimAnonymousProgress, completeAnonymousImport } = loadTypeScriptModule("lib/progress-cache");
  const original = progressWithSlide("m1-1");
  const later = progressWithSlide("m1-2");
  const storage = new MemoryStorage({ [anonymousProgressKey]: JSON.stringify(original) });
  const locks = new ImmediateLocks();
  const claimed = await claimAnonymousProgress(storage, locks, USER_A, NOW);
  storage.setItem(anonymousProgressKey, JSON.stringify(later));
  const completed = await completeAnonymousImport(storage, locks, USER_A, claimed.claim.snapshotHash, NOW);
  assert.deepEqual(completed, { status: "complete", anonymousCleared: false });
  assert.deepEqual(JSON.parse(storage.values.get(anonymousProgressKey)), later);
});

test("storage-denied or lock-denied browsers skip automatic import without changing anonymous bytes", async () => {
  const { anonymousProgressKey, claimAnonymousProgress } = loadTypeScriptModule("lib/progress-cache");
  const raw = JSON.stringify(progressWithSlide("m1-1"));
  const deniedStorage = new MemoryStorage({ [anonymousProgressKey]: raw });
  deniedStorage.setItem = () => { throw new Error("SecurityError"); };
  assert.equal((await claimAnonymousProgress(deniedStorage, new ImmediateLocks(), USER_A, NOW)).status, "unavailable");
  assert.equal(deniedStorage.values.get(anonymousProgressKey), raw);
  const storage = new MemoryStorage({ [anonymousProgressKey]: raw });
  const deniedLocks = { request: async () => { throw new Error("NotSupportedError"); } };
  assert.equal((await claimAnonymousProgress(storage, deniedLocks, USER_A, NOW)).status, "unavailable");
  assert.equal(storage.values.get(anonymousProgressKey), raw);
});

test("an import claim that cannot be read back is discarded instead of becoming partially durable", async () => {
  const { anonymousImportKey, anonymousProgressKey, claimAnonymousProgress } = loadTypeScriptModule("lib/progress-cache");
  const raw = JSON.stringify(progressWithSlide("m1-1"));
  const storage = new MemoryStorage({ [anonymousProgressKey]: raw });
  let claimWritten = false;
  const originalGetItem = storage.getItem.bind(storage);
  storage.setItem = (key, value) => {
    storage.values.set(key, value);
    if (key === anonymousImportKey) claimWritten = true;
  };
  storage.getItem = (key) => {
    if (key === anonymousImportKey && claimWritten) throw new Error("SecurityError");
    return originalGetItem(key);
  };
  const result = await claimAnonymousProgress(storage, new ImmediateLocks(), USER_A, NOW);
  assert.equal(result.status, "unavailable");
  assert.equal(storage.values.has(anonymousImportKey), false);
  assert.equal(storage.values.get(anonymousProgressKey), raw);
});

test("unsynced markers are owner-scoped and preserve bigint-safe generation metadata", () => {
  const { clearUnsyncedMarker, readUnsyncedMarker, unsyncedKeyForUser, writeUnsyncedMarker } = loadTypeScriptModule("lib/progress-cache");
  const storage = new MemoryStorage();
  const marker = { dirty: true, resetGeneration: GENERATION, lastAttemptAt: "2026-07-12T17:00:00.000Z" };
  writeUnsyncedMarker(storage, USER_A, marker);
  assert.deepEqual(readUnsyncedMarker(storage, USER_A), marker);
  assert.equal(readUnsyncedMarker(storage, USER_B), null);
  assert.ok(storage.values.has(unsyncedKeyForUser(USER_A)));
  clearUnsyncedMarker(storage, USER_A);
  assert.equal(readUnsyncedMarker(storage, USER_A), null);
});

test("unavailable browser storage keeps learner actions usable and signals a failed save", () => {
  const originalWindow = global.window;
  const learner = loadTypeScriptModule("lib/progress-storage");
  const values = new Map();
  const events = [];
  let blocked = true;
  let full = false;
  global.window = {
    get localStorage() {
      if (blocked) throw new DOMException("Storage blocked", "SecurityError");
      return {
        getItem: (key) => values.get(key) ?? null,
        setItem(key, value) {
          if (full) throw new DOMException("Storage full", "QuotaExceededError");
          values.set(key, value);
        },
        removeItem: (key) => values.delete(key),
      };
    },
    dispatchEvent: (event) => events.push(event.type),
  };
  let notifications = 0;
  const unsubscribe = learner.subscribeProgressWrites(() => { notifications++; });
  try {
    assert.equal(learner.getProgressStorageIssue(), "unavailable", "a failed read is visible before a save");
    assert.doesNotThrow(() => learner.markSlideVisited("1", "m1-1", 8));
    assert.equal(learner.getProgressStorageIssue(), "unavailable");
    blocked = false;
    assert.equal(learner.saveProgress(progressWithSlide("m1-1")), true);
    assert.equal(learner.getProgressStorageIssue(), null);
    full = true;
    assert.doesNotThrow(() => learner.reviewFlashcard({ id: "fc-1-ftn", moduleId: "1" }, true));
    assert.equal(learner.getProgressStorageIssue(), "unavailable");
    assert.deepEqual(learner.getProgress().modules["1"].visitedSlideIds, ["m1-1"]);
    assert.equal(notifications, 1, "failed writes must not trigger cloud sync");
    assert.ok(events.includes("faa107-progress-storage"));
  } finally {
    unsubscribe();
    full = false;
    blocked = false;
    learner.saveProgress(emptyProgress());
    global.window = originalWindow;
  }
});

test("corrupt owner or guest data stays intact and switching accounts clears the storage warning", () => {
  const originalWindow = global.window;
  const learner = loadTypeScriptModule("lib/progress-storage");
  const storage = new MemoryStorage();
  global.window = { localStorage: storage, dispatchEvent: () => true };
  const guestKey = "faa107-progress-v1";
  const ownerKey = `${guestKey}:${USER_A}`;
  try {
    storage.setItem(guestKey, '{"version":1,"modules":{"1":{"visitedSlideIds":123}}}');
    assert.equal(learner.getProgressStorageIssue(), "unreadable", "a corrupt cache is visible before a save");
    assert.doesNotThrow(() => learner.markSlideVisited("1", "m1-1", 8));
    assert.equal(learner.getProgressStorageIssue(), "unreadable");
    assert.equal(storage.getItem(guestKey), '{"version":1,"modules":{"1":{"visitedSlideIds":123}}}');
    learner.setProgressOwner(USER_A);
    assert.equal(learner.getProgressStorageIssue(), null);
    storage.setItem(ownerKey, "{broken");
    assert.equal(learner.saveProgress(progressWithSlide("m1-1")), false);
    assert.equal(learner.getProgressStorageIssue(), "unreadable");
    assert.equal(storage.getItem(ownerKey), "{broken");
    learner.setProgressOwner(USER_B);
    assert.equal(learner.getProgressStorageIssue(), null);
    assert.equal(learner.saveProgress(progressWithSlide("m1-1")), true);
    assert.equal(storage.getItem(ownerKey), "{broken");
  } finally {
    learner.setProgressOwner(null);
    global.window = originalWindow;
  }
});

test("failed exam completion or guest reset preserves the saved exam draft", () => {
  const originalWindow = global.window;
  const learner = loadTypeScriptModule("lib/progress-storage");
  const storage = new MemoryStorage();
  const setItem = storage.setItem.bind(storage);
  let full = false;
  storage.setItem = (key, value) => {
    if (full) throw new DOMException("Storage full", "QuotaExceededError");
    setItem(key, value);
  };
  global.window = { localStorage: storage, dispatchEvent: () => true };
  try {
    learner.setProgressOwner(null);
    const draft = learner.createExamDraft(null);
    assert.equal(learner.saveActiveExamSession({ version: 1 }, draft, true), "saved");
    full = true;
    assert.deepEqual(learner.completeExamAttempt({ score: 0, total: 1, passed: false, topicScores: {}, flaggedCount: 0 }, draft), {
      persisted: false,
      activeSessionCleared: false,
    });
    assert.equal(learner.resetProgress(), false);
    assert.equal(learner.getActiveExamDraftId(null), draft.id);
  } finally {
    full = false;
    learner.saveProgress(emptyProgress());
    global.window = originalWindow;
  }
});

test("a server-confirmed reset hides the previous cache and blocks its draft while storage catches up", () => {
  const originalWindow = global.window;
  const learner = loadTypeScriptModule("lib/progress-storage");
  const owner = "33333333-3333-4333-8333-333333333333";
  const accountKey = `faa107-progress-v1:${owner}`;
  const old = progressWithSlide("m1-1");
  const nextGeneration = "99999999-9999-4999-8999-999999999999";
  const oldRaw = JSON.stringify({ envelopeVersion: 1, progress: old, baseProgress: old, resetGeneration: GENERATION, resetEpoch: "0", revision: "2" });
  const storage = new MemoryStorage({ [accountKey]: oldRaw });
  global.window = { localStorage: storage, dispatchEvent: () => true };
  try {
    learner.setProgressOwner(owner);
    const draft = learner.createExamDraft(owner);
    assert.equal(learner.saveActiveExamSession({ version: 1 }, draft, true), "saved");
    learner.rememberConfirmedProgressReset(owner, nextGeneration, "1");
    assert.equal(learner.getActiveExamDraftId(owner), null);
    assert.deepEqual(learner.getProgress().modules, {});
    assert.equal(learner.saveProgress(progressWithSlide("m1-2")), false);
    assert.equal(storage.getItem(accountKey), oldRaw);
    storage.setItem(accountKey, JSON.stringify({ envelopeVersion: 1, progress: emptyProgress(), baseProgress: emptyProgress(), resetGeneration: nextGeneration, resetEpoch: "1", revision: "3" }));
    assert.equal(learner.saveProgress(progressWithSlide("m1-2")), true);
    assert.equal(learner.getProgress().modules["1"].lastSlideId, "m1-2");
  } finally {
    learner.setProgressOwner(null);
    global.window = originalWindow;
  }
});

test("saving one exam attempt remains idempotent if the browser cannot remove the completed draft", () => {
  const originalWindow = global.window;
  const learner = loadTypeScriptModule("lib/progress-storage");
  const storage = new MemoryStorage();
  storage.removeItem = () => { throw new DOMException("Storage blocked", "SecurityError"); };
  global.window = { localStorage: storage, dispatchEvent: () => true };
  try {
    learner.setProgressOwner(null);
    const draft = learner.createExamDraft(null);
    assert.equal(learner.saveActiveExamSession({ version: 1 }, draft, true), "saved");
    const result = { score: 0, total: 1, passed: false, topicScores: {}, flaggedCount: 0 };
    for (let retry = 0; retry < 2; retry++) {
      assert.deepEqual(learner.completeExamAttempt(result, draft), { persisted: true, activeSessionCleared: false });
    }
    assert.deepEqual(learner.getProgress().examAttempts.map((attempt) => attempt.id), [draft.id]);
    assert.equal(learner.getActiveExamSession([]), null);
  } finally {
    global.window = originalWindow;
  }
});

test("the synchronous progress funnel preserves anonymous behavior and authenticated envelope metadata", () => {
  const originalWindow = global.window;
  const storage = new MemoryStorage();
  const events = [];
  global.window = { localStorage: storage, dispatchEvent: (event) => events.push(event.type) };
  try {
    const progressStorage = loadTypeScriptModule("lib/progress-storage");
    const { progressKeyForUser } = loadTypeScriptModule("lib/progress-cache");
    progressStorage.setProgressOwner(null);
    progressStorage.saveProgress(progressWithSlide("m1-1"));
    assert.ok(storage.values.has("faa107-progress-v1"));

    const envelope = {
      envelopeVersion: 1,
      progress: progressWithSlide("m1-1"),
      resetGeneration: GENERATION,
      resetEpoch: "7",
      revision: "9",
      baseProgress: progressWithSlide("m1-1"),
    };
    storage.setItem(progressKeyForUser(USER_A), JSON.stringify(envelope));
    progressStorage.setProgressOwner(USER_A);
    progressStorage.saveProgress(progressWithSlide("m1-2"));
    const stored = JSON.parse(storage.values.get(progressKeyForUser(USER_A)));
    assert.deepEqual({ resetGeneration: stored.resetGeneration, resetEpoch: stored.resetEpoch, revision: stored.revision, baseProgress: stored.baseProgress }, {
      resetGeneration: GENERATION,
      resetEpoch: "7",
      revision: "9",
      baseProgress: progressWithSlide("m1-1"),
    });
    assert.deepEqual(stored.progress.modules["1"].visitedSlideIds, ["m1-2"]);
    assert.deepEqual(JSON.parse(storage.values.get("faa107-progress-v1")).modules["1"].visitedSlideIds, ["m1-1"]);
    assert.deepEqual(events, ["faa107-progress", "faa107-progress"]);
  } finally {
    const progressStorage = moduleCache.get(path.join(root, "lib/progress-storage.ts"))?.exports;
    progressStorage?.setProgressOwner(null);
    global.window = originalWindow;
  }
});

test("browser recovery reconciles legacy combined reviews and counts each catalog card once", async () => {
  const { anonymousProgressKey, claimAnonymousProgress, completeAnonymousImport, progressKeyForUser, readAuthenticatedCache } = loadTypeScriptModule("lib/progress-cache");
  const progressStorage = loadTypeScriptModule("lib/progress-storage");
  const { getFlashcardTotals } = loadTypeScriptModule("lib/progress-selectors");
  const earlier = "2026-07-12T10:00:00.000Z";
  const later = "2026-07-12T11:00:00.000Z";
  const legacy = emptyProgress({
    flashcards: {
      all: {
        known: ["fc-1-ftn", "fc-1-ftn", "fc-3-classc", "invalid"],
        unknown: ["fc-1-uag"],
        reviewedAt: { "fc-1-ftn": later },
      },
      "1": {
        known: ["fc-1-uag"],
        unknown: ["fc-1-ftn"],
        reviewedAt: { "fc-1-ftn": earlier },
      },
    },
  });
  const expected = {
    "1": { known: ["fc-1-ftn", "fc-1-uag"], unknown: [], reviewedAt: { "fc-1-ftn": later } },
    "3": { known: ["fc-3-classc"], unknown: [] },
  };
  const storage = new MemoryStorage({
    [anonymousProgressKey]: JSON.stringify(legacy),
    [progressKeyForUser(USER_A)]: JSON.stringify({
      envelopeVersion: 1,
      progress: legacy,
      baseProgress: legacy,
      resetGeneration: GENERATION,
      resetEpoch: "0",
      revision: "1",
    }),
  });
  const originalWindow = global.window;
  global.window = { localStorage: storage, dispatchEvent: () => true };
  try {
    progressStorage.setProgressOwner(null);
    assert.deepEqual(progressStorage.getProgress().flashcards, expected);
    const { flashcards } = loadTypeScriptModule("lib/flashcards");
    assert.deepEqual(getFlashcardTotals(progressStorage.getProgress()), { total: flashcards.length, reviewed: 3, known: 3, unknown: 0 });
    const locks = new ImmediateLocks();
    const { claim } = await claimAnonymousProgress(storage, locks, USER_A, NOW);
    assert.deepEqual(claim.snapshot.flashcards, expected);
    assert.equal((await claimAnonymousProgress(storage, locks, USER_B, NOW)).status, "owned-by-other");
    assert.equal((await completeAnonymousImport(storage, locks, USER_A, claim.snapshotHash, NOW)).anonymousCleared, true);
    const { envelope } = readAuthenticatedCache(storage, USER_A, NOW);
    assert.deepEqual(envelope.progress.flashcards, expected);
    assert.deepEqual(envelope.baseProgress.flashcards, { "1": legacy.flashcards["1"] });
    progressStorage.setProgressOwner(USER_A);
    assert.deepEqual(progressStorage.getProgress().flashcards, expected);
    progressStorage.setProgressOwner(USER_B);
    assert.deepEqual(progressStorage.getProgress().flashcards, {});
  } finally {
    progressStorage.setProgressOwner(null);
    global.window = originalWindow;
  }
});

test("finishing an older anonymous import preserves recovered reviews outside its snapshot", async () => {
  const { anonymousProgressKey, claimAnonymousProgress, completeAnonymousImport } = loadTypeScriptModule("lib/progress-cache");
  const original = progressWithSlide("m1-1");
  const storage = new MemoryStorage({ [anonymousProgressKey]: JSON.stringify(original) });
  const locks = new ImmediateLocks();
  const { claim } = await claimAnonymousProgress(storage, locks, USER_A, NOW);
  const legacy = { ...original, flashcards: { all: { known: ["fc-1-ftn"], unknown: [] } } };
  storage.setItem(anonymousProgressKey, JSON.stringify(legacy));

  assert.equal((await claimAnonymousProgress(storage, locks, USER_A, NOW)).claim.snapshotHash, claim.snapshotHash);
  assert.deepEqual(await completeAnonymousImport(storage, locks, USER_A, claim.snapshotHash, NOW), {
    status: "complete",
    anonymousCleared: false,
  });
  assert.deepEqual(JSON.parse(storage.getItem(anonymousProgressKey)), legacy);
});

test("anonymous import cleanup preserves writes made after verifying a recovered snapshot", async () => {
  const { anonymousImportKey, anonymousProgressKey, claimAnonymousProgress, completeAnonymousImport } = loadTypeScriptModule("lib/progress-cache");
  const legacy = emptyProgress({ flashcards: { all: { known: ["fc-1-ftn"], unknown: [] } } });
  const updated = { ...legacy, modules: progressWithSlide("m1-1").modules };
  class ConcurrentStorage extends MemoryStorage {
    setItem(key, value) {
      super.setItem(key, value);
      if (key === anonymousImportKey && JSON.parse(value).state === "complete") {
        super.setItem(anonymousProgressKey, JSON.stringify(updated));
      }
    }
  }
  const storage = new ConcurrentStorage({ [anonymousProgressKey]: JSON.stringify(legacy) });
  const locks = new ImmediateLocks();
  const { claim } = await claimAnonymousProgress(storage, locks, USER_A, NOW);
  assert.deepEqual(await completeAnonymousImport(storage, locks, USER_A, claim.snapshotHash, NOW), {
    status: "complete",
    anonymousCleared: false,
  });
  assert.deepEqual(JSON.parse(storage.getItem(anonymousProgressKey)), updated);
});

test("local writers timestamp module visits and only flashcards whose rendered state changes", () => {
  const originalWindow = global.window;
  const storage = new MemoryStorage();
  global.window = { localStorage: storage, dispatchEvent: () => true };
  try {
    const progressStorage = loadTypeScriptModule("lib/progress-storage");
    progressStorage.setProgressOwner(null);
    progressStorage.saveProgress(emptyProgress({
      flashcards: {
        "1": {
          known: ["fc-1-ftn"],
          unknown: ["fc-1-uag"],
          reviewedAt: {
            "fc-1-ftn": "2026-07-12T10:00:00.000Z",
            "fc-1-uag": "2026-07-12T10:00:00.000Z",
          },
        },
        "2": { known: null, unknown: [] },
      },
    }));
    progressStorage.reviewFlashcard({ moduleId: "1", id: "fc-1-uag" }, true);
    progressStorage.reviewFlashcard({ moduleId: "3", id: "fc-3-classc" }, false);
    progressStorage.reviewFlashcard({ moduleId: "1", id: "fc-1-uag" }, true);
    const progress = progressStorage.getProgress();
    const flashcards = progress.flashcards["1"];
    assert.deepEqual(Object.keys(progress.flashcards), ["1", "3"]);
    assert.deepEqual(progress.flashcards["3"].unknown, ["fc-3-classc"]);
    assert.equal(loadTypeScriptModule("lib/progress-selectors").getFlashcardTotals(progress).reviewed, 3);
    assert.equal(flashcards.reviewedAt["fc-1-ftn"], "2026-07-12T10:00:00.000Z");
    assert.notEqual(flashcards.reviewedAt["fc-1-uag"], "2026-07-12T10:00:00.000Z");
    assert.match(flashcards.reviewedAt["fc-1-uag"], /^\d{4}-\d{2}-\d{2}T/);

    progressStorage.markSlideVisited("1", "m1-1", 8);
    assert.match(progressStorage.getProgress().modules["1"].updatedAt, /^\d{4}-\d{2}-\d{2}T/);
  } finally {
    const progressStorage = moduleCache.get(path.join(root, "lib/progress-storage.ts"))?.exports;
    progressStorage?.setProgressOwner(null);
    global.window = originalWindow;
  }
});

test("exam drafts are isolated by owner and resets clear only the current draft", () => {
  const originalWindow = global.window;
  const questions = [{
    id: "q1", prompt: "Question", choices: ["A", "B", "C", "D"], correctIndex: 0, explanation: "", topic: "Operations",
  }];
  const legacy = { version: 1, started: true, questionIds: ["q1"], answers: { q1: 3 }, flags: [], currentIndex: 0, deadlineAt: Date.now() + 60_000 };
  const storage = new MemoryStorage({ "faa107-active-exam-v1": JSON.stringify(legacy) });
  global.window = { localStorage: storage, dispatchEvent: () => true };
  const learner = loadTypeScriptModule("lib/progress-storage");
  try {
    function start(owner, answer) {
      learner.setProgressOwner(owner);
      assert.equal(learner.getActiveExamSession(questions), null);
      const draft = learner.createExamDraft(owner);
      assert.equal(learner.saveActiveExamSession({ ...legacy, answers: { q1: answer } }, draft, true), "saved");
      return draft;
    }
    const guest = start(null, 0);
    const a = start(USER_A, 1);
    const b = start(USER_B, 2);
    const attempt = { score: 1, total: 1, passed: true, topicScores: {}, flaggedCount: 0 };
    assert.equal(learner.getActiveExamSession(questions, USER_A), null);
    assert.equal(learner.saveActiveExamSession(legacy, a), "stale");
    assert.equal(learner.completeExamAttempt(attempt, a), null);
    assert.deepEqual(learner.getProgress().examAttempts, []);
    assert.equal(learner.getActiveExamSession(questions).draft.id, b.id);

    learner.setProgressOwner(USER_A);
    assert.equal(learner.getActiveExamSession(questions).answers.q1, 1);
    learner.clearActiveExamSession(USER_A);
    assert.equal(learner.getActiveExamSession(questions), null);
    assert.equal(learner.saveActiveExamSession(legacy, a), "stale");
    assert.equal(learner.completeExamAttempt(attempt, a), null);
    learner.setProgressOwner(USER_B);
    assert.equal(learner.getActiveExamSession(questions).answers.q1, 2);

    learner.setProgressOwner(null);
    assert.equal(learner.getActiveExamSession(questions).answers.q1, 0);
    learner.resetProgress();
    assert.equal(learner.getActiveExamSession(questions), null);
    assert.equal(learner.saveActiveExamSession(legacy, guest), "stale");
    assert.equal(storage.values.get("faa107-active-exam-v1"), JSON.stringify(legacy));
  } finally {
    learner.setProgressOwner(null);
    global.window = originalWindow;
  }
});

test("a newly observed account reset invalidates an older local draft before it can save or submit", () => {
  const originalWindow = global.window;
  const storage = new MemoryStorage();
  global.window = { localStorage: storage, dispatchEvent: () => true };
  const learner = loadTypeScriptModule("lib/progress-storage");
  const { writeAuthenticatedCache } = loadTypeScriptModule("lib/progress-cache");
  try {
    learner.setProgressOwner(USER_A);
    const draft = learner.createExamDraft(USER_A);
    const session = { version: 1, questionIds: ["q1"] };
    assert.equal(learner.saveActiveExamSession(session, draft, true), "saved");
    assert.equal(learner.getActiveExamDraftId(USER_A), draft.id);
    const progress = emptyProgress();
    writeAuthenticatedCache(storage, USER_A, {
      envelopeVersion: 1, progress, baseProgress: progress, resetGeneration: GENERATION, resetEpoch: "1", revision: "2",
    }, NOW);
    assert.equal(learner.getActiveExamDraftId(USER_A), null);
    assert.equal(learner.saveActiveExamSession(session, draft), "stale");
    assert.equal(learner.completeExamAttempt({ score: 0, total: 1, passed: false, topicScores: {}, flaggedCount: 0 }, draft), null);
    const afterReset = learner.createExamDraft(USER_A);
    assert.equal(learner.saveActiveExamSession(session, afterReset, true), "saved");
    assert.equal(learner.saveActiveExamSession(session, draft), "stale");
    learner.clearResetExamDraft(USER_A, "1");
    assert.equal(learner.getActiveExamDraftId(USER_A), afterReset.id);
    learner.clearResetExamDraft(USER_A, "2");
    assert.equal(learner.getActiveExamDraftId(USER_A), null);
  } finally {
    learner.setProgressOwner(null);
    global.window = originalWindow;
  }
});

test("a guest reset invalidates an unfinished exam even when the draft could not be saved", () => {
  const originalWindow = global.window;
  const storage = new MemoryStorage();
  const setItem = storage.setItem.bind(storage);
  storage.setItem = (key, value) => {
    if (key === "faa107-active-exam-v2:guest") throw new Error("QuotaExceededError");
    return setItem(key, value);
  };
  global.window = { localStorage: storage, dispatchEvent: () => true };
  const learner = loadTypeScriptModule("lib/progress-storage");
  try {
    const draft = learner.createExamDraft(null);
    assert.equal(learner.saveActiveExamSession({ version: 1 }, draft, true), "unavailable");
    learner.resetProgress();
    const guestProgress = JSON.parse(storage.getItem("faa107-progress-v1"));
    assert.notEqual(guestProgress.guestExamResetId, draft.resetEpoch);
    assert.equal(learner.isExamDraftScopeCurrent(draft), false);
    const attempt = { score: 0, total: 1, passed: false, topicScores: {}, flaggedCount: 0 };
    assert.equal(learner.completeExamAttempt(attempt, draft, true), null);
    assert.deepEqual(learner.getProgress().examAttempts, []);
  } finally {
    global.window = originalWindow;
  }
});

test("an exam submission cannot write through a reset that lands after the draft check", () => {
  const originalWindow = global.window;
  const learner = loadTypeScriptModule("lib/progress-storage");
  const accountKey = `faa107-progress-v1:${USER_A}`;
  const draftKey = `faa107-active-exam-v2:${USER_A}`;
  const base = emptyProgress();
  const envelope = { envelopeVersion: 1, progress: base, baseProgress: base, resetGeneration: GENERATION, resetEpoch: "0", revision: "0" };
  const storage = new MemoryStorage({ [accountKey]: JSON.stringify(envelope) });
  global.window = { localStorage: storage, dispatchEvent: () => true };
  try {
    learner.setProgressOwner(USER_A);
    const draft = learner.createExamDraft(USER_A);
    assert.equal(learner.saveActiveExamSession({ version: 1 }, draft, true), "saved");
    const getItem = storage.getItem.bind(storage);
    storage.getItem = (key) => {
      const raw = getItem(key);
      if (key === draftKey) {
        storage.setItem(accountKey, JSON.stringify({ ...envelope, resetEpoch: "1", revision: "1" }));
      }
      return raw;
    };
    const attempt = { score: 0, total: 1, passed: false, topicScores: {}, flaggedCount: 0 };
    assert.equal(learner.completeExamAttempt(attempt, draft), null);
    assert.deepEqual(learner.getProgress().examAttempts, []);
  } finally {
    learner.setProgressOwner(null);
    global.window = originalWindow;
  }
});
