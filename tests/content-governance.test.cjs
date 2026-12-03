const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const moduleCache = new Map();
const registryPath = path.join(root, "lib/regulatory-sources.ts");
const cramDataPath = path.join(root, "lib/cram-sheet-data.ts");

function loadTypeScriptModule(relativePath) {
  const withExtension = relativePath.endsWith(".ts")
    ? relativePath
    : `${relativePath}.ts`;
  const absolutePath = path.join(root, withExtension);
  if (moduleCache.has(absolutePath)) {
    return moduleCache.get(absolutePath).exports;
  }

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
    if (specifier.startsWith("@/")) {
      return loadTypeScriptModule(specifier.slice(2));
    }
    if (specifier.startsWith("./")) {
      return loadTypeScriptModule(
        path.join(path.dirname(withExtension), specifier),
      );
    }
    return require(specifier);
  };

  new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    output,
  )(
    loaded.exports,
    localRequire,
    loaded,
    absolutePath,
    path.dirname(absolutePath),
  );
  return loaded.exports;
}

function questionById(id) {
  const { examQuestions, moduleQuestions } = loadTypeScriptModule(
    "lib/questions",
  );
  const question = [...moduleQuestions, ...examQuestions].find(
    (candidate) => candidate.id === id,
  );
  assert.ok(question, `Expected question ${id} to exist`);
  return question;
}

function slideById(id) {
  const { modules } = loadTypeScriptModule("lib/course-data");
  const slide = modules
    .flatMap((module) => module.slides)
    .find((candidate) => candidate.id === id);
  assert.ok(slide, `Expected slide ${id} to exist`);
  return slide;
}

function flashcardById(id) {
  const { flashcards } = loadTypeScriptModule("lib/flashcards");
  const card = flashcards.find((candidate) => candidate.id === id);
  assert.ok(card, `Expected flashcard ${id} to exist`);
  return card;
}

test("Module 1 distinguishes initial certification, knowledge recency, and retesting across study materials", () => {
  const { OFFICIAL_REGULATORY_SOURCES } = loadTypeScriptModule("lib/regulatory-sources");
  const { CRAM_TEST_FORMAT } = loadTypeScriptModule("lib/cram-sheet-data");
  const certification = slideById("m1-3");
  const recency = slideById("m1-2");
  const retest = slideById("m1-5");
  assert.match(JSON.stringify(certification.blocks), /14 for the UAG knowledge test and 16 for Remote Pilot Certificate eligibility/);
  assert.match(JSON.stringify(certification.blocks), /non-student Part 61.*current flight review.*ALC-451/);
  assert.match(JSON.stringify(recency.blocks), /does not expire.*previous 24 calendar months.*ALC-677.*ALC-515/);
  assert.match(JSON.stringify(recency.blocks), /June 30, 2028.*July 1, 2028/);
  assert.match(JSON.stringify(retest.blocks), /14 calendar days.*failed Airman Knowledge Test Report/);
  assert.match(JSON.stringify(retest.blocks), /passing UAG test report is valid for 24 calendar months/);
  assert.ok(certification.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.remotePilotIssuance.url));
  assert.ok(retest.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.knowledgeTestRetesting.url));
  assert.match(CRAM_TEST_FORMAT.find(({ id }) => id === "retest").value, /14 calendar days.*failed Airman Knowledge Test Report/);
  assert.match(flashcardById("fc-1-certificate-age").back, /14.*UAG.*16.*Remote Pilot Certificate/);
  assert.match(flashcardById("fc-1-recency").back, /24 calendar months.*ALC-677.*ALC-515/);
  assert.match(flashcardById("fc-1-retest").back, /14 calendar days/);

  for (const [id, correctAnswer] of [
    ["m1-q7", /can take the UAG test now.*at least 16/],
    ["m1-q8", /complete ALC-677 before acting as remote PIC/],
    ["m1-q9", /wait 14 calendar days.*failed Airman Knowledge Test Report/],
    ["m1-q10", /complete ALC-451 and apply for the Remote Pilot Certificate/],
    ["exam-reg-20", /through June 30, 2028/],
    ["exam-reg-21", /ALC-515, the Part 61 recurrent course/],
  ]) {
    const question = questionById(id);
    assert.match(question.choices[question.correctIndex], correctAnswer);
  }
});

test("Module 2 teaches and assesses Part 89 and moving-vehicle rules across study materials", () => {
  const { GOVERNED_FACTS, OFFICIAL_REGULATORY_SOURCES } = loadTypeScriptModule("lib/regulatory-sources");
  const { CRAM_OPERATING_LIMITS, CRAM_MOVING_VEHICLES, CRAM_OPERATIONS_OVER_PEOPLE } = loadTypeScriptModule("lib/cram-sheet-data");
  const remoteSlide = slideById("m2-10");
  const vehicleSlide = slideById("m2-8");
  const remoteText = JSON.stringify(remoteSlide.blocks);
  const vehicleText = JSON.stringify(vehicleSlide.blocks);
  const { remoteId, operationsOverPeople } = GOVERNED_FACTS;
  assert.match(remoteText, /249 g/);
  assert.match(remoteText, /drone and the person at the controls stay within the FRIA/i);
  assert.match(remoteText, /takeoff location/i);
  assert.match(vehicleText, /public road/i);
  assert.match(vehicleText, /stationary vehicle.*reasonable protection/i);
  assert.match(vehicleText, /§ 107\.25/);
  assert.match(vehicleText, /cannot waive § 107\.25 to authorize that paid carriage/);
  assert.match(vehicleText, /Standard Remote ID.*compliant broadcast module.*FRIA does not meet the broadcast requirement/);
  assert.ok(remoteText.includes(operationsOverPeople.assemblyFriaLimit));
  assert.ok(CRAM_OPERATING_LIMITS.find(({ id }) => id === "remote-id-visual-contact").value.includes(operationsOverPeople.assemblyFriaLimit));
  for (const number of [1, 2, 4]) {
    assert.ok(CRAM_OPERATIONS_OVER_PEOPLE.find(({ id }) => id === `category-${number}`).rule.includes(operationsOverPeople.assemblyRemoteId));
  }
  assert.ok(remoteSlide.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.remoteIdAlternatives.url));
  assert.ok(vehicleSlide.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.movingVehicleOperations.url));
  assert.ok(flashcardById("fc-2-remote-id").back.includes(remoteId.compliancePaths));
  assert.ok(CRAM_OPERATING_LIMITS.find(({ id }) => id === "remote-id").value.includes(remoteId.compliancePaths));
  assert.ok(flashcardById("fc-2-remote-id-vlos").back.includes(remoteId.fria));
  assert.ok(flashcardById("fc-2-moving-vehicles").back.includes(operationsOverPeople.movingVehicleCategories1To3));
  assert.ok(CRAM_MOVING_VEHICLES.some(({ value }) => value === operationsOverPeople.movingVehicleCategory4));

  for (const [id, correctAnswer] of [
    ["m2-q9", /register.*meet Remote ID/i],
    ["m2-q10", /both.*within.*see the drone/i],
    ["m2-q11", /person at the controls.*see the drone throughout/i],
    ["m2-q12", /no.*sustained flight/i],
    ["exam-reg-17", /within or over.*occupants are on notice/i],
    ["exam-reg-18", /complies with.*operating limitations.*must not prohibit/i],
    ["exam-reg-19", /land as soon as practicable/i],
  ]) {
    const question = questionById(id);
    assert.match(question.choices[question.correctIndex], correctAnswer);
  }
});

