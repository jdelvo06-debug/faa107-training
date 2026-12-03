const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const moduleCache = new Map();

function loadTypeScriptModule(relativePath) {
  const absolutePath = path.join(root, relativePath);
  if (moduleCache.has(absolutePath)) {
    return moduleCache.get(absolutePath).exports;
  }

  const source = fs.readFileSync(absolutePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: absolutePath,
  }).outputText;
  const loaded = { exports: {} };
  moduleCache.set(absolutePath, loaded);

  const localRequire = (specifier) => {
    if (specifier.startsWith("@/")) {
      return loadTypeScriptModule(`${specifier.slice(2)}.ts`);
    }
    return require(specifier);
  };
  const compile = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    output,
  );
  compile(
    loaded.exports,
    localRequire,
    loaded,
    absolutePath,
    path.dirname(absolutePath),
  );
  return loaded.exports;
}

function question(id, topic, correctIndex = 1) {
  return {
    id,
    topic,
    prompt: `Question ${id}`,
    choices: [`${id}-A`, `${id}-B`, `${id}-C`, `${id}-D`],
    correctIndex,
    explanation: `Explanation ${id}`,
  };
}

const targetCounts = {
  Regulations: 29,
  Airspace: 12,
  Weather: 3,
  "Loading & Performance": 1,
  Operations: 15,
};

function sufficientPool(extraPerTopic = 3) {
  return Object.entries(targetCounts).flatMap(([topic, count]) =>
    Array.from({ length: count + extraPerTopic }, (_, index) =>
      question(`${topic}-${index}`, topic, index % 4),
    ),
  );
}

test("both exam builders select a sectional-figure question when the bank has one", () => {
  const { buildFaaTimedExam, buildPracticeDrill } = loadTypeScriptModule("lib/assessment-engine.ts");
  const { getQuestionFigure } = loadTypeScriptModule("lib/question-figures.ts");
  const chart = question("m4-q6", "Airspace", 3);
  const pool = [...sufficientPool(), chart];
  assert.ok(getQuestionFigure(chart.id)?.src.startsWith("/images/charts/"));
  for (let seed = 1; seed <= 20; seed++) {
    const timed = buildFaaTimedExam(pool, { seed });
    const drill = buildPracticeDrill(pool, { seed });
    for (const exam of [timed, drill]) {
      assert.equal(exam.length, 60);
      assert.equal(new Set(exam.map((item) => item.sourceQuestionId)).size, 60);
      const presented = exam.find((item) => item.sourceQuestionId === chart.id);
      assert.ok(presented);
      assert.equal(presented.choices[presented.correctIndex], chart.choices[chart.correctIndex]);
    }
    assert.equal(timed.filter((item) => item.topic === "Airspace").length, 12);
  }
});

test("both exam modes restore a chart question with its chosen answer and grade that answer", () => {
  const { buildFaaTimedExam, buildPracticeDrill } = loadTypeScriptModule("lib/assessment-engine.ts");
  const { createActiveExamSession, restoreActiveExamSession, createExamSubmissionController } =
    loadTypeScriptModule("lib/exam-session.ts");
  const { getQuestionFigure } = loadTypeScriptModule("lib/question-figures.ts");
  const { examQuestions } = loadTypeScriptModule("lib/questions.ts");
  const now = 1_000_000;
  const seed = 107;

  for (const [variant, build] of [["faa_timed", buildFaaTimedExam], ["practice_drill", buildPracticeDrill]]) {
    const pool = build(examQuestions, { seed });
    const currentIndex = pool.findIndex(({ sourceQuestionId }) => getQuestionFigure(sourceQuestionId));
    const chart = pool[currentIndex];
    const id = chart.sourceQuestionId;
    const figure = getQuestionFigure(id);
    const draft = createActiveExamSession({
      variant,
      seed,
      questions: pool,
      answers: { [id]: chart.correctIndex },
      flags: [id],
      currentIndex,
      deadlineAt: variant === "faa_timed" ? now + 120_000 : null,
    }, now);
    const stored = JSON.stringify(draft);
    assert.ok(!stored.includes(figure.src));

    const restored = restoreActiveExamSession(JSON.parse(stored), examQuestions, now + 1000);
    assert.ok(restored);
    assert.equal(restored.currentIndex, currentIndex);
    assert.deepEqual(restored.pool[currentIndex], chart);
    assert.equal(getQuestionFigure(restored.pool[currentIndex].sourceQuestionId), figure);
    assert.deepEqual(restored.flags, [id]);
    assert.equal(restored.deadlineAt, draft.deadlineAt);

    const controller = createExamSubmissionController();
    controller.update(restored);
    const result = controller.submit();
    assert.equal(result.score, 1);
    assert.equal(result.review[currentIndex].sourceQuestionId, id);
    assert.equal(result.review[currentIndex].selectedAnswer, chart.choices[chart.correctIndex]);
    assert.equal(result.review[currentIndex].correct, true);
    assert.equal(getQuestionFigure(result.review[currentIndex].sourceQuestionId), figure);
  }
});

