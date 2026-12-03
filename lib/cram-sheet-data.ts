import {
  GOVERNED_FACTS,
  NIGHT_LIGHTING_SUMMARY,
  NIGHT_TRAINING_REQUIREMENT,
  OPERATIONS_OVER_PEOPLE_SUMMARIES,
  REMOTE_PILOT_RECENCY_SUMMARY,
  REMOTE_PILOT_RECURRENT_COURSES,
  SAFETY_EVENT_REPORTING_SUMMARY,
  SMALL_UAS_WEIGHT_SUMMARY,
  UAG_AGE_SUMMARY,
  UAG_QUESTION_COUNT_SUMMARY,
  UAG_PASSING_REPORT_SUMMARY,
  UAG_RETEST_SUMMARY,
} from "@/lib/regulatory-sources";

import { UAG_SCORED_QUESTION_TARGETS, UAG_TOPIC_WEIGHTS } from "@/lib/acs-weights";

const { operatingLimitations, registration, recency, acsWeighting } =
  GOVERNED_FACTS;

export const CRAM_OPERATING_LIMITS = [
  {
    id: "max-altitude",
    label: "Max altitude",
    value: `${operatingLimitations.standardMaxAltitudeAglFeet} ft AGL; structure allowance requires remaining within ${operatingLimitations.structureRadiusFeet} ft and no more than ${operatingLimitations.maxHeightAboveStructureFeet} ft above the structure's uppermost limit`,
  },
  {
    id: "max-speed",
    label: "Max speed",
    value: `${operatingLimitations.maxGroundspeedMph} mph (${operatingLimitations.maxGroundspeedKnots} knots)`,
  },
  {
    id: "vlos",
    label: "VLOS",
    value: "Must maintain visual line of sight",
  },
  {
    id: "right-of-way",
    label: "Right of way",
    value: operatingLimitations.rightOfWaySummary,
  },
  {
    id: "alcohol",
    label: "Alcohol",
    value: `No use within ${GOVERNED_FACTS.alcoholDrugRestrictions.lookbackHours} hours; no operation while under the influence or at an alcohol concentration of ${GOVERNED_FACTS.alcoholDrugRestrictions.prohibitedConcentrationAtOrAbove} or greater`,
  },
  {
    id: "drugs",
    label: "Drugs",
    value: "No drug that affects faculties contrary to safety",
  },
  {
    id: "max-weight",
    label: "Max weight",
    value: SMALL_UAS_WEIGHT_SUMMARY,
  },
  {
    id: "registration",
    label: "Registration",
    value: registration.requiredForPart107
      ? "All drones operated under Part 107 must be registered"
      : "Check current FAA registration requirements",
  },
  {
    id: "night-ops",
    label: "Night ops",
    value: `${NIGHT_TRAINING_REQUIREMENT} ${NIGHT_LIGHTING_SUMMARY}`,
  },
  {
    id: "safety-event-report",
    label: "Safety event report",
    value: SAFETY_EVENT_REPORTING_SUMMARY,
  },
  {
    id: "emergency-deviation",
    label: "In-flight emergency (§ 107.21)",
    value: `${GOVERNED_FACTS.inFlightEmergency.deviation} ${GOVERNED_FACTS.inFlightEmergency.report}`,
  },
  {
    id: "remote-id",
    label: "Remote ID",
    value: `${GOVERNED_FACTS.remoteId.registration} ${GOVERNED_FACTS.remoteId.compliancePaths}`,
  },
  {
    id: "remote-id-visual-contact",
    label: "Module and FRIA limits",
    value: `${GOVERNED_FACTS.remoteId.module} ${GOVERNED_FACTS.remoteId.fria} ${GOVERNED_FACTS.operationsOverPeople.assemblyFriaLimit}`,
  },
] as const;

export const CRAM_CERTIFICATE_AND_WAIVER_DUTIES = [
  { label: "Certificate and inspection (§ 107.7)", value: `${GOVERNED_FACTS.certificateAndWaivers.inspection} ${GOVERNED_FACTS.certificateAndWaivers.faaInspection}` },
  { label: "Change of address (§ 107.77)", value: GOVERNED_FACTS.certificateAndWaivers.addressChange },
  { label: "Registration marking (§ 48.205)", value: registration.marking },
  { label: "Waiver limits (§ 107.205)", value: GOVERNED_FACTS.certificateAndWaivers.waiverLimits },
] as const;

export const CRAM_OPERATIONS_OVER_PEOPLE = OPERATIONS_OVER_PEOPLE_SUMMARIES;

export const CRAM_MOVING_VEHICLES = [
  { label: "Flight over people", value: GOVERNED_FACTS.operationsOverPeople.generalRule },
  { label: "Categories 1–3", value: GOVERNED_FACTS.operationsOverPeople.movingVehicleCategories1To3 },
  { label: "Category 4", value: GOVERNED_FACTS.operationsOverPeople.movingVehicleCategory4 },
  { label: "Operating from a moving vehicle", value: GOVERNED_FACTS.operationsOverPeople.operatingFromVehicle },
] as const;

export const CRAM_PREFLIGHT_AND_PAYLOAD = [
  { label: "Damaged propeller (§ 107.15)", value: GOVERNED_FACTS.safeOperation.damagedPropeller },
  { label: "Control links (§ 107.49)", value: GOVERNED_FACTS.preflightAndPayload.controlLinks },
  { label: "Available power (§ 107.49)", value: GOVERNED_FACTS.preflightAndPayload.availablePower },
  { label: "Payload security and handling (§ 107.49)", value: GOVERNED_FACTS.preflightAndPayload.securePayload },
  { label: "Hazardous material (§ 107.36)", value: GOVERNED_FACTS.preflightAndPayload.hazardousMaterial },
  { label: "Agricultural dispensing (Part 137)", value: GOVERNED_FACTS.preflightAndPayload.agriculturalDispensing },
] as const;