test("Module 7 teaches and assesses loading, performance data, and emergency deviations", () => {
  const { GOVERNED_FACTS, OFFICIAL_REGULATORY_SOURCES } = loadTypeScriptModule("lib/regulatory-sources");
  const { CRAM_OPERATING_LIMITS, CRAM_LOADING_PERFORMANCE } = loadTypeScriptModule("lib/cram-sheet-data");
  const performanceSlide = slideById("m7-3");
  const emergencySlide = slideById("m7-6");
  const performanceText = JSON.stringify(performanceSlide.blocks);
  const emergencyText = JSON.stringify(emergencySlide.blocks);

  assert.match(performanceText, /center of gravity/i);
  assert.match(performanceText, /manufacturer.s performance data/i);
  assert.match(performanceText, /ratio of lift to aircraft weight/i);
  assert.match(performanceText, /2 G.*41%/);
  assert.match(performanceText, /multirotor/i);
  assert.ok(performanceSlide.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.loadingStudyGuide.url));
  assert.ok(emergencySlide.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.inFlightEmergency.url));
  const emergency = GOVERNED_FACTS.inFlightEmergency;
  for (const summary of [emergency.deviation, emergency.report]) {
    assert.ok(emergencyText.includes(summary));
    assert.ok(flashcardById("fc-7-emergency-deviation").back.includes(summary));
    assert.ok(CRAM_OPERATING_LIMITS.find(({ id }) => id === "emergency-deviation").value.includes(summary));
  }
  assert.match(emergency.deviation, /in-flight emergency requiring immediate action.*only as far as needed/i);
  assert.match(emergency.report, /written report.*to the FAA Administrator upon request/i);
  assert.ok(CRAM_LOADING_PERFORMANCE.some(({ value }) => value.includes(GOVERNED_FACTS.loadingPerformance.fixedWingTurn)));
  assert.match(flashcardById("fc-7-weight-balance").back, /center of gravity/i);
  const cases = [
    ["m7-q6", /reduce payload or replan/i],
    ["m7-q7", /only as far as needed/i],
    ["exam-performance-16", /2 G.*about 41% higher/i],
    ["exam-reg-16", /if the FAA Administrator requests/i],
  ];
  for (const [id, answer] of cases) {
    const question = questionById(id);
    assert.match(question.choices[question.correctIndex], answer);
  }
});

test("Modules 7 and 13 teach and assess preflight and payload requirements", () => {
  const { GOVERNED_FACTS, OFFICIAL_REGULATORY_SOURCES } = loadTypeScriptModule("lib/regulatory-sources");
  const { CRAM_PREFLIGHT_AND_PAYLOAD } = loadTypeScriptModule("lib/cram-sheet-data");
  const preflight = slideById("m7-1");
  const checklist = JSON.stringify(slideById("m7-2").blocks);
  const industry = slideById("m13-1");
  const preflightText = JSON.stringify(preflight.blocks);
  const industryText = JSON.stringify(industry.blocks);
  const cram = CRAM_PREFLIGHT_AND_PAYLOAD.map(({ value }) => value);

  assert.match(preflightText, /107\.49 does not require a written log/i);
  assert.match(preflightText, /emergency and contingency procedures/);
  assert.match(preflightText, /Subpart D.*category/);
  for (const [id, key, answer] of [
    ["m7-q8", "controlLinks", /postpone.*every control link/i],
    ["m7-q9", "availablePower", /shorten or replan.*available power/i],
    ["m7-q10", "securePayload", /remove or reposition.*handling/i],
    ["exam-reg-22", "hazardousMaterial", /decline.*hazardous material/i],
    ["exam-reg-23", "agriculturalDispensing", /Part 137.*applicable FAA exemptions/i],
  ]) {
    const fact = GOVERNED_FACTS.preflightAndPayload[key];
    const question = questionById(id);
    assert.match(question.choices[question.correctIndex], answer);
    assert.ok(question.explanation.includes(fact));
    assert.ok(cram.includes(fact));
    if (id.startsWith("m7-")) {
      assert.ok(preflightText.includes(fact));
      assert.ok(checklist.includes(fact));
      assert.equal(question.moduleId, "7");
    } else {
      assert.ok(industryText.includes(fact));
    }
  }
  assert.match(industryText, /mapping.*without dispensing/i);
  assert.ok(preflight.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.preflightPayload.url));
  for (const key of ["hazardousMaterialCarriage", "hazardousMaterialDefinition", "agriculturalOperationsDefinition", "agriculturalOperatorCertificate", "faaAgriculturalDispensing"]) {
    assert.ok(industry.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES[key].url));
  }
});

