import type { Flashcard } from "@/lib/types";
import { UAG_TOPIC_WEIGHTS } from "@/lib/acs-weights";
import {
  ALCOHOL_DRUG_SUMMARY,
  GOVERNED_FACTS,
  MTR_NUMBERING_SUMMARY,
  NIGHT_LIGHTING_SUMMARY,
  NIGHT_TRAINING_REQUIREMENT,
  REMOTE_PILOT_RECENCY_SUMMARY,
  REMOTE_PILOT_RECURRENT_COURSES,
  TYPICAL_CLASS_C_CORE,
  TYPICAL_CLASS_C_SHELF,
  STANDARD_ALTITUDE_LIMIT_SUMMARY,
  STANDARD_SPEED_LIMIT_SUMMARY,
  UAG_AGE_SUMMARY,
  UAG_RETEST_SUMMARY,
} from "@/lib/regulatory-sources";

export const flashcards: Flashcard[] = [
  {
    id: "fc-1-ftn",
    moduleId: "1",
    topic: "Operations",
    front: "FTN",
    back: "FAA Tracking Number, obtained through IACRA before scheduling the knowledge test."
  },
  {
    id: "fc-1-uag",
    moduleId: "1",
    topic: "Operations",
    front: "UAG",
    back: "Unmanned Aircraft General - Small, the initial Part 107 knowledge test."
  },
  {
    id: "fc-1-pass",
    moduleId: "1",
    topic: "Operations",
    front: "Part 107 passing score",
    back: "70 percent, or at least 42 correct answers out of 60."
  },
  {
    id: "fc-1-iacra",
    moduleId: "1",
    topic: "Operations",
    front: "IACRA",
    back: "Integrated Airman Certification and Rating Application, used for the certificate application."
  },
  {
    id: "fc-1-laanc",
    moduleId: "1",
    topic: "Airspace",
    front: "LAANC",
    back: "Low Altitude Authorization and Notification Capability for controlled airspace authorization."
  },
  {
    id: "fc-1-vlos",
    moduleId: "1",
    topic: "Operations",
    front: "VLOS",
    back: "Visual line of sight. The aircraft must be visible with unaided vision except corrective lenses."
  },
  {
    id: "fc-1-certificate-age",
    moduleId: "1",
    topic: "Regulations",
    front: "What are the minimum ages for the Part 107 test and certificate?",
    back: UAG_AGE_SUMMARY
  },
  {
    id: "fc-1-recency",
    moduleId: "1",
    topic: "Regulations",
    front: "When must a Part 107 remote pilot update their knowledge recency?",
    back: `${REMOTE_PILOT_RECENCY_SUMMARY} ${REMOTE_PILOT_RECURRENT_COURSES}`
  },
  {
    id: "fc-1-retest",
    moduleId: "1",
    topic: "Regulations",
    front: "When can you retest after failing the UAG, and what report do you need?",
    back: UAG_RETEST_SUMMARY
  },
  {
    id: "fc-2-400",
    moduleId: "2",
    topic: "Regulations",
    front: "Standard altitude limit",
    back: STANDARD_ALTITUDE_LIMIT_SUMMARY
  },
  {
    id: "fc-2-speed",
    moduleId: "2",
    topic: "Regulations",
    front: "Standard speed limit",
    back: STANDARD_SPEED_LIMIT_SUMMARY
  },
  {
    id: "fc-2-night",
    moduleId: "2",
    topic: "Regulations",
    front: "Night and civil twilight requirements",
    back: `${NIGHT_TRAINING_REQUIREMENT} ${NIGHT_LIGHTING_SUMMARY}`
  },
  {
    id: "fc-2-waiver",
    moduleId: "2",
    topic: "Regulations",
    front: "Part 107 waiver",
    back: `${GOVERNED_FACTS.certificateAndWaivers.waiverPolicy} ${GOVERNED_FACTS.certificateAndWaivers.waiverLimits}`
  },
  {
    id: "fc-2-remote-id",
    moduleId: "2",
    topic: "Regulations",
    front: "How can a Part 107 flight comply with Remote ID?",
    back: `${GOVERNED_FACTS.remoteId.registration} ${GOVERNED_FACTS.remoteId.compliancePaths}`
  },
  {
    id: "fc-2-remote-id-vlos",
    moduleId: "2",
    topic: "Regulations",
    front: "Who must see the drone when using a broadcast module or flying without Remote ID equipment in a FRIA?",
    back: `${GOVERNED_FACTS.remoteId.module} ${GOVERNED_FACTS.remoteId.fria}`
  },
  {
    id: "fc-2-moving-vehicles",
    moduleId: "2",
    topic: "Regulations",
    front: "What must you check before flying over an occupied moving vehicle?",
    back: `${GOVERNED_FACTS.operationsOverPeople.movingVehicleCategories1To3} ${GOVERNED_FACTS.operationsOverPeople.movingVehicleCategory4}`
  },
  {
    id: "fc-3-classb",
    moduleId: "3",
    topic: "Airspace",
    front: "Class B airspace",
    back: "Controlled airspace around the busiest airports — shaped like an upside-down wedding cake. Authorization always required for Part 107."
  },
  {
    id: "fc-3-classc",
    moduleId: "3",
    topic: "Airspace",
    front: "Class C airspace",
    back: `Typical core: ${TYPICAL_CLASS_C_CORE}. Typical shelf: ${TYPICAL_CLASS_C_SHELF}. Confirm charted limits. Part 107 authorization is required.`
  },
  {
    id: "fc-3-surface-e",
    moduleId: "3",
    topic: "Airspace",
    front: "Class E airport surface area (Class E2)",
    back: `A Class E surface area designated for an airport requires FAA authorization under § 107.41. ${GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance}`
  },
  {
    id: "fc-3-classg",
    moduleId: "3",
    topic: "Airspace",
    front: "Class G airspace",
    back: "Uncontrolled airspace. No ATC services, no Part 107 authorization required. Most drone ops happen here."
  },
  {
    id: "fc-3-mtr",
    moduleId: "3",
    topic: "Airspace",
    front: "MTR (Military Training Route)",
    back: `Military training corridor. VR = VFR, IR = IFR. ${MTR_NUMBERING_SUMMARY} Yield right of way to other aircraft.`
  },
  {
    id: "fc-3-tfr",
    moduleId: "3",
    topic: "Airspace",
    front: "TFR (Temporary Flight Restriction)",
    back: "Temporary airspace restriction for VIP movements, disasters, stadiums, or space launches. Check tfr.faa.gov before every flight. Violations carry serious penalties."
  },
  {
    id: "fc-4-dashed-magenta",
    moduleId: "4",
    topic: "Airspace",
    front: "Dashed magenta line",
    back: GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance
  },
  {
    id: "fc-4-dashed-blue",
    moduleId: "4",
    topic: "Airspace",
    front: "Dashed blue line",
    back: "Class D surface boundary around a towered airport. Authorization required while active."
  },
  {
    id: "fc-4-shelf-label",
    moduleId: "4",
    topic: "Airspace",
    front: "Class B/C shelf label 100/40",
    back: "Ceiling 10,000 ft MSL, floor 4,000 ft MSL. Shelf labels are normally hundreds of feet MSL."
  },
  {
    id: "fc-4-mef",
    moduleId: "4",
    topic: "Airspace",
    front: "MEF",
    back: "Maximum Elevation Figure — highest terrain or obstacle in a chart quadrangle, rounded up for safety, shown in hundreds of feet MSL."
  },
  {
    id: "fc-4-obstacle-label",
    moduleId: "4",
    topic: "Airspace",
    front: "Obstacle label 1549 (309)",
    back: "Top elevation is 1,549 ft MSL. Height above ground is 309 ft AGL."
  },
  {
    id: "fc-4-airport-color",
    moduleId: "4",
    topic: "Airspace",
    front: "Airport symbol colors",
    back: "Blue generally means towered airport. Magenta generally means non-towered airport. Always still check surrounding airspace."
  },
  {
    id: "fc-5-ctaf",
    moduleId: "5",
    topic: "Operations",
    front: "CTAF",
    back: `Common Traffic Advisory Frequency. Aircraft pilots may announce their position and intentions at non-towered airports. ${GOVERNED_FACTS.airportRadioAndTraffic.monitoring}`
  },
  {
    id: "fc-5-unicom",
    moduleId: "5",
    topic: "Operations",
    front: "UNICOM",
    back: "A nongovernment air-ground station that can provide airport advisories and information. Its frequency may also be designated as the CTAF."
  },
  {
    id: "fc-5-traffic-pattern",
    moduleId: "5",
    topic: "Operations",
    front: "Standard traffic pattern legs",
    back: "Upwind → Crosswind → Downwind → Base → Final. Standard pattern uses left turns. RP on sectional = non-standard right pattern."
  },
  {
    id: "fc-5-beacon-civilian",
    moduleId: "5",
    topic: "Operations",
    front: "Civilian airport beacon",
    back: "Alternating white/green flashing. Indicates a civilian land airport. Military beacons add a second white flash (white/green/white)."
  },
  {
    id: "fc-5-multicom",
    moduleId: "5",
    topic: "Operations",
    front: "MULTICOM",
    back: `FAA AIM 4-1-9 specifies 122.9 MHz for aircraft self-announcements at airports with no tower, flight service station, or UNICOM. ${GOVERNED_FACTS.airportRadioAndTraffic.transmission}`
  },
  {
    id: "fc-5-papi",
    moduleId: "5",
    topic: "Operations",
    front: "PAPI / VASI",
    back: "Visual glide slope indicators. Red and white light patterns tell pilots if they are high, low, or on the correct approach path."
  },
  {
    id: "fc-6-metar",
    moduleId: "6",
    topic: "Weather",
    front: "METAR",
    back: "Aviation routine weather report — updated hourly. Includes wind, visibility, clouds, temperature, dew point, and altimeter."
  },
  {
    id: "fc-6-taf",
    moduleId: "6",
    topic: "Weather",
    front: "TAF",
    back: "Terminal Aerodrome Forecast — 24-30 hour airport-specific forecast. FM = abrupt change, BECMG = gradual, TEMPO = temporary, PROB30 = 30% probability."
  },
  {
    id: "fc-6-density-altitude",
    moduleId: "6",
    topic: "Weather",
    front: "Density altitude formula",
    back: "Hot + high + humid = worst density altitude. All three reduce air density, which reduces propeller thrust, motor efficiency, and endurance."
  },
  {
    id: "fc-6-visibility-min",
    moduleId: "6",
    topic: "Weather",
    front: "Part 107 visibility minimum",
    back: "At least 3 statute miles from the control station. Must terminate flight if visibility drops below this."
  },
  {
    id: "fc-6-thunderstorm-stages",
    moduleId: "6",
    topic: "Weather",
    front: "Thunderstorm lifecycle",
    back: "Cumulus (building — updrafts) → Mature (most dangerous — updrafts + downdrafts + hail + lightning) → Dissipating (downdrafts, still turbulent)."
  },
  {
    id: "fc-6-fog-types",
    moduleId: "6",
    topic: "Weather",
    front: "Four fog types",
    back: "Radiation (clear night cooling), Advection (warm moist air over cold surface), Upslope (air forced up terrain), Steam (cold air over warm water)."
  },
  {
    id: "fc-7-rth",
    moduleId: "7",
    topic: "Operations",
    front: "RTH altitude setting",
    back: "Verify the return path clears terrain and obstacles and meets authorization, altitude, and cloud-clearance limits. Check the aircraft’s RTH height reference. Replan if no compliant path exists."
  },
  {
    id: "fc-7-battery-storage",
    moduleId: "7",
    topic: "Operations",
    front: "LiPo battery storage",
    back: "Store at 3.8V per cell (storage voltage), not fully charged. Let batteries cool before charging. Transport in fireproof LiPo bags."
  },
  {
    id: "fc-7-lost-link",
    moduleId: "7",
    topic: "Operations",
    front: "Lost link procedure",
    back: "Aircraft executes pre-programmed RTH. Pilot should verify RTH altitude is set correctly before every flight. Re-link possible when signal returns."
  },
  {
    id: "fc-7-emergency-priority",
    moduleId: "7",
    topic: "Operations",
    front: "Emergency priority order",
    back: "1 — Protect people on the ground. 2 — Protect other aircraft. 3 — Protect property. Memorize this."
  },
  {
    id: "fc-7-flight-modes",
    moduleId: "7",
    topic: "Operations",
    front: "Flight modes (GPS vs ATTI)",
    back: "GPS: position hold, stable. ATTI: no GPS hold — altitude only, aircraft drifts with wind. Practice ATTI before you need it in a GPS failure."
  },
  {
    id: "fc-7-tailwind-risk",
    moduleId: "7",
    topic: "Operations",
    front: "Tailwind outbound risk",
    back: "A tailwind outbound can mean a slower return into a headwind. Use aircraft performance and actual winds to budget a landing reserve. There is no universal battery percentage for turning back."
  },
  {
    id: "fc-7-weight-balance",
    moduleId: "7",
    topic: "Loading & Performance",
    front: "What must you check before flying with a payload?",
    back: GOVERNED_FACTS.loadingPerformance.balance
  },
  {
    id: "fc-7-emergency-deviation",
    moduleId: "7",
    topic: "Regulations",
    front: "When can you deviate from Part 107, and when do you report the deviation?",
    back: `${GOVERNED_FACTS.inFlightEmergency.deviation} ${GOVERNED_FACTS.inFlightEmergency.report}`
  },
  {
    id: "fc-8-decide",
    moduleId: "8",
    topic: "Operations",
    front: "DECIDE model",
    back: "Detect → Estimate → Choose → Identify → Do → Evaluate. Six-step decision process for recognizing and responding to changes."
  },
  {
    id: "fc-8-pave",
    moduleId: "8",
    topic: "Operations",
    front: "PAVE checklist",
    back: "Pilot, Aircraft, enVironment, External pressures. Preflight risk assessment — run it before every flight."
  },
  {
    id: "fc-8-hazardous-5",
    moduleId: "8",
    topic: "Operations",
    front: "Five hazardous attitudes",
    back: "Anti-authority, Impulsivity, Invulnerability, Macho, Resignation. Each has an antidote. Most tested: Macho and Invulnerability."
  },
  {
    id: "fc-8-imsafe",
    moduleId: "8",
    topic: "Operations",
    front: "IMSAFE",
    back: "Illness, Medication, Stress, Alcohol (8+ hours), Fatigue, Emotion. Pilot fitness check. Any factor compromised = do not fly."
  },
  {
    id: "fc-8-anti-authority",
    moduleId: "8",
    topic: "Operations",
    front: "Anti-authority antidote",
    back: "Attitude: 'The rules don't apply to me.' Antidote: 'Follow the rules. They are usually right.'"
  },
  {
    id: "fc-8-invulnerability",
    moduleId: "8",
    topic: "Operations",
    front: "Invulnerability antidote",
    back: "Attitude: 'It won't happen to me.' Antidote: 'It could happen to me.'"
  },
  {
    id: "fc-9-alcohol-8hr",
    moduleId: "9",
    topic: "Operations",
    front: "Part 107 alcohol rule",
    back: ALCOHOL_DRUG_SUMMARY
  },
  {
    id: "fc-9-empty-myopia",
    moduleId: "9",
    topic: "Operations",
    front: "Empty-field myopia",
    back: "In featureless sky/water, eyes focus 10-30 ft ahead by default. Distant traffic becomes invisible. Scan deliberately to overcome this."
  },
  {
    id: "fc-9-hypoxia-types",
    moduleId: "9",
    topic: "Operations",
    front: "Four hypoxia types",
    back: "Hypoxic (altitude), Hypemic (CO poisoning), Stagnant (restricted blood flow), Histotoxic (alcohol/drugs). Drone pilots: hypemic from engine exhaust is the most practical threat."
  },
  {
    id: "fc-9-autokinesis",
    moduleId: "9",
    topic: "Operations",
    front: "Autokinesis",
    back: "Night illusion — a stationary light appears to move against a dark background. Most common night visual illusion."
  },
  {
    id: "fc-9-fatigue-cure",
    moduleId: "9",
    topic: "Operations",
    front: "The only cure for fatigue",
    back: "Rest. Not caffeine. Not cold air. Not determination. Fatigue impairs judgment like alcohol. If tired, do not fly."
  },
  {
    id: "fc-10-condition-safe",
    moduleId: "10",
    topic: "Operations",
    front: "Condition for safe operation",
    back: "Part 107 requirement: the remote PIC must determine the aircraft is safe to fly before every operation. Cannot be delegated."
  },
  {
    id: "fc-10-prop-replace",
    moduleId: "10",
    topic: "Operations",
    front: "Damaged propeller rule",
    back: `${GOVERNED_FACTS.safeOperation.damagedPropeller} ${GOVERNED_FACTS.safeOperation.propellerCompatibility}`
  },
  {
    id: "fc-10-firmware-test",
    moduleId: "10",
    topic: "Operations",
    front: "Firmware update timing",
    back: "Never update immediately before a commercial job. Updates can reset RTH altitude and other critical settings. Test first."
  },
  {
    id: "fc-10-postflight",
    moduleId: "10",
    topic: "Operations",
    front: "Post-flight steps",
    back: "Visual inspection, battery check, data offload, firmware behavior notes, proper storage. Post-flight IS the next preflight."
  },
  {
    id: "fc-10-wear-items",
    moduleId: "10",
    topic: "Operations",
    front: "Wear items to inspect",
    back: "Prop hubs, motor bearings, battery connectors, gimbal dampeners, arm pivots, landing gear mounts. Replace on a schedule, not just after failure."
  },
  {
    id: "fc-11-passing-score",
    moduleId: "11",
    topic: "Operations",
    front: "Part 107 passing score",
    back: `70% — 42 correct answers out of ${GOVERNED_FACTS.acsWeighting.scoredQuestions} scored questions. The ${GOVERNED_FACTS.acsWeighting.validationQuestions} validation questions do not count toward the score.`
  },
  {
    id: "fc-11-three-pass",
    moduleId: "11",
    topic: "Operations",
    front: "Three-pass exam strategy",
    back: "Pass 1: answer easy, skip hard. Pass 2: flagged questions — eliminate wrong answers. Pass 3: review all answers, check units/traps."
  },
  {
    id: "fc-11-topic-weight",
    moduleId: "11",
    topic: "Operations",
    front: "Exam topic weighting",
    back: `Current UAG topic weighting: Regulations ${UAG_TOPIC_WEIGHTS.regulations}, Airspace & Requirements ${UAG_TOPIC_WEIGHTS.airspace}, Weather ${UAG_TOPIC_WEIGHTS.weather}, Loading & Performance ${UAG_TOPIC_WEIGHTS.loadingPerformance}, Operations ${UAG_TOPIC_WEIGHTS.operations}.`
  },
  {
    id: "fc-11-exam-traps",
    moduleId: "11",
    topic: "Operations",
    front: "Common exam traps",
    back: "Unit confusion (SM vs NM, AGL vs MSL), NOT questions, nearly-correct distractors, weather code tricks, airspace boundary mix-ups."
  }
];

export function getFlashcardsForModule(moduleId: string) {
  return flashcards.filter((card) => card.moduleId === moduleId);
}