export const CRAM_LOADING_PERFORMANCE = [
  { label: "Loading and balance", value: GOVERNED_FACTS.loadingPerformance.balance },
  { label: "Fixed-wing turns", value: GOVERNED_FACTS.loadingPerformance.fixedWingTurn },
] as const;

export const CRAM_AIRPORT_RADIO_AND_TRAFFIC = [
  { label: "CTAF monitoring", value: GOVERNED_FACTS.airportRadioAndTraffic.monitoring },
  { label: "Aviation VHF transmissions", value: GOVERNED_FACTS.airportRadioAndTraffic.transmission },
  { label: "Airport traffic and right of way", value: GOVERNED_FACTS.airportRadioAndTraffic.trafficAvoidance },
] as const;

export const CRAM_AIRSPACE_ROWS = [
  {
    className: "Class B",
    description: "Major-airport layered airspace",
    chart: "Solid blue",
    rule: "FAA authorization required",
  },
  {
    className: "Class C",
    description: "Two-tier airport airspace",
    chart: "Solid magenta",
    rule: "FAA authorization required",
  },
  {
    className: "Class D",
    description: "Towered-airport surface area",
    chart: "Dashed blue",
    rule: "FAA authorization required",
  },
  {
    className: "Class E",
    description: "Controlled (not B/C/D)",
    chart: "Dashed magenta / shaded blue or magenta",
    rule: `${GOVERNED_FACTS.airspaceWeather.authorizationSummary} ${GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance}`,
  },
  {
    className: "Class G",
    description: "Uncontrolled",
    chart: "Not separately bounded",
    rule: "No ATC authorization",
  },
] as const;

export const CRAM_AIRPORT_SYMBOL_COLORS = {
  id: "airport-symbol-colors",
  label: "Airport symbol colors",
  value: `Blue indicates a ${GOVERNED_FACTS.airspaceWeather.chartSymbols.blueAirport.toLowerCase()}; magenta indicates a ${GOVERNED_FACTS.airspaceWeather.chartSymbols.magentaAirport.toLowerCase()}. Color does not state whether IFR procedures exist.`,
} as const;

export const CRAM_WEATHER_MINIMUMS = [
  {
    id: "visibility",
    label: "Part 107 minimum visibility",
    value: `${GOVERNED_FACTS.airspaceWeather.minimumVisibilitySm} SM from the control station`,
  },
  {
    id: "cloud-clearance",
    label: "Part 107 cloud distance",
    value: `At least ${GOVERNED_FACTS.airspaceWeather.cloudClearanceBelowFeet} ft below and ${GOVERNED_FACTS.airspaceWeather.cloudClearanceHorizontalFeet.toLocaleString("en-US")} ft horizontally`,
  },
] as const;

export const CRAM_UAG_TOPIC_ROWS = [
  {
    area: "I",
    topic: "Regulations",
    weight: UAG_TOPIC_WEIGHTS.regulations,
    estimatedQuestions: UAG_SCORED_QUESTION_TARGETS["Regulations"],
  },
  {
    area: "II",
    topic: "Airspace & Operating Requirements",
    weight: UAG_TOPIC_WEIGHTS.airspace,
    estimatedQuestions: UAG_SCORED_QUESTION_TARGETS["Airspace"],
  },
  {
    area: "III",
    topic: "Weather",
    weight: UAG_TOPIC_WEIGHTS.weather,
    estimatedQuestions: UAG_SCORED_QUESTION_TARGETS["Weather"],
  },
  {
    area: "IV",
    topic: "Loading & Performance",
    weight: UAG_TOPIC_WEIGHTS.loadingPerformance,
    estimatedQuestions: UAG_SCORED_QUESTION_TARGETS["Loading & Performance"],
  },
  {
    area: "V",
    topic: "Operations",
    weight: UAG_TOPIC_WEIGHTS.operations,
    estimatedQuestions: UAG_SCORED_QUESTION_TARGETS["Operations"],
  },
] as const;

export const CRAM_TEST_FORMAT = [
  {
    id: "questions",
    label: "Questions",
    value: UAG_QUESTION_COUNT_SUMMARY,
  },
  {
    id: "time",
    label: "Time",
    value: `${acsWeighting.testingTimeMinutes} minutes (2 hours)`,
  },
  {
    id: "passing",
    label: "Passing",
    value: "70% (42/60 correct)",
  },
  {
    id: "test-code",
    label: "Test code",
    value: "UAG — Unmanned Aircraft General — Small",
  },
  {
    id: "recency",
    label: "Aeronautical knowledge recency",
    value: `${REMOTE_PILOT_RECENCY_SUMMARY} ${REMOTE_PILOT_RECURRENT_COURSES}`,
  },
  {
    id: "minimum-age",
    label: "Age",
    value: UAG_AGE_SUMMARY,
  },
  {
    id: "part-61-initial-training",
    label: "Part 61 initial training",
    value: `Eligible non-student Part 61 pilots with a current flight review may use ${recency.part61InitialCourseCode} in place of the UAG test and still apply for the Remote Pilot Certificate.`,
  },
  {
    id: "retest",
    label: "Retest after failure",
    value: UAG_RETEST_SUMMARY,
  },
  {
    id: "passing-report",
    label: "Passing report",
    value: UAG_PASSING_REPORT_SUMMARY,
  },
] as const;