test("Module 5 teaches that a quiet frequency does not establish separation or transmit authority", () => {
  const { GOVERNED_FACTS, OFFICIAL_REGULATORY_SOURCES } = loadTypeScriptModule("lib/regulatory-sources");
  const { CRAM_AIRPORT_RADIO_AND_TRAFFIC } = loadTypeScriptModule("lib/cram-sheet-data");
  const { examQuestions } = loadTypeScriptModule("lib/questions");
  const facts = GOVERNED_FACTS.airportRadioAndTraffic;
  const ctafSlide = slideById("m5-3");
  const checklist = JSON.stringify(slideById("m5-10").blocks);
  const slides = ["m5-1", "m5-2", "m5-3", "m5-7", "m5-9", "m5-10"]
    .map((id) => JSON.stringify(slideById(id).blocks)).join(" ");

  assert.match(facts.monitoring, /quiet.*does not mean.*clear.*scan visually/i);
  assert.match(facts.transmission, /ground transmissions.*FCC station authority/);
  assert.match(facts.trafficAvoidance, /yield.*well clear.*traffic patterns/i);
  for (const fact of Object.values(facts)) {
    assert.ok(slides.includes(fact));
    assert.ok(CRAM_AIRPORT_RADIO_AND_TRAFFIC.some(({ value }) => value === fact));
  }
  assert.doesNotMatch(slides, /remain below pattern altitude|you know who is in the pattern|descend immediately/i);
  assert.match(checklist, /Class E surface area designated for an airport/);
  assert.match(slides, /in blue, including part-time towers.*published hours and current airspace/);
  assert.ok(ctafSlide.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.aviationStationLicense.url));
  assert.ok(ctafSlide.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.airportAdvisoryPractices.url));
  assert.ok(flashcardById("fc-5-ctaf").back.includes(facts.monitoring));
  assert.ok(questionById("exam-ops-4").explanation.includes(facts.monitoring));
  assert.match(questionById("exam-ops-6").prompt, /no control tower, flight service station, or UNICOM station on the field/);
  const unicom = questionById("m5-q5");
  assert.match(unicom.choices[unicom.correctIndex], /a UNICOM station's frequency can also be the CTAF/);

  const scenario = questionById("m5-q6");
  assert.match(scenario.prompt, /CTAF is quiet.*airplane on final approach/);
  assert.equal(scenario.choices[scenario.correctIndex], "Give way immediately, stay well clear of the airplane, and land safely if needed");
  assert.ok(scenario.explanation.includes(facts.trafficAvoidance));
  assert.ok(examQuestions.some(({ id }) => id === scenario.id));
});

test("Module 10 teaches keeping the aircraft grounded until a compatible propeller is verified", () => {
  const { GOVERNED_FACTS, OFFICIAL_REGULATORY_SOURCES, PROPELLER_REPLACEMENT_ANSWER } =
    loadTypeScriptModule("lib/regulatory-sources");
  const { CRAM_PREFLIGHT_AND_PAYLOAD } = loadTypeScriptModule("lib/cram-sheet-data");
  const inspection = slideById("m10-2");
  const lesson = JSON.stringify(inspection.blocks);
  const fact = GOVERNED_FACTS.safeOperation.damagedPropeller;
  assert.match(fact, /ground.*compatible replacement.*preflight/i);
  assert.ok(lesson.includes(fact));
  assert.ok(inspection.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.conditionForSafeOperation.url));
  assert.ok(inspection.sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.faaMaintenanceGuidance.url));
  assert.ok(flashcardById("fc-10-prop-replace").back.includes(fact));
  assert.ok(CRAM_PREFLIGHT_AND_PAYLOAD.some(({ value }) => value === fact));
  const quiz = questionById("m10-q2");
  const exam = questionById("exam-maint-1");
  assert.match(quiz.choices[quiz.correctIndex], /compatible propeller/i);
  assert.match(exam.prompt, /compatibility.*has not been verified/i);
  assert.equal(exam.choices[exam.correctIndex], PROPELLER_REPLACEMENT_ANSWER);
  assert.match(exam.choices[exam.correctIndex], /^Keep the drone grounded/);
  assert.ok(exam.contentRevision > 0);
  for (const question of [quiz, exam]) assert.ok(question.explanation.includes(fact));
});

test("current database validators match Module 1, 2, 4, 5, 7, and 9 review and assessment IDs", () => {
  const { moduleQuestions, examQuestions } = loadTypeScriptModule("lib/questions");
  const { flashcards } = loadTypeScriptModule("lib/flashcards");
  const directory = path.join(root, "supabase/migrations");
  const filename = fs.readdirSync(directory).find((name) => name.endsWith("_module_7_preflight_module_13_payload.sql"));
  assert.ok(filename, "Missing preflight and payload progress migration");
  const preflightSql = fs.readFileSync(path.join(directory, filename), "utf8");
  const closeoutMigration = fs.readdirSync(directory).find((name) => name.endsWith("_curriculum_certificate_waiver_night_vision.sql"));
  assert.ok(closeoutMigration, "Missing curriculum audit progress migration");
  const sql = fs.readFileSync(path.join(directory, closeoutMigration), "utf8");
  const flashcardMigration = path.join(directory, "20261203192241_module_4_sectional_chart_questions.sql");
  const flashcardSql = fs.readFileSync(flashcardMigration, "utf8");

  for (const module of ["1", "2", "4", "5", "7", "9"]) {
    const quizCount = Number(sql.match(new RegExp(`when '${module}' then (\\d+)`))[1]);
    assert.equal(quizCount, moduleQuestions.filter(({ moduleId }) => moduleId === module).length);
    const cardIds = flashcardSql.match(new RegExp(`when '${module}' then array\\[(.+)\\]`))[1].match(/fc-[\w-]+/g);
    assert.deepEqual(cardIds, flashcards.filter(({ moduleId }) => moduleId === module).map(({ id }) => id));
  }
  for (const topic of ["performance", "reg"]) {
    const max = Number(preflightSql.match(new RegExp(`when '${topic}' then (\\d+)`))[1]);
    const bank = examQuestions.filter(({ id }) => id.startsWith(`exam-${topic}-`));
    assert.deepEqual(new Set(bank.map(({ id }) => id)), new Set(Array.from({ length: max }, (_, i) => `exam-${topic}-${i + 1}`)));
  }
  assert.equal(Number(sql.match(/total_value > (\d+)/)[1]), examQuestions.length);
});