test("older timed exams and drills require the corrected propeller answer without losing other work", () => {
  const { buildFaaTimedExam, buildPracticeDrill } = loadTypeScriptModule("lib/assessment-engine.ts");
  const { createActiveExamSession, restoreActiveExamSession, createExamSubmissionController } =
    loadTypeScriptModule("lib/exam-session.ts");
  const { examQuestions } = loadTypeScriptModule("lib/questions.ts");
  const { PROPELLER_REPLACEMENT_ANSWER } = loadTypeScriptModule("lib/regulatory-sources.ts");
  const id = "exam-maint-1";
  const now = 1_000_000;

  for (const [variant, build] of [["faa_timed", buildFaaTimedExam], ["practice_drill", buildPracticeDrill]]) {
    let seed = 0;
    let pool = build(examQuestions, { seed });
    while (!pool.some(({ sourceQuestionId }) => sourceQuestionId === id) && seed < 100) {
      pool = build(examQuestions, { seed: ++seed });
    }
    const currentIndex = pool.findIndex(({ sourceQuestionId }) => sourceQuestionId === id);
    assert.notEqual(currentIndex, -1);
    const revised = pool[currentIndex];
    const other = pool.find(({ sourceQuestionId }) => sourceQuestionId !== id);
    const state = {
      variant, seed, questions: pool,
      answers: { [id]: revised.correctIndex, [other.sourceQuestionId]: other.correctIndex },
      flags: [id, other.sourceQuestionId],
      currentIndex,
      deadlineAt: variant === "faa_timed" ? now + 120_000 : null,
    };
    const older = createActiveExamSession(state, now);
    delete older.questionRevisions;
    const restored = restoreActiveExamSession(older, examQuestions, now + 1_000);
    assert.ok(restored);
    assert.deepEqual(restored.answers, { [other.sourceQuestionId]: other.correctIndex });
    assert.deepEqual(restored.revisedAnswerIds, [id]);
    assert.deepEqual(restored.flags, state.flags);
    assert.equal(restored.currentIndex, currentIndex);
    assert.equal(restored.deadlineAt, state.deadlineAt);
    assert.deepEqual(restored.pool, pool);

    const controller = createExamSubmissionController();
    controller.update(restored);
    const unchanged = controller.submit();
    assert.equal(unchanged.score, 1);
    assert.equal(unchanged.review[currentIndex].selectedAnswer, null);
    assert.equal(unchanged.review[currentIndex].correct, false);

    const pending = createActiveExamSession({ ...state, questions: restored.pool, answers: restored.answers, revisedAnswerIds: restored.revisedAnswerIds });
    const pendingReload = restoreActiveExamSession(JSON.parse(JSON.stringify(pending)), examQuestions, now + 1_001);
    assert.deepEqual(pendingReload.answers, restored.answers);
    assert.deepEqual(pendingReload.revisedAnswerIds, [id]);

    const newer = createActiveExamSession({ ...state, questions: restored.pool, revisedAnswerIds: restored.revisedAnswerIds }, now + 1_000);
    const reloaded = restoreActiveExamSession(JSON.parse(JSON.stringify(newer)), examQuestions, now + 2_000);
    assert.ok(reloaded);
    assert.deepEqual(reloaded.answers, state.answers);
    assert.equal(reloaded.revisedAnswerIds, undefined);
    const revisedController = createExamSubmissionController();
    revisedController.update(reloaded);
    const scored = revisedController.submit();
    assert.equal(scored.score, 2);
    assert.equal(scored.review[currentIndex].correct, true);
    assert.equal(scored.review[currentIndex].selectedAnswer, PROPELLER_REPLACEMENT_ANSWER);
  }
});