test("Module 2 teaches certificate duties, external marking, and both waiver carriage limits", () => {
  const { GOVERNED_FACTS, OFFICIAL_REGULATORY_SOURCES } = loadTypeScriptModule("lib/regulatory-sources");
  const { CRAM_CERTIFICATE_AND_WAIVER_DUTIES } = loadTypeScriptModule("lib/cram-sheet-data");
  const certificate = JSON.stringify(slideById("m2-1").blocks);
  const waiver = JSON.stringify(slideById("m2-12").blocks);
  assert.match(certificate, /NTSB or TSA representative.*federal, state, or local law enforcement/);
  assert.match(certificate, /30 days.*until you notify the FAA/);
  assert.match(waiver, /cannot waive § 107.25 or § 107.31.*compensation or hire/);
  assert.match(waiver, /hazardous-material prohibition.*outside the waiver list/);
  assert.ok(slideById("m2-12").sources.some(({ href }) => href === OFFICIAL_REGULATORY_SOURCES.waiverPolicy.url));
  assert.ok(CRAM_CERTIFICATE_AND_WAIVER_DUTIES.some(({ value }) => value === GOVERNED_FACTS.registration.marking));
  for (const [id, expected] of [
    ["m2-q13", /Present the certificate and identification/],
    ["m2-q14", /Notify the FAA before exercising certificate privileges again/],
    ["m2-q15", /external surface of the aircraft/],
    ["m2-q16", /bars that waiver for paid carriage/],
  ]) {
    const question = questionById(id);
    assert.match(question.choices[question.correctIndex], expected);
  }
});

test("Module 9 teaches dark adaptation and off-center viewing for ground observers", () => {
  const vision = JSON.stringify(slideById("m9-3").blocks);
  assert.match(vision, /Rods.*30 minutes/);
  for (const content of [JSON.stringify(slideById("m2-7").blocks), flashcardById("fc-2-night").back]) {
    assert.match(content, /30 minutes before official sunrise.*30 minutes after official sunset.*Air Almanac/);
  }
  assert.match(vision, /night blind spot.*slightly off-center/);
  assert.doesNotMatch(JSON.stringify(slideById("m9-6").blocks), /Coriolis illusion|The leans/);
  assert.match(JSON.stringify(slideById("m9-5").blocks), /Hypoxia can cause some of the same symptoms/);
  const question = questionById("m9-q6");
  assert.match(question.choices[question.correctIndex], /slightly to one side/);
});

test("Module 4 figure questions use the dated FAA sectional and verified chart readings", () => {
  const { getQuestionFigure, DENVER_SECTIONAL_SOURCE } = loadTypeScriptModule("lib/question-figures");
  const { examQuestions } = loadTypeScriptModule("lib/questions");
  assert.ok(slideById("m4-5").sources.some(({ href }) => href === DENVER_SECTIONAL_SOURCE.href));

  for (const [id, answer] of [
    ["m4-q6", "It is north of 38° N"],
    ["m4-q7", "7,500 ft MSL floor and 12,000 ft MSL ceiling"],
    ["m4-q8", "500 ft"],
    ["m4-q9", "Class D"],
    ["m4-q10", "14,500 ft MSL"],
  ]) {
    const question = questionById(id);
    const figure = getQuestionFigure(id);
    assert.equal(question.choices[question.correctIndex], answer);
    assert.ok(examQuestions.some((item) => item.id === id));
    assert.equal(figure.source, DENVER_SECTIONAL_SOURCE);
    assert.ok(figure.alt.length > 0);
    assert.ok(fs.statSync(path.join(root, "public", figure.src)).size > 0);
  }
  assert.equal(getQuestionFigure("exam-chart-1"), undefined);
});

test("route numbering and Class C answer keys match the FAA AIM across lessons and cards", () => {
  const mtrAnswer = questionById("m3-q5");
  assert.match(mtrAnswer.choices[mtrAnswer.correctIndex], /at least one segment above 1,500 ft AGL/i);
  for (const content of [JSON.stringify(slideById("m3-8")), mtrAnswer.explanation, flashcardById("fc-3-mtr").back]) {
    assert.match(content, /four digits[^.]*no segment above 1,500 ft AGL/i);
    assert.match(content, /three digits[^.]*at least one segment above 1,500 ft AGL/i);
    assert.doesNotMatch(content, /4 NM|route.*width.*tell/i);
  }

  const classCAnswer = questionById("exam-airspace-3");
  for (const content of [JSON.stringify(slideById("m3-3")), classCAnswer.choices[classCAnswer.correctIndex], flashcardById("fc-3-classc").back]) {
    assert.match(content, /5 NM radius, surface to 4,000 ft above airport elevation/i);
  }
  assert.match(JSON.stringify(slideById("m5-5")), /approaches from the east/i);
  assert.match(JSON.stringify(slideById("m4-7")), /soft-surfaced runway or a hard-surfaced runway shorter than 1,500 ft/i);
});

test("safety reporting distinguishes a repair from a total loss and uses calendar days", () => {
  const { SAFETY_EVENT_REPORTING_SUMMARY } = loadTypeScriptModule("lib/regulatory-sources");
  assert.match(SAFETY_EVENT_REPORTING_SUMMARY, /10 calendar days/i);
  assert.match(SAFETY_EVENT_REPORTING_SUMMARY, /repair costs \(materials and labor\) are \$500 or less/i);
  assert.match(SAFETY_EVENT_REPORTING_SUMMARY, /fair market value is \$500 or less in the event of total loss/i);
  assert.doesNotMatch(JSON.stringify(slideById("m2-9")), /repair cost or fair.market value exceeds/i);
  const deadline = questionById("m2-q6");
  assert.equal(deadline.choices[deadline.correctIndex], "10 calendar days");
  assert.equal(deadline.explanation, SAFETY_EVENT_REPORTING_SUMMARY);
});

test("return planning and other corrected safety questions retain a supported best answer", () => {
  const windExam = questionById("exam-ops-8");
  assert.match(windExam.choices[windExam.correctIndex], /headwind return.*landing reserve/i);
  for (const content of [JSON.stringify(slideById("m7-3")), questionById("m7-q2").explanation, windExam.explanation, flashcardById("fc-7-tailwind-risk").back]) {
    assert.match(content, /reserve/i);
    assert.doesNotMatch(content, /30[-–]40%/);
  }
  assert.doesNotMatch(JSON.stringify(slideById("m9-5")), /breathe into a paper bag/i);
  const vlos = questionById("exam-reg-13");
  assert.match(vlos.choices[vlos.correctIndex], /remote PIC, person at the controls, and any visual observer/i);
  const maintenance = questionById("exam-maint-4");
  assert.match(maintenance.choices[maintenance.correctIndex], /show what work was done/i);
  assert.match(maintenance.explanation, /Category 4.*§ 107\.140/i);
});

function valueAtPath(value, dottedPath) {
  return dottedPath
    .split(".")
    .reduce((current, segment) => current?.[segment], value);
}

function markdownBullet(markdown, label) {
  const prefix = `- **${label}:** `;
  const line = markdown.split("\n").find((candidate) =>
    candidate.startsWith(prefix),
  );
  assert.ok(line, `Expected governed research bullet ${label}`);
  return line.slice(prefix.length);
}

test("the canonical regulatory registry exists", () => {
  assert.equal(
    fs.existsSync(registryPath),
    true,
    "Create lib/regulatory-sources.ts before governing learner-facing facts",
  );
});

test(
  "the registry covers every required high-risk topic exactly once",
  { skip: !fs.existsSync(registryPath) },
  () => {
    const {
      REGULATORY_SOURCE_REGISTRY,
      REQUIRED_REGULATORY_TOPICS,
    } = loadTypeScriptModule("lib/regulatory-sources");
    const expectedTopics = [
      "part-107-operating-limitations",
      "in-flight-emergency",
      "loading-performance",
      "preflight-and-payload",
      "airport-radio-and-traffic",
      "condition-for-safe-operation",
      "registration",
      "certificate-and-waiver-duties",
      "alcohol-drug-restrictions",
      "recurrent-training-certificate-terminology",
      "operations-over-people",
      "remote-id",
      "airspace-weather-minimums",
      "night-operations-and-vision",
      "faa-acs-weighting",
    ];

    assert.deepEqual([...REQUIRED_REGULATORY_TOPICS], expectedTopics);
    assert.deepEqual(
      REGULATORY_SOURCE_REGISTRY.map((record) => record.topic).sort(),
      [...expectedTopics].sort(),
    );
    assert.equal(
      new Set(REGULATORY_SOURCE_REGISTRY.map((record) => record.id)).size,
      REGULATORY_SOURCE_REGISTRY.length,
      "Registry IDs must be stable and unique",
    );
  },
);