test("a re-answered legacy timed draft retains the corrected answer on its next restore", () => {
  const { examQuestions } = loadTypeScriptModule("lib/questions.ts");
  const { createActiveExamSession, getExamQuestionRevisions, restoreActiveExamSession } =
    loadTypeScriptModule("lib/exam-session.ts");
  const id = "exam-maint-1";
  const revised = examQuestions.find((question) => question.id === id);
  const pool = [revised, ...examQuestions.filter((question) => question.id !== id).slice(0, 59)];
  const other = pool[1];
  const state = {
    questionIds: pool.map((question) => question.id),
    answers: { [id]: revised.correctIndex, [other.id]: other.correctIndex },
    flags: [id],
    currentIndex: 1,
    deadlineAt: 2_000_000,
    remainingSeconds: 90,
  };
  const oldDraft = createActiveExamSession(state);
  const restored = restoreActiveExamSession(oldDraft, examQuestions, 1_000_000);
  assert.ok(restored);
  assert.deepEqual(restored.answers, { [other.id]: other.correctIndex });
  assert.deepEqual(restored.flags, state.flags);
  assert.equal(restored.currentIndex, state.currentIndex);
  assert.equal(restored.deadlineAt, state.deadlineAt);
  assert.equal(restored.variant, "legacy_timed");
  const questionRevisions = getExamQuestionRevisions(restored.pool);
  const pending = createActiveExamSession({ ...state, questionRevisions, answers: restored.answers, revisedAnswerIds: restored.revisedAnswerIds });
  assert.deepEqual(restoreActiveExamSession(pending, examQuestions, 1_000_001).revisedAnswerIds, [id]);
  const updated = createActiveExamSession({ ...state, questionRevisions, revisedAnswerIds: restored.revisedAnswerIds });
  const reloaded = restoreActiveExamSession(updated, examQuestions, 1_000_001);
  assert.ok(reloaded);
  assert.deepEqual(reloaded.answers, state.answers);
  assert.equal(reloaded.revisedAnswerIds, undefined);
});

test("FAA builder returns 60 unique questions at the exact target distribution", () => {
  const { buildFaaTimedExam } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );

  const exam = buildFaaTimedExam(sufficientPool(), { seed: 107 });
  const counts = Object.fromEntries(
    Object.keys(targetCounts).map((topic) => [
      topic,
      exam.filter((item) => item.topic === topic).length,
    ]),
  );

  assert.equal(exam.length, 60);
  assert.equal(new Set(exam.map((item) => item.sourceQuestionId)).size, 60);
  assert.deepEqual(counts, targetCounts);
});

test("timed selection excludes study tips without removing them from drills or saved presentations", () => {
  const { buildFaaTimedExam, buildPracticeDrill, restorePresentationQuestion } = loadTypeScriptModule("lib/assessment-engine.ts");
  const { examQuestions } = loadTypeScriptModule("lib/questions.ts");
  const studyTips = examQuestions.filter(({ faaTimedEligible }) => faaTimedEligible === false);
  assert.deepEqual(
    studyTips.map(({ id }) => id),
    ["m11-q1", "m11-q2", "m11-q3", "m11-q4", "exam-strat-1", "exam-strat-2"],
  );
  for (let seed = 1; seed <= 20; seed++) {
    const activeIds = new Set(buildFaaTimedExam(examQuestions, { seed }).map(({ sourceQuestionId }) => sourceQuestionId));
    assert.ok(studyTips.every(({ id }) => !activeIds.has(id)));
  }
  assert.equal(buildPracticeDrill(studyTips, { seed: 7 }).length, studyTips.length);
  const oldItem = studyTips.find(({ id }) => id === "exam-strat-2");
  assert.equal(restorePresentationQuestion(oldItem, {
    variant: "faa_timed",
    seed: 7,
    sourceChoiceIndexes: [0, 1, 2],
  }).sourceQuestionId, oldItem.id);
});

test("a historical timed draft retains the revised weighting item even if its old choices omitted Regulations", () => {
  const { buildFaaTimedExam } = loadTypeScriptModule("lib/assessment-engine.ts");
  const { createActiveExamSession, restoreActiveExamSession } = loadTypeScriptModule("lib/exam-session.ts");
  const { examQuestions } = loadTypeScriptModule("lib/questions.ts");
  const id = "m11-q2";
  const seed = 107;
  const now = 1_000_000;
  const questions = buildFaaTimedExam(examQuestions, { seed });
  const index = questions.findIndex(({ topic }) => topic === "Operations");
  questions[index] = {
    sourceQuestionId: id,
    topic: "Operations",
    correctIndex: 1,
    presentation: { variant: "faa_timed", seed, sourceChoiceIndexes: [0, 2, 3] },
  };
  const other = questions.find(({ sourceQuestionId }) => sourceQuestionId !== id);
  const draft = createActiveExamSession({
    variant: "faa_timed", seed, questions, flags: [id], currentIndex: index,
    answers: { [id]: 1, [other.sourceQuestionId]: other.correctIndex },
    deadlineAt: now + 60_000,
  }, now);
  const restored = restoreActiveExamSession(draft, examQuestions, now + 1_000);
  assert.ok(restored);
  assert.deepEqual(restored.answers, { [other.sourceQuestionId]: other.correctIndex });
  assert.deepEqual(restored.revisedAnswerIds, [id]);
  assert.deepEqual(restored.flags, [id]);
  assert.equal(restored.pool[index].choices[restored.pool[index].correctIndex], "Regulations");
});