test(
  "every governed record has review ownership, triggers, consumers, and official sources",
  { skip: !fs.existsSync(registryPath) },
  () => {
    const {
      APPROVED_REGULATORY_SOURCE_HOSTS,
      GOVERNED_FACTS,
      OFFICIAL_REGULATORY_SOURCES,
      REGULATORY_SOURCE_REGISTRY,
    } = loadTypeScriptModule("lib/regulatory-sources");

    assert.deepEqual(
      [...APPROVED_REGULATORY_SOURCE_HOSTS],
      ["faa.gov", "ecfr.gov", "media.psiexams.com"],
    );
    const officialSources = Object.values(OFFICIAL_REGULATORY_SOURCES);
    assert.equal(
      new Set(officialSources.map((source) => source.id)).size,
      officialSources.length,
      "Official source IDs must be unique",
    );

    for (const record of REGULATORY_SOURCE_REGISTRY) {
      assert.match(record.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.ok(record.ownerRole.trim(), `${record.id}: ownerRole`);
      assert.ok(record.reviewerRole.trim(), `${record.id}: reviewerRole`);
      assert.match(record.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(record.reviewTrigger.cadence.trim(), `${record.id}: cadence`);
      assert.ok(record.reviewTrigger.events.length, `${record.id}: events`);
      assert.ok(record.factKeys.length, `${record.id}: factKeys`);
      assert.ok(record.consumerSurfaces.length, `${record.id}: consumers`);

      for (const factKey of record.factKeys) {
        assert.notEqual(
          valueAtPath(GOVERNED_FACTS, factKey),
          undefined,
          `${record.id}: unresolved fact key ${factKey}`,
        );
      }

      for (const consumer of record.consumerSurfaces) {
        assert.ok(consumer.notes.trim(), `${record.id}: consumer notes`);
        assert.equal(
          fs.existsSync(path.join(root, consumer.path)),
          true,
          `${record.id}: missing consumer ${consumer.path}`,
        );
      }

      assert.ok(record.sources.length, `${record.id}: sources`);
      for (const source of record.sources) {
        assert.match(source.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        const url = new URL(source.url);
        assert.equal(url.protocol, "https:", `${source.id}: HTTPS required`);
        assert.equal(
          APPROVED_REGULATORY_SOURCE_HOSTS.some(
            (host) =>
              url.hostname === host || url.hostname.endsWith(`.${host}`),
          ),
          true,
          `${source.id}: unapproved host ${url.hostname}`,
        );
        assert.ok(source.title.trim(), `${source.id}: title`);
        assert.ok(source.authority.trim(), `${source.id}: authority`);
        assert.ok(
          source.sourceEditionOrEffectiveDate.trim(),
          `${source.id}: source edition/effective date`,
        );
      }
    }
  },
);

test(
  "canonical high-risk numeric and terminology facts match the reviewed rules",
  { skip: !fs.existsSync(registryPath) },
  () => {
    const { GOVERNED_FACTS, maximumStandardAglBelowCloudBase } =
      loadTypeScriptModule("lib/regulatory-sources");

    assert.deepEqual(GOVERNED_FACTS.operatingLimitations, {
      standardMaxAltitudeAglFeet: 400,
      structureRadiusFeet: 400,
      maxHeightAboveStructureFeet: 400,
      maxGroundspeedMph: 100,
      maxGroundspeedKnots: 87,
      smallUasWeightLimitPoundsExclusive: 55,
      rightOfWaySummary:
        "Yield to all aircraft, airborne vehicles, and launch and reentry vehicles",
      safetyEventReportDays: 10,
      propertyDamageThresholdExclusiveDollars: 500,
    });
    const { marking, ...registration } = GOVERNED_FACTS.registration;
    assert.match(marking, /legibly on an external surface/);
    assert.deepEqual(registration, {
      requiredForPart107: true,
      validityYears: 3,
      registrationIsPerAircraft: true,
      recreationalWeightExceptionAppliesToPart107: false,
    });
    assert.equal(GOVERNED_FACTS.alcoholDrugRestrictions.lookbackHours, 8);
    assert.equal(
      GOVERNED_FACTS.alcoholDrugRestrictions.prohibitedConcentrationAtOrAbove,
      0.04,
    );
    assert.equal(GOVERNED_FACTS.recency.certificateExpires, false);
    assert.equal(GOVERNED_FACTS.recency.periodCalendarMonths, 24);
    assert.equal(GOVERNED_FACTS.recency.initialKnowledgeTestQualifies, true);
    assert.equal(GOVERNED_FACTS.recency.allPart107CourseCode, "ALC-677");
    assert.equal(GOVERNED_FACTS.recency.currentPart61CourseCode, "ALC-515");
    assert.equal(GOVERNED_FACTS.recency.minimumCertificateAge, 16);
    assert.equal(
      GOVERNED_FACTS.recency.currentPart61Eligibility,
      "Part 107 pilots who hold a Part 61 pilot certificate other than a student pilot certificate and have a current flight review",
    );
    assert.equal(
      GOVERNED_FACTS.operationsOverPeople.category1MaxWeightPoundsInclusive,
      0.55,
    );
    assert.equal(
      GOVERNED_FACTS.operationsOverPeople.category2InjuryThresholdFootPounds,
      11,
    );
    assert.equal(
      GOVERNED_FACTS.operationsOverPeople.category3InjuryThresholdFootPounds,
      25,
    );
    assert.equal(GOVERNED_FACTS.airspaceWeather.minimumVisibilitySm, 3);
    assert.equal(GOVERNED_FACTS.airspaceWeather.cloudClearanceBelowFeet, 500);
    assert.equal(
      GOVERNED_FACTS.airspaceWeather.cloudClearanceHorizontalFeet,
      2_000,
    );
    assert.equal(
      GOVERNED_FACTS.airspaceWeather.authorizationSummary,
      "FAA authorization is required before Part 107 operations in Class B, C, or D airspace, or within the lateral boundaries of the Class E surface area designated for an airport (Class E2).",
    );
    assert.match(
      GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance,
      /symbol alone does not establish an authorization requirement/,
    );
    assert.equal(GOVERNED_FACTS.acsWeighting.minimumKnowledgeTestAge, 14);
    assert.equal(maximumStandardAglBelowCloudBase(800), 300);
    assert.equal(maximumStandardAglBelowCloudBase(3_000), 400);
  },
);

test(
  "the structured cram sheet consumes governed facts instead of duplicating them",
  {
    skip:
      !fs.existsSync(registryPath) ||
      !fs.existsSync(cramDataPath),
  },
  () => {
    const {
      GOVERNED_FACTS,
      OPERATIONS_OVER_PEOPLE_SUMMARIES,
      SAFETY_EVENT_REPORTING_SUMMARY,
    } = loadTypeScriptModule("lib/regulatory-sources");
    const {
      CRAM_UAG_TOPIC_ROWS,
      CRAM_AIRPORT_SYMBOL_COLORS,
      CRAM_AIRSPACE_ROWS,
      CRAM_OPERATING_LIMITS,
      CRAM_OPERATIONS_OVER_PEOPLE,
      CRAM_TEST_FORMAT,
      CRAM_WEATHER_MINIMUMS,
    } = loadTypeScriptModule("lib/cram-sheet-data");

    const limits = Object.fromEntries(
      CRAM_OPERATING_LIMITS.map((item) => [item.id, item.value]),
    );
    assert.equal(
      limits["max-speed"],
      `${GOVERNED_FACTS.operatingLimitations.maxGroundspeedMph} mph (${GOVERNED_FACTS.operatingLimitations.maxGroundspeedKnots} knots)`,
    );
    assert.match(limits["max-weight"], /^Less than 55 lb on takeoff/);
    assert.equal(
      limits["right-of-way"],
      GOVERNED_FACTS.operatingLimitations.rightOfWaySummary,
    );
    assert.equal(
      limits.registration,
      "All drones operated under Part 107 must be registered",
    );
    assert.equal(
      limits["safety-event-report"],
      SAFETY_EVENT_REPORTING_SUMMARY,
    );
    assert.deepEqual(CRAM_OPERATIONS_OVER_PEOPLE, OPERATIONS_OVER_PEOPLE_SUMMARIES);
    assert.match(
      CRAM_OPERATIONS_OVER_PEOPLE.find((item) => item.id === "category-1").rule,
      new RegExp(
        `${GOVERNED_FACTS.operationsOverPeople.category1MaxWeightPoundsInclusive}`,
      ),
    );
    assert.match(
      CRAM_OPERATIONS_OVER_PEOPLE.find((item) => item.id === "category-2").rule,
      new RegExp(
        `${GOVERNED_FACTS.operationsOverPeople.category2InjuryThresholdFootPounds} foot-pounds`,
      ),
    );
    assert.match(
      CRAM_OPERATIONS_OVER_PEOPLE.find((item) => item.id === "category-3").rule,
      new RegExp(
        `${GOVERNED_FACTS.operationsOverPeople.category3InjuryThresholdFootPounds} foot-pounds`,
      ),
    );
    assert.match(
      CRAM_OPERATIONS_OVER_PEOPLE.find((item) => item.id === "category-3").rule,
      /closed\/restricted-access site where everyone is on notice, or no sustained flight over unprotected nonparticipants/,
    );
    assert.match(
      CRAM_OPERATIONS_OVER_PEOPLE.find((item) => item.id === "category-4").rule,
      /Part 21 airworthiness certificate/,
    );

    const classRows = Object.fromEntries(
      CRAM_AIRSPACE_ROWS.map((row) => [row.className, row]),
    );
    assert.equal(classRows["Class C"].chart, "Solid magenta");
    assert.equal(classRows["Class B"].rule, "FAA authorization required");
    assert.equal(classRows["Class G"].rule, "No ATC authorization");
    assert.equal(
      classRows["Class E"].rule,
      `${GOVERNED_FACTS.airspaceWeather.authorizationSummary} ${GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance}`,
    );
    assert.deepEqual(CRAM_AIRPORT_SYMBOL_COLORS, {
      id: "airport-symbol-colors",
      label: "Airport symbol colors",
      value:
        "Blue indicates a towered airport; magenta indicates a non-towered airport. Color does not state whether IFR procedures exist.",
    });

    assert.deepEqual(CRAM_WEATHER_MINIMUMS, [
      {
        id: "visibility",
        label: "Part 107 minimum visibility",
        value: "3 SM from the control station",
      },
      {
        id: "cloud-clearance",
        label: "Part 107 cloud distance",
        value: "At least 500 ft below and 2,000 ft horizontally",
      },
    ]);
    assert.equal(
      CRAM_TEST_FORMAT.find((row) => row.id === "recency").label,
      "Aeronautical knowledge recency",
    );
    assert.match(
      CRAM_TEST_FORMAT.find((row) => row.id === "recency").value,
      /initial knowledge test.*other than a student pilot certificate/,
    );
    assert.equal(
      CRAM_TEST_FORMAT.find((row) => row.id === "minimum-age").value,
      "The minimum age is 14 for the UAG knowledge test and 16 for Remote Pilot Certificate eligibility.",
    );
    assert.equal(CRAM_TEST_FORMAT.find(({ id }) => id === "questions").value,
      "60 scored multiple-choice questions plus 5 unscored validation questions");
    assert.deepEqual(CRAM_UAG_TOPIC_ROWS, [
      {
        area: "I",
        topic: "Regulations",
        weight: "48%",
        estimatedQuestions: 29,
      },
      {
        area: "II",
        topic: "Airspace & Operating Requirements",
        weight: "20%",
        estimatedQuestions: 12,
      },
      {
        area: "III",
        topic: "Weather",
        weight: "5%",
        estimatedQuestions: 3,
      },
      {
        area: "IV",
        topic: "Loading & Performance",
        weight: "2%",
        estimatedQuestions: 1,
      },
      {
        area: "V",
        topic: "Operations",
        weight: "25%",
        estimatedQuestions: 15,
      },
    ]);
  },
);

test(
  "question and course structures preserve corrected operating, airspace, weather, and drug facts",
  { skip: !fs.existsSync(registryPath) },
  () => {
    const {
      GOVERNED_FACTS,
      NON_CEILING_CLOUD_CLEARANCE_REMINDER,
      SAFETY_EVENT_REPORTING_SUMMARY,
      SMALL_UAS_WEIGHT_SUMMARY,
      STANDARD_ALTITUDE_LIMIT_SUMMARY,
      STANDARD_SPEED_LIMIT_SUMMARY,
      describeCloudCeilingLimit,
    } = loadTypeScriptModule("lib/regulatory-sources");

    const weight = questionById("m2-q1");
    assert.equal(weight.choices[weight.correctIndex], SMALL_UAS_WEIGHT_SUMMARY);

    const rightOfWay = questionById("m2-q4");
    assert.equal(
      rightOfWay.choices[rightOfWay.correctIndex],
      GOVERNED_FACTS.operatingLimitations.rightOfWaySummary,
    );
    assert.equal(
      rightOfWay.explanation,
      GOVERNED_FACTS.operatingLimitations.rightOfWaySummary,
    );

    const speed = questionById("exam-reg-3");
    const equivalentMaximumChoices = speed.choices.filter(
      (choice) => choice.includes("100 mph") || choice.includes("87 knots"),
    );
    assert.equal(equivalentMaximumChoices.length, 1);
    assert.equal(speed.choices[speed.correctIndex], "100 mph (87 knots)");

    const chart = questionById("exam-airspace-9");
    assert.equal(
      chart.choices[chart.correctIndex],
      GOVERNED_FACTS.airspaceWeather.chartSymbols.solidMagenta,
    );

    const authorization = questionById("m2-q8");
    assert.equal(
      authorization.choices[authorization.correctIndex],
      GOVERNED_FACTS.airspaceWeather.authorizationSummary,
    );
    assert.equal(
      authorization.explanation,
      GOVERNED_FACTS.airspaceWeather.authorizationSummary,
    );

    const dashedMagenta = questionById("m4-q1");
    assert.equal(
      dashedMagenta.explanation,
      GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance,
    );

    const safetyEvent = questionById("exam-reg-8");
    assert.equal(
      safetyEvent.choices[safetyEvent.correctIndex],
      SAFETY_EVENT_REPORTING_SUMMARY,
    );
    assert.equal(safetyEvent.explanation, SAFETY_EVENT_REPORTING_SUMMARY);

    const safetyEventSlide = slideById("m2-9");
    assert.equal(
      safetyEventSlide.blocks.find((block) => block.type === "callout").text,
      SAFETY_EVENT_REPORTING_SUMMARY,
    );

    const medication = questionById("exam-phys-1");
    assert.match(medication.prompt, /now feels drowsy/i);
    assert.equal(
      medication.choices[medication.correctIndex],
      GOVERNED_FACTS.alcoholDrugRestrictions.drugScenarioAnswer,
    );

    const weather = questionById("exam-weather-4");
    assert.match(weather.explanation, /400 ft AGL remains more restrictive/);

    const classB = slideById("m3-2");
    const classBTable = classB.blocks.find((block) => block.type === "table");
    const classBRows = Object.fromEntries(classBTable.rows);
    assert.equal(classBRows["Manned-aircraft entry"], "ATC clearance required");
    assert.equal(
      classBRows["Part 107 authorization"],
      "Required — LAANC or manual FAA authorization",
    );

    const classE = slideById("m3-5");
    const classEBullets = classE.blocks.find((block) => block.type === "bullets");
    const classECallout = classE.blocks.find((block) => block.type === "callout");
    assert.equal(
      classEBullets.items.includes(
        GOVERNED_FACTS.airspaceWeather.authorizationSummary,
      ),
      true,
    );
    assert.equal(
      classECallout.text,
      GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance,
    );

    const clouds = slideById("m6-5");
    const cloudTable = clouds.blocks.find((block) => block.type === "table");
    const cloudRows = Object.fromEntries(
      cloudTable.rows.map(([code, , meaning]) => [code, meaning]),
    );
    assert.equal(cloudRows.FEW, NON_CEILING_CLOUD_CLEARANCE_REMINDER);
    const cloudBullets = clouds.blocks.find((block) => block.type === "bullets");
    assert.equal(cloudBullets.items.includes(describeCloudCeilingLimit(800)), true);

    const { flashcards } = loadTypeScriptModule("lib/flashcards");
    assert.equal(
      flashcards.find((card) => card.id === "fc-2-400").back,
      STANDARD_ALTITUDE_LIMIT_SUMMARY,
    );
    assert.equal(
      flashcards.find((card) => card.id === "fc-2-speed").back,
      STANDARD_SPEED_LIMIT_SUMMARY,
    );
    assert.equal(
      flashcards.find((card) => card.id === "fc-3-surface-e").back,
      `A Class E surface area designated for an airport requires FAA authorization under § 107.41. ${GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance}`,
    );
    assert.equal(
      flashcards.find((card) => card.id === "fc-4-dashed-magenta").back,
      GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance,
    );
  },
);

test(
  "the governed research summary stays aligned with canonical facts",
  { skip: !fs.existsSync(registryPath) },
  () => {
    const {
      GOVERNED_FACTS,
      SAFETY_EVENT_REPORTING_SUMMARY,
      STANDARD_ALTITUDE_LIMIT_SUMMARY,
      STANDARD_SPEED_LIMIT_SUMMARY,
    } = loadTypeScriptModule("lib/regulatory-sources");
    const research = fs.readFileSync(
      path.join(root, "research/regulations.md"),
      "utf8",
    );

    assert.equal(markdownBullet(research, "Max altitude"), STANDARD_ALTITUDE_LIMIT_SUMMARY);
    assert.equal(markdownBullet(research, "Max speed"), STANDARD_SPEED_LIMIT_SUMMARY);
    assert.equal(
      markdownBullet(research, "Right of way"),
      GOVERNED_FACTS.operatingLimitations.rightOfWaySummary,
    );
    assert.equal(
      markdownBullet(research, "Weather minima"),
      `At least ${GOVERNED_FACTS.airspaceWeather.minimumVisibilitySm} statute miles visibility from the control station; at least ${GOVERNED_FACTS.airspaceWeather.cloudClearanceBelowFeet} feet below and ${GOVERNED_FACTS.airspaceWeather.cloudClearanceHorizontalFeet.toLocaleString("en-US")} feet horizontally from clouds (14 CFR § 107.51)`,
    );
    assert.equal(
      markdownBullet(research, "Alcohol/drugs"),
      `Under §§ 107.27 and 91.17: no alcohol within ${GOVERNED_FACTS.alcoholDrugRestrictions.lookbackHours} hours; no operation while under the influence; no safety-impairing drug use; and no alcohol concentration of ${GOVERNED_FACTS.alcoholDrugRestrictions.prohibitedConcentrationAtOrAbove} or greater in blood or breath`,
    );
    assert.equal(
      markdownBullet(research, "Safety event reporting"),
      SAFETY_EVENT_REPORTING_SUMMARY.replace(/^Report within /, "Within "),
    );
    assert.equal(
      markdownBullet(research, "Registration"),
      "All drones operated under Part 107 must be registered; the 0.55-pound exception applies only to limited recreational operations",
    );
    assert.equal(
      markdownBullet(research, "Airspace"),
      `${GOVERNED_FACTS.airspaceWeather.authorizationSummary} ${GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance}`,
    );

    const lines = research.split("\n");
    assert.equal(
      lines.includes(
        `- The Remote Pilot Certificate itself does not expire; operating privileges require a qualifying recency event within the previous ${GOVERNED_FACTS.recency.periodCalendarMonths} calendar months`,
      ),
      true,
    );
    assert.equal(
      lines.includes(
        `- Part 107 Small UAS Recurrent (${GOVERNED_FACTS.recency.allPart107CourseCode}) — free, online, and available to all Part 107 remote pilots`,
      ),
      true,
    );
    assert.equal(
      lines.includes(
        `- Part 107 Small UAS Recurrent — Part 61 Pilots (${GOVERNED_FACTS.recency.currentPart61CourseCode}) — for ${GOVERNED_FACTS.recency.currentPart61Eligibility}`,
      ),
      true,
    );

    const { UAG_TOPIC_WEIGHTS } = loadTypeScriptModule("lib/acs-weights");
    assert.equal(
      lines.includes(`| I | Regulations | ${UAG_TOPIC_WEIGHTS.regulations} |`),
      true,
    );
    assert.equal(
      lines.includes(
        `| II | Airspace Classification & Operating Requirements | ${UAG_TOPIC_WEIGHTS.airspace} |`,
      ),
      true,
    );
    assert.equal(
      lines.includes(`| III | Weather | ${UAG_TOPIC_WEIGHTS.weather} |`),
      true,
    );
    assert.equal(
      lines.includes(
        `| IV | Loading & Performance | ${UAG_TOPIC_WEIGHTS.loadingPerformance} |`,
      ),
      true,
    );
    assert.equal(
      lines.includes(`| V | Operations | ${UAG_TOPIC_WEIGHTS.operations} |`),
      true,
    );
  },
);

test(
  "registration, alcohol, over-people, and UAG weighting remain tied to canonical values",
  { skip: !fs.existsSync(registryPath) },
  () => {
    const {
      ALCOHOL_DRUG_SUMMARY,
      GOVERNED_FACTS,
      OPERATIONS_OVER_PEOPLE_SUMMARIES,
    } = loadTypeScriptModule("lib/regulatory-sources");
    const { UAG_TOPIC_WEIGHTS } = loadTypeScriptModule("lib/acs-weights");
    const { FAA_EXAM_TARGETS } = loadTypeScriptModule(
      "lib/assessment-engine",
    );
    const { flashcards } = loadTypeScriptModule("lib/flashcards");

    const operatingRecord = loadTypeScriptModule("lib/regulatory-sources")
      .REGULATORY_SOURCE_REGISTRY.find(
        (record) => record.topic === "part-107-operating-limitations",
      );
    assert.equal(
      operatingRecord.consumerSurfaces.some(
        (consumer) => consumer.path === "lib/flashcards.ts",
      ),
      true,
    );

    const registration = questionById("exam-reg-1");
    assert.equal(
      registration.choices[registration.correctIndex],
      `${GOVERNED_FACTS.registration.validityYears} years`,
    );
    assert.equal(
      flashcards.find((card) => card.id === "fc-9-alcohol-8hr").back,
      ALCOHOL_DRUG_SUMMARY,
    );

    const peopleSlide = slideById("m2-8");
    const peopleTable = peopleSlide.blocks.find((block) => block.type === "table");
    assert.deepEqual(
      peopleTable.rows,
      OPERATIONS_OVER_PEOPLE_SUMMARIES.map((item) => [
        item.category,
        item.rule,
      ]),
    );

    const weightingQuestion = questionById("m11-q2");
    assert.equal(weightingQuestion.choices[weightingQuestion.correctIndex], "Regulations");
    assert.match(weightingQuestion.explanation, /Regulations the largest share at 48%/);
    assert.match(flashcardById("fc-11-topic-weight").back, new RegExp(`Regulations ${UAG_TOPIC_WEIGHTS.regulations}`));
    assert.equal(GOVERNED_FACTS.acsWeighting.effectiveDate, "2025-09-29");

    assert.deepEqual(FAA_EXAM_TARGETS, {
      Regulations: 29,
      Airspace: 12,
      Weather: 3,
      "Loading & Performance": 1,
      Operations: 15,
    });
    assert.equal(
      Object.values(FAA_EXAM_TARGETS).reduce((sum, count) => sum + count, 0),
      GOVERNED_FACTS.acsWeighting.scoredQuestions,
    );
  },
);