test("FAA builder fails explicitly when one topic inventory is insufficient", () => {
  const { buildFaaTimedExam } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );
  const pool = sufficientPool().filter(
    (item) => item.topic !== "Weather" || Number(item.id.split("-").at(-1)) < 2,
  );

  assert.throws(
    () => buildFaaTimedExam(pool, { seed: 107 }),
    /Weather.*requires 3 unique questions.*received 2/i,
  );
});

test("FAA presentation keeps the canonical correct answer among exactly three choices", () => {
  const { presentQuestion } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );
  const canonical = question("q1", "Operations", 2);

  const presented = presentQuestion(canonical, "faa_timed", { seed: 11 });

  assert.equal(presented.choices.length, 3);
  assert.equal(
    presented.choices.includes(canonical.choices[canonical.correctIndex]),
    true,
  );
});

test("FAA presentation remaps correctIndex and records canonical choice indexes", () => {
  const { presentQuestion } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );
  const canonical = question("q2", "Airspace", 3);

  const presented = presentQuestion(canonical, "faa_timed", { seed: 22 });

  assert.equal(
    presented.choices[presented.correctIndex],
    canonical.choices[canonical.correctIndex],
  );
  assert.equal(
    presented.presentation.sourceChoiceIndexes[presented.correctIndex],
    canonical.correctIndex,
  );
  assert.equal(new Set(presented.presentation.sourceChoiceIndexes).size, 3);
});

test("same seed reproduces selected questions and presentation order", () => {
  const { buildFaaTimedExam } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );
  const pool = sufficientPool();

  const first = buildFaaTimedExam(pool, { seed: 2_026_07_11 });
  const second = buildFaaTimedExam(pool, { seed: 2_026_07_11 });

  assert.deepEqual(second, first);
});

test("stored presentation metadata reconstructs the same FAA question", () => {
  const { presentQuestion, restorePresentationQuestion } =
    loadTypeScriptModule("lib/assessment-engine.ts");
  const canonical = question("q3", "Weather", 0);
  const presented = presentQuestion(canonical, "faa_timed", { seed: 33 });

  const restored = restorePresentationQuestion(
    canonical,
    presented.presentation,
  );

  assert.deepEqual(restored, presented);
});

test("practice drill preserves all canonical choices and their correct index", () => {
  const { presentQuestion } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );
  const canonical = question("q4", "Regulations", 2);

  const presented = presentQuestion(canonical, "practice_drill", { seed: 44 });

  assert.deepEqual(presented.choices, canonical.choices);
  assert.notEqual(presented.choices, canonical.choices);
  assert.equal(presented.correctIndex, canonical.correctIndex);
  assert.deepEqual(presented.presentation.sourceChoiceIndexes, [0, 1, 2, 3]);
});

test("practice drill builder selects broad canonical four-choice presentations", () => {
  const { buildPracticeDrill } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );
  const pool = sufficientPool();

  const drill = buildPracticeDrill(pool, { seed: 107, count: 60 });

  assert.equal(drill.length, 60);
  assert.equal(new Set(drill.map((item) => item.sourceQuestionId)).size, 60);
  assert.equal(drill.every((item) => item.choices.length === 4), true);
  for (const item of drill) {
    const canonical = pool.find((question) => question.id === item.sourceQuestionId);
    assert.deepEqual(item.choices, canonical.choices);
    assert.equal(item.correctIndex, canonical.correctIndex);
  }
});

test("presentation leaves the canonical question object untouched", () => {
  const { presentQuestion } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );
  const canonical = question("q5", "Operations", 1);
  const before = structuredClone(canonical);

  presentQuestion(canonical, "faa_timed", { seed: 55 });

  assert.deepEqual(canonical, before);
});

test("study mode permits answer changes and exposes immediate feedback", () => {
  const { applyQuizAnswer, getQuizModePolicy } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );

  const first = applyQuizAnswer("study", undefined, 1);
  const changed = applyQuizAnswer("study", first, 3);

  assert.equal(changed, 3);
  assert.deepEqual(getQuizModePolicy("study"), {
    answersMayChange: true,
    feedback: "immediate",
  });
});

test("assessment mode locks the first answer and defers feedback", () => {
  const { applyQuizAnswer, getQuizModePolicy } = loadTypeScriptModule(
    "lib/assessment-engine.ts",
  );

  const first = applyQuizAnswer("assessment", undefined, 1);
  const attemptedChange = applyQuizAnswer("assessment", first, 3);

  assert.equal(attemptedChange, 1);
  assert.deepEqual(getQuizModePolicy("assessment"), {
    answersMayChange: false,
    feedback: "completion",
  });
});
