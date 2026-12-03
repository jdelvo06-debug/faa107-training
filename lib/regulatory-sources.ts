export const APPROVED_REGULATORY_SOURCE_HOSTS = [
  "faa.gov",
  "ecfr.gov",
  "media.psiexams.com",
] as const;

export const REQUIRED_REGULATORY_TOPICS = [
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
] as const;

export type RegulatoryTopic = (typeof REQUIRED_REGULATORY_TOPICS)[number];

export interface RegulatorySource {
  id: string;
  title: string;
  authority: "eCFR" | "FAA" | "FAA testing provider";
  url: string;
  sourceEditionOrEffectiveDate: string;
}

export interface RegulatoryConsumerSurface {
  path: string;
  notes: string;
}

export interface RegulatoryReviewTrigger {
  cadence: string;
  events: readonly string[];
}

export interface RegulatorySourceRecord {
  id: string;
  topic: RegulatoryTopic;
  ownerRole: string;
  reviewerRole: string;
  lastReviewed: string;
  reviewTrigger: RegulatoryReviewTrigger;
  sources: readonly RegulatorySource[];
  factKeys: readonly string[];
  consumerSurfaces: readonly RegulatoryConsumerSurface[];
}

const ECFR_TITLE_14_EDITION =
  "eCFR Title 14 current through 2026-12-01; Title 14 last amended 2026-11-23";
const REVIEWED_OPERATING_LIMITS_EDITION =
  "eCFR Title 14 current through 2026-11-30; Title 14 last amended 2026-11-23";

export const OFFICIAL_REGULATORY_SOURCES = {
  smallUasDefinition: {
    id: "ecfr-14-cfr-1-1-small-unmanned-aircraft",
    title: "14 CFR § 1.1 — Small unmanned aircraft definition",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-1.1",
    sourceEditionOrEffectiveDate: REVIEWED_OPERATING_LIMITS_EDITION,
  },
  operatingLimitations: {
    id: "ecfr-14-cfr-107-51-operating-limitations",
    title: "14 CFR § 107.51 — Operating limitations for small unmanned aircraft",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.51",
    sourceEditionOrEffectiveDate: REVIEWED_OPERATING_LIMITS_EDITION,
  },
  rightOfWay: {
    id: "ecfr-14-cfr-107-37-right-of-way",
    title: "14 CFR § 107.37 — Operation near aircraft; right-of-way rules",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.37",
    sourceEditionOrEffectiveDate: REVIEWED_OPERATING_LIMITS_EDITION,
  },
  airportTrafficInterference: {
    id: "ecfr-14-cfr-107-43-airport-traffic",
    title: "14 CFR § 107.43 — Operation in the vicinity of airports",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.43",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  conditionForSafeOperation: {
    id: "ecfr-14-cfr-107-15-condition-for-safe-operation",
    title: "14 CFR § 107.15 — Condition for safe operation",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.15",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  faaMaintenanceGuidance: {
    id: "faa-ac-107-2a-maintenance-and-inspection",
    title: "FAA AC 107-2A, Chapter 7 — Maintenance and inspection",
    authority: "FAA",
    url: "https://www.faa.gov/documentlibrary/media/advisory_circular/ac_107-2a.pdf#page=41",
    sourceEditionOrEffectiveDate: "AC 107-2A, February 2021, §§ 7.2.3 and 7.3; checked 2026-12-03",
  },
  aviationStationLicense: {
    id: "ecfr-47-cfr-87-18-aviation-station-license",
    title: "FCC rule, 47 CFR § 87.18 — Station license required",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-47/section-87.18",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  airportAdvisoryPractices: {
    id: "faa-aim-4-1-9-airport-advisory-practices",
    title: "FAA AIM 4-1-9 — Traffic advisory practices at airports without operating control towers",
    authority: "FAA",
    url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_1.html",
    sourceEditionOrEffectiveDate: "Current FAA AIM text checked 2026-12-03",
  },
  faaFlyingNearAirports: {
    id: "faa-flying-near-airports",
    title: "FAA — Flying Near Airports",
    authority: "FAA",
    url: "https://www.faa.gov/uas/getting_started/where_can_i_fly/airspace_restrictions/flying_near_airports",
    sourceEditionOrEffectiveDate: "FAA guidance checked 2026-12-03",
  },
  safetyEventReporting: {
    id: "ecfr-14-cfr-107-9-safety-event-reporting",
    title: "14 CFR § 107.9 — Safety event reporting",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.9",
    sourceEditionOrEffectiveDate: "eCFR Title 14 current through 2026-11-30; § 107.9 last amended 2022-12-09",
  },
  inFlightEmergency: {
    id: "ecfr-14-cfr-107-21-in-flight-emergency",
    title: "14 CFR § 107.21 — In-flight emergency",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107/subpart-B/section-107.21",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  preflightPayload: {
    id: "ecfr-14-cfr-107-49-preflight-actions",
    title: "14 CFR § 107.49 — Preflight familiarization, inspection, and actions",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107/subpart-B/section-107.49",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03; last amended 2021-01-15",
  },
  hazardousMaterialCarriage: {
    id: "ecfr-14-cfr-107-36-hazardous-material-carriage",
    title: "14 CFR § 107.36 — Carriage of hazardous material",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.36",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  hazardousMaterialDefinition: {
    id: "ecfr-49-cfr-171-8-hazardous-material-definition",
    title: "49 CFR § 171.8 — Hazardous material definition",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-49/section-171.8",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  agriculturalOperationsDefinition: {
    id: "ecfr-14-cfr-137-3-agricultural-aircraft-operation",
    title: "14 CFR § 137.3 — Agricultural aircraft operation defined",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-137.3",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  agriculturalOperatorCertificate: {
    id: "ecfr-14-cfr-137-11-agricultural-certificate",
    title: "14 CFR § 137.11 — Agricultural aircraft operator certificate",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-137.11",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  faaAgriculturalDispensing: {
    id: "faa-part-137-agricultural-dispensing",
    title: "FAA — Dispensing Chemicals and Agricultural Products (Part 137) with UAS",
    authority: "FAA",
    url: "https://www.faa.gov/uas/advanced_operations/dispensing_chemicals",
    sourceEditionOrEffectiveDate: "FAA guidance checked 2026-12-03",
  },
  loadingStudyGuide: {
    id: "faa-remote-pilot-study-guide-small-uas-loading",
    title: "FAA Remote Pilot Study Guide, Chapter 4 — Small Unmanned Aircraft Loading",
    authority: "FAA",
    url: "https://www.faa.gov/sites/faa.gov/files/uas/resources/policy_library/remote_pilot_study_guide.pdf#page=37",
    sourceEditionOrEffectiveDate: "FAA-G-8082-22, August 2016, Chapter 4",
  },
  certificateInspection: {
    id: "ecfr-14-cfr-107-7-inspection",
    title: "14 CFR § 107.7 — Inspection, testing, and demonstration of compliance",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.7",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  certificateAddressChange: {
    id: "ecfr-14-cfr-107-77-address-change",
    title: "14 CFR § 107.77 — Change of name or address",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.77",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  registrationMarking: {
    id: "ecfr-14-cfr-48-205-registration-marking",
    title: "14 CFR § 48.205 — Display and location of unique identifier",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-48.205",
    sourceEditionOrEffectiveDate: "External marking requirement effective 2019-02-25; checked 2026-12-03",
  },
  waiverPolicy: {
    id: "ecfr-14-cfr-107-200-waiver-policy",
    title: "14 CFR § 107.200 — Waiver policy and requirements",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.200",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  registration: {
    id: "faa-drone-registration-requirements",
    title: "FAA — Register Your Drone",
    authority: "FAA",
    url: "https://www.faa.gov/uas/getting_started/register_drone",
    sourceEditionOrEffectiveDate: "FAA registration requirements and fees checked 2026-12-03",
  },
  part107AlcoholDrugIncorporation: {
    id: "ecfr-14-cfr-107-27-alcohol-drugs",
    title: "14 CFR § 107.27 — Alcohol or drugs",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.27",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  alcoholDrugProhibitions: {
    id: "ecfr-14-cfr-91-17-alcohol-drugs",
    title: "14 CFR § 91.17 — Alcohol or drugs",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-91.17",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  remotePilotEligibility: {
    id: "ecfr-14-cfr-107-61-remote-pilot-eligibility",
    title: "14 CFR § 107.61 — Remote Pilot Certificate eligibility",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.61",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  remotePilotIssuance: {
    id: "ecfr-14-cfr-107-63-remote-pilot-issuance",
    title: "14 CFR § 107.63 — Remote Pilot Certificate issuance",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.63",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  aeronauticalKnowledgeRecency: {
    id: "ecfr-14-cfr-107-65-recency",
    title: "14 CFR § 107.65 — Aeronautical knowledge recency",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.65",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  knowledgeTestRetesting: {
    id: "ecfr-14-cfr-107-71-knowledge-test-retesting",
    title: "14 CFR § 107.71 — Retesting after failure",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.71",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  uagTestingMatrix: {
    id: "faa-airman-knowledge-testing-matrix-uag",
    title: "FAA Airman Knowledge Testing Matrix — UAG",
    authority: "FAA",
    url: "https://www.faa.gov/training_testing/testing/testing_matrix#page=15",
    sourceEditionOrEffectiveDate: "Revised 2025-10-22",
  },
  knowledgeTestingOrder: {
    id: "faa-order-8080-6h-knowledge-testing",
    title: "FAA Order 8080.6H — Knowledge test validity",
    authority: "FAA",
    url: "https://www.faa.gov/documentLibrary/media/Order/FAA_Order_8080.6H.pdf#page=32",
    sourceEditionOrEffectiveDate: "Issued 2017-09-22, active as checked 2026-12-03",
  },
  recencyCalendarExample: {
    id: "faa-ac-107-2a-knowledge-recency-examples",
    title: "FAA AC 107-2A — Knowledge recency examples",
    authority: "FAA",
    url: "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_107-2A.pdf#page=40",
    sourceEditionOrEffectiveDate: "Dated 2021-02-01",
  },
  remotePilotCertification: {
    id: "faa-become-certificated-remote-pilot",
    title: "FAA — Become a Certificated Remote Pilot",
    authority: "FAA",
    url: "https://www.faa.gov/uas/commercial_operators/become_a_drone_pilot",
    sourceEditionOrEffectiveDate: "FAA page last updated 2026-06-09",
  },
  remotePilotCertificateExpiration: {
    id: "faa-remote-pilot-certificate-expiration-faq",
    title: "FAA FAQ — Does recurrent training issue a new Remote Pilot Certificate?",
    authority: "FAA",
    url: "https://www.faa.gov/faq/after-part-107-pilot-completes-online-alc-training-course-renew-hisher-remote-pilot-currency",
    sourceEditionOrEffectiveDate:
      "FAA FAQ reviewed 2026-12-03; no edition date stated on page",
  },
  operationsOverPeopleCategory1: {
    id: "ecfr-14-cfr-107-110-category-1",
    title: "14 CFR § 107.110 — Category 1 operations",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.110",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  operationsOverPeopleCategory2: {
    id: "ecfr-14-cfr-107-120-category-2",
    title: "14 CFR § 107.120 — Category 2 operations",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.120",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  operationsOverPeopleCategory2Operating: {
    id: "ecfr-14-cfr-107-115-category-2-operating",
    title: "14 CFR § 107.115 — Category 2 operating requirements",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.115",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  operationsOverPeopleCategory3: {
    id: "ecfr-14-cfr-107-130-category-3",
    title: "14 CFR § 107.130 — Category 3 operations",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.130",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  operationsOverPeopleCategory3Operating: {
    id: "ecfr-14-cfr-107-125-category-3-operating",
    title: "14 CFR § 107.125 — Category 3 operating requirements",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.125",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  operationsOverPeopleCategory4: {
    id: "ecfr-14-cfr-107-140-category-4",
    title: "14 CFR § 107.140 — Category 4 operations",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.140",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  operationsOverPeople: {
    id: "faa-operations-over-people",
    title: "FAA — Operations Over People General Overview",
    authority: "FAA",
    url: "https://www.faa.gov/uas/commercial_operators/operations_over_people",
    sourceEditionOrEffectiveDate:
      "Rule effective 2021-04-21; FAA page last updated 2022-11-10",
  },
  overHumanBeings: {
    id: "ecfr-14-cfr-107-39-operation-over-human-beings",
    title: "14 CFR § 107.39 — Operation over human beings",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107/subpart-B/section-107.39",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  movingVehicleOperations: {
    id: "ecfr-14-cfr-107-145-over-moving-vehicles",
    title: "14 CFR § 107.145 — Operations over moving vehicles",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107/subpart-D/section-107.145",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  operatingFromMovingVehicles: {
    id: "ecfr-14-cfr-107-25-from-moving-vehicle",
    title: "14 CFR § 107.25 — Operation from a moving vehicle or aircraft",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107/subpart-B/section-107.25",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  waiverEligibility: {
    id: "ecfr-14-cfr-107-205-waiver-eligibility",
    title: "14 CFR § 107.205 — Regulations subject to waiver",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107/subpart-E/section-107.205",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  remoteIdRequirement: {
    id: "ecfr-14-cfr-89-105-remote-id-requirement",
    title: "14 CFR § 89.105 — Remote identification requirement",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-89/subpart-B/section-89.105",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  remoteIdStandard: {
    id: "ecfr-14-cfr-89-110-standard-remote-id",
    title: "14 CFR § 89.110 — Standard Remote ID",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-89/subpart-B/section-89.110",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  remoteIdAlternatives: {
    id: "ecfr-14-cfr-89-115-alternative-remote-id",
    title: "14 CFR § 89.115 — Broadcast modules and FRIAs",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-89/subpart-B/section-89.115",
    sourceEditionOrEffectiveDate: "Current eCFR text checked 2026-12-03",
  },
  remoteIdGuide: {
    id: "faa-remote-identification-of-drones",
    title: "FAA — Remote Identification of Drones",
    authority: "FAA",
    url: "https://www.faa.gov/uas/getting_started/remote_id",
    sourceEditionOrEffectiveDate: "FAA page last updated 2025-03-19",
  },
  nightOperations: {
    id: "ecfr-14-cfr-107-29-night-operations",
    title: "14 CFR § 107.29 — Operation at night",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/section-107.29",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  nightVisionGuidance: {
    id: "faa-phak-17-aeromedical-factors",
    title: "FAA PHAK Chapter 17 — Aeromedical factors",
    authority: "FAA",
    url: "https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/phak/chapter-17-aeromedical-factors",
    sourceEditionOrEffectiveDate: "FAA-H-8083-25C, Chapter 17; checked 2026-12-03",
  },
  aimClassC: {
    id: "faa-aim-3-2-4-class-c-airspace",
    title: "FAA AIM 3-2-4 — Class C airspace",
    authority: "FAA",
    url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap3_section_2.html",
    sourceEditionOrEffectiveDate: "Current AIM checked 2026-12-03",
  },
  aimMilitaryRoutes: {
    id: "faa-aim-3-5-2-military-training-routes",
    title: "FAA AIM 3-5-2 — Military training routes",
    authority: "FAA",
    url: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap3_section_5.html",
    sourceEditionOrEffectiveDate: "Current AIM checked 2026-12-03",
  },
  controlledAirspace: {
    id: "ecfr-14-cfr-107-41-controlled-airspace",
    title: "14 CFR § 107.41 — Operation in certain airspace",
    authority: "eCFR",
    url: "https://www.ecfr.gov/current/title-14/part-107/section-107.41",
    sourceEditionOrEffectiveDate: ECFR_TITLE_14_EDITION,
  },
  classEAirspaceDesignations: {
    id: "faa-order-jo-7400-2-class-e-designations",
    title: "FAA Order 7400.2, Chapter 14 § 1 — Designation of airspace classes",
    authority: "FAA",
    url: "https://www.faa.gov/air_traffic/publications/atpubs/pham_html/chap14_section_1.html",
    sourceEditionOrEffectiveDate: "Current FAA order checked 2026-12-03",
  },
  chartUsersGuideIndex: {
    id: "faa-aeronautical-chart-users-guide-index",
    title: "FAA — Aeronautical Chart User's Guide current-edition page",
    authority: "FAA",
    url: "https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/aero_guide/",
    sourceEditionOrEffectiveDate: "FAA page modified 2026-07-09",
  },
  chartUsersGuide: {
    id: "faa-aeronautical-chart-users-guide-2026-07-09",
    title: "FAA — Aeronautical Chart User's Guide",
    authority: "FAA",
    url: "https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf",
    sourceEditionOrEffectiveDate:
      "Aeronautical Chart User's Guide effective 2026-07-09",
  },
  acsIndex: {
    id: "faa-airman-certification-standards-index",
    title: "FAA — Airman Certification Standards",
    authority: "FAA",
    url: "https://www.faa.gov/training_testing/testing/acs",
    sourceEditionOrEffectiveDate: "FAA index last updated 2025-11-19",
  },
  uagApplicantBulletin: {
    id: "psi-uag-applicant-information-bulletin-2025-09-29",
    title: "PSI — UAG Applicant Information Bulletin, page 4",
    authority: "FAA testing provider",
    url: "https://media.psiexams.com/faa/UAG_Information_Bulletin.pdf#page=4",
    sourceEditionOrEffectiveDate: "Effective 2025-09-29; checked 2026-12-03",
  },
  faaUagBlueprintAdvisory: {
    id: "faa-atca-2025-08-uag-test-blueprint",
    title: "FAA — August 2025 Airman Testing Community Advisory, page 3",
    authority: "FAA",
    url: "https://www.faa.gov/training_testing/testing/community_advisory_August_2025.pdf#page=3",
    sourceEditionOrEffectiveDate: "August 2025; UAG blueprint effective 2025-09-29",
  },
  faaUagFiguresAdvisory: {
    id: "faa-atca-2026-11-uag-test-figures",
    title: "FAA — November 2026 Airman Testing Community Advisory, page 6",
    authority: "FAA",
    url: "https://www.faa.gov/training_testing/testing/November_2026_Special_Edition_ATCA.pdf#page=6",
    sourceEditionOrEffectiveDate: "November 2026; new UAG figures effective 2026-10-26",
  },
  uasAcs: {
    id: "faa-s-acs-10b-small-uas",
    title: "FAA-S-ACS-10B — Remote Pilot Small Unmanned Aircraft Systems ACS",
    authority: "FAA",
    url: "https://www.faa.gov/sites/faa.gov/files/training_testing/testing/acs/uas_acs.pdf",
    sourceEditionOrEffectiveDate: "FAA-S-ACS-10B, effective 2021-04-06",
  },
} as const satisfies Record<string, RegulatorySource>;

export const GOVERNED_FACTS = {
  operatingLimitations: {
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
  },
  inFlightEmergency: {
    deviation: "In an in-flight emergency requiring immediate action, the remote PIC may deviate from a Part 107 rule only as far as needed to handle the emergency.",
    report: "After a deviation under § 107.21, send a written report of the deviation to the FAA Administrator upon request.",
  },
  loadingPerformance: {
    balance: "Check loaded weight and center of gravity against the manufacturer's limits. Before flight, verify that any payload is secure and does not adversely affect flight characteristics or controllability.",
    fixedWingTurn: "In a coordinated, level 60° banked turn, a fixed-wing aircraft carries 2 G, and its stall speed is about 41% higher than at 1 G.",
  },
  preflightAndPayload: {
    controlLinks: "Before takeoff, verify that every control link between the ground control station and the aircraft works properly.",
    availablePower: "For a powered aircraft, confirm the system has enough available power for the entire planned operating time.",
    securePayload: "Confirm that everything the aircraft carries or has attached is secure and leaves its flight characteristics and controllability unimpaired.",
    hazardousMaterial: "Part 107 prohibits carrying hazardous material as defined by 49 CFR § 171.8. Section 107.36 is outside the § 107.205 waiver list. A separate FAA exemption may apply to eligible operations.",
    agriculturalDispensing: "Civil drone dispensing covered by § 137.3 generally requires a Part 137 agricultural aircraft operator certificate and any applicable FAA exemptions and authorizations.",
  },
  airportRadioAndTraffic: {
    monitoring: "CTAF is an additional source of traffic information. A quiet frequency does not mean the pattern is clear. Scan visually for aircraft, including those that make no radio calls.",
    transmission: "Routine ground transmissions on aviation VHF require applicable FCC station authority. A Part 107 certificate or FAA airspace authorization alone does not provide that authority.",
    trafficAvoidance: "Yield to other aircraft and stay well clear of approach and departure paths. Avoid interfering with operations or traffic patterns at airports, heliports, and seaplane bases, even in Class G.",
  },
  safeOperation: {
    damagedPropeller: "Keep the drone grounded until a compatible replacement is verified and installed and the preflight check confirms the aircraft is safe to fly.",
    propellerCompatibility: "Use the aircraft manufacturer’s maintenance instructions when available. Matching diameter and pitch or passing a hover check alone does not establish compatibility.",
  },
  registration: {
    requiredForPart107: true,
    validityYears: 3,
    registrationIsPerAircraft: true,
    marking: "Display the registration identifier legibly on an external surface of the aircraft and affix it so it stays in place throughout each operation. A mark inside an enclosed battery compartment does not meet § 48.205.",
    recreationalWeightExceptionAppliesToPart107: false,
  },
  certificateAndWaivers: {
    inspection: "Carry your remote pilot certificate and identification within reach when exercising certificate privileges. Present them on request to the FAA Administrator, an authorized NTSB or TSA representative, or any federal, state, or local law enforcement officer.",
    faaInspection: "Make required documents, records, or reports available to the FAA on request. The owner, operator, and flight crew must allow the FAA to test or inspect the small UAS and applicable crew to verify compliance.",
    addressChange: "If your permanent mailing address changes, notify the FAA within 30 days to keep exercising certificate privileges. After 30 days you may not exercise those privileges until you notify the FAA.",
    waiverPolicy: "A waiver request must describe the proposed operation and justify how it can be conducted safely. If approved, follow the exact deviations, conditions, and limitations listed in the waiver.",
    waiverLimits: "Only provisions listed in § 107.205 qualify for a Part 107 waiver. The FAA cannot waive § 107.25 or § 107.31 to allow carriage of another person's property for compensation or hire. The hazardous-material prohibition (§ 107.36) and night knowledge requirement (§ 107.29(a)(1)) are outside the waiver list.",
  },
  nightOperations: {
    knowledgeRequirement: "For night operations, the remote PIC must have completed an applicable initial knowledge test or training under § 107.65 after April 6, 2021.",
    lightingRequirement: "Lighted anti-collision lighting visible for at least 3 statute miles, with a flash rate sufficient to avoid a collision",
    lightingUse: "The same lighting rule applies during civil twilight. The remote PIC may reduce the intensity for safety but may not turn the lights off.",
    twilightPeriod: "Outside Alaska, the civil twilight lighting rule applies for the 30 minutes before official sunrise and the 30 minutes after official sunset. In Alaska, use the Air Almanac definition.",
  },
  nightVision: {
    darkAdaptation: "Cones detect detail and color in brighter conditions and adapt faster than rods. Rods are more sensitive in dim light and take about 30 minutes to fully adapt. A bright phone, controller screen, or headlight can quickly degrade that adaptation.",
    offCenterViewing: "The center of your vision relies on cones, creating a night blind spot for dim objects. Use short, overlapping scans and look slightly off-center to detect a dim aircraft with your peripheral vision.",
  },
  alcoholDrugRestrictions: {
    lookbackHours: 8,
    prohibitedConcentrationAtOrAbove: 0.04,
    drugScenarioAnswer:
      "No — the drug is affecting their faculties contrary to safety",
  },
  recency: {
    certificateExpires: false,
    periodCalendarMonths: 24,
    initialKnowledgeTestQualifies: true,
    part61InitialCourseCode: "ALC-451",
    allPart107CourseCode: "ALC-677",
    currentPart61CourseCode: "ALC-515",
    minimumCertificateAge: 16,
    retestWaitCalendarDays: 14,
    passingReportValidityCalendarMonths: 24,
    currentPart61Eligibility:
      "Part 107 pilots who hold a Part 61 pilot certificate other than a student pilot certificate and have a current flight review",
  },
  operationsOverPeople: {
    category1MaxWeightPoundsInclusive: 0.55,
    category2InjuryThresholdFootPounds: 11,
    category3InjuryThresholdFootPounds: 25,
    generalRule: "Under § 107.39, the person must directly participate, be under a covered structure or inside a stationary vehicle that provides reasonable protection from a falling drone, or the flight must meet an applicable Subpart D category.",
    assemblyRemoteId: "Sustained flight over an open-air assembly requires Standard Remote ID (§ 89.110) or a compliant broadcast module (§ 89.115(a)).",
    assemblyFriaLimit: "Flying without Remote ID equipment in a FRIA does not meet the broadcast requirement for sustained flight over an open-air assembly under Categories 1, 2, or 4.",
    movingVehicleCategories1To3: "For Categories 1–3, meet the category rules and either keep the drone within or over a closed or restricted-access site throughout the operation with all moving-vehicle occupants there on notice of possible overflight, or avoid sustained flight over moving vehicles.",
    movingVehicleCategory4: "For Category 4, the aircraft needs a Part 21 airworthiness certificate. Follow the approved Flight Manual or FAA operating limitations, which must not prohibit flight over people in moving vehicles.",
    operatingFromVehicle: "Under § 107.25, the standard rule allows piloting from a moving land or water vehicle only over a sparsely populated area and only when the drone is not carrying another person’s property for compensation or hire. Piloting from a moving aircraft requires a waiver. The FAA cannot waive § 107.25 to authorize that paid carriage.",
  },
  remoteId: {
    registration: "Register every drone flown under Part 107, regardless of weight, and meet the applicable Remote ID requirements.",
    compliancePaths: "Use Standard Remote ID, a compliant broadcast module, or fly without Remote ID equipment in an FAA-Recognized Identification Area (FRIA) under its rules.",
    standard: "Built-in Standard Remote ID broadcasts information about the drone and the control station.",
    module: "A compliant broadcast module sends the drone’s identification, position, and takeoff location. The person at the controls must be able to see the drone throughout the operation.",
    fria: "When flying without Remote ID equipment, both the drone and the person at the controls stay within the FRIA throughout the operation. The person at the controls must be able to see the drone at all times.",
    broadcastLoss: "If the required Remote ID broadcast stops in flight, the person at the controls must land as soon as practicable.",
  },
  airspaceWeather: {
    authorizationClasses: [
      "Class B",
      "Class C",
      "Class D",
      "Class E airport surface areas",
    ],
    authorizationSummary:
      "FAA authorization is required before Part 107 operations in Class B, C, or D airspace, or within the lateral boundaries of the Class E surface area designated for an airport (Class E2).",
    dashedMagentaGuidance:
      "A dashed magenta boundary can also depict a Class E extension area, so the symbol alone does not establish an authorization requirement; verify the applicable airspace and UAS Facility Map.",
    minimumVisibilitySm: 3,
    cloudClearanceBelowFeet: 500,
    cloudClearanceHorizontalFeet: 2_000,
    classCCore: "5 NM radius, surface to 4,000 ft above airport elevation",
    classCShelf: "10 NM radius, typically 1,200 to 4,000 ft above airport elevation",
    militaryRouteNumbers: "Four digits mean no segment above 1,500 ft AGL. Three digits mean at least one segment above 1,500 ft AGL.",
    openCircleAirport: "Public-use airport with a soft-surfaced runway or a hard-surfaced runway shorter than 1,500 ft",
    maximumElevationFigure: "A sectional’s MEF is the highest known terrain or obstacle in a quadrangle with charting allowances, shown in hundreds of feet MSL. The FAA normally adds 100 ft for source error. In the terrain-based calculation it adds 200 ft for uncharted obstacles, then rounds up to the next 100 ft.",
    chartSymbols: {
      solidBlue: "Class B airspace",
      solidMagenta: "Class C airspace",
      dashedBlue: "Class D airspace",
      dashedMagenta: "Class E airspace beginning at the surface",
      blueAirport: "Towered airport",
      magentaAirport: "Non-towered airport",
    },
  },
  acsWeighting: {
    edition: "PSI UAG Applicant Information Bulletin",
    effectiveDate: "2025-09-29",
    scoredQuestions: 60,
    validationQuestions: 5,
    testingTimeMinutes: 120,
    minimumKnowledgeTestAge: 14,
    percentages: {
      regulations: 48,
      airspace: 20,
      weather: 5,
      loadingPerformance: 2,
      operations: 25,
    },
  },
} as const;

export const PROPELLER_REPLACEMENT_QUESTION_ID = "exam-maint-1";
export const PROPELLER_REPLACEMENT_ANSWER =
  "Keep the drone grounded until a compatible replacement is verified and installed and preflight checks are complete";

export const SMALL_UAS_WEIGHT_SUMMARY =
  "Less than 55 lb on takeoff, including everything on board or otherwise attached";

export const STANDARD_ALTITUDE_LIMIT_SUMMARY =
  "400 ft AGL; the structure allowance requires remaining within a 400-ft radius and no more than 400 ft above the structure's immediate uppermost limit";

export const STANDARD_SPEED_LIMIT_SUMMARY = "100 mph (87 knots)";

const { safetyEventReportDays, propertyDamageThresholdExclusiveDollars } = GOVERNED_FACTS.operatingLimitations;

export const SAFETY_EVENT_REPORTING_SUMMARY =
  `Report within ${safetyEventReportDays} calendar days after serious injury, any loss of consciousness, or qualifying damage to property other than the small unmanned aircraft. Property damage is exempt when repair costs (materials and labor) are $${propertyDamageThresholdExclusiveDollars} or less, or when the fair market value is $${propertyDamageThresholdExclusiveDollars} or less in the event of total loss.`;

export const TYPICAL_CLASS_C_CORE = GOVERNED_FACTS.airspaceWeather.classCCore;
export const TYPICAL_CLASS_C_SHELF = GOVERNED_FACTS.airspaceWeather.classCShelf;
export const MTR_NUMBERING_SUMMARY = GOVERNED_FACTS.airspaceWeather.militaryRouteNumbers;
export const OPEN_CIRCLE_AIRPORT_SYMBOL = GOVERNED_FACTS.airspaceWeather.openCircleAirport;
export const MAXIMUM_ELEVATION_FIGURE_SUMMARY = GOVERNED_FACTS.airspaceWeather.maximumElevationFigure;

export const VLOS_ABILITY_REQUIREMENT =
  "The remote PIC, person at the controls, and any visual observer must all be able to see the aircraft throughout flight with unaided vision except for corrective lenses.";
export const VLOS_WHO_MAINTAINS_IT =
  "Throughout flight, the remote PIC and person at the controls, or a visual observer, must exercise that ability.";

export const UAG_QUESTION_COUNT_SUMMARY = `${GOVERNED_FACTS.acsWeighting.scoredQuestions} scored multiple-choice questions plus ${GOVERNED_FACTS.acsWeighting.validationQuestions} unscored validation questions`;

export const UAG_AGE_SUMMARY = `The minimum age is ${GOVERNED_FACTS.acsWeighting.minimumKnowledgeTestAge} for the UAG knowledge test and ${GOVERNED_FACTS.recency.minimumCertificateAge} for Remote Pilot Certificate eligibility.`;
export const REMOTE_PILOT_RECENCY_SUMMARY = `The Remote Pilot Certificate does not expire. To act as remote PIC, you must have a qualifying initial knowledge test, initial training, or recurrent training within the previous ${GOVERNED_FACTS.recency.periodCalendarMonths} calendar months under § 107.65.`;
export const REMOTE_PILOT_RECURRENT_COURSES = `The FAA offers two free online courses. ${GOVERNED_FACTS.recency.allPart107CourseCode} is available to all Part 107 remote pilots. ${GOVERNED_FACTS.recency.currentPart61CourseCode} is an option for ${GOVERNED_FACTS.recency.currentPart61Eligibility}.`;
export const UAG_RETEST_SUMMARY = `Wait at least ${GOVERNED_FACTS.recency.retestWaitCalendarDays} calendar days after failing before reapplying. Present the failed Airman Knowledge Test Report to the testing center before retesting. The FAA does not require an instructor endorsement.`;
export const UAG_PASSING_REPORT_SUMMARY = `A passing UAG test report is valid for ${GOVERNED_FACTS.recency.passingReportValidityCalendarMonths} calendar months for the certificate application.`;

export const NIGHT_TRAINING_REQUIREMENT = GOVERNED_FACTS.nightOperations.knowledgeRequirement;
export const NIGHT_LIGHTING_REQUIREMENT = GOVERNED_FACTS.nightOperations.lightingRequirement;
export const NIGHT_LIGHTING_SUMMARY =
  `${NIGHT_LIGHTING_REQUIREMENT}. ${GOVERNED_FACTS.nightOperations.lightingUse} ${GOVERNED_FACTS.nightOperations.twilightPeriod}`;

export const ALCOHOL_DRUG_SUMMARY =
  "No alcohol within 8 hours before flight. No operation while under the influence, while using a drug that affects faculties contrary to safety, or with an alcohol concentration of 0.04 or greater in blood or breath.";

export const NON_CEILING_CLOUD_CLEARANCE_REMINDER =
  "No ceiling — cloud clearance still applies";

export const OPERATIONS_OVER_PEOPLE_SUMMARIES = [
  {
    id: "category-1",
    category: "Category 1",
    rule: `0.55 lb or less on takeoff and throughout the operation, including attachments; no exposed rotating parts that would lacerate skin. ${GOVERNED_FACTS.operationsOverPeople.assemblyRemoteId}`,
  },
  {
    id: "category-2",
    category: "Category 2",
    rule: `Must not cause injury equivalent to or greater than a rigid-object impact transferring 11 foot-pounds; no exposed lacerating rotating parts or safety defect; FAA-accepted declaration, label, and instructions required. ${GOVERNED_FACTS.operationsOverPeople.assemblyRemoteId}`,
  },
  {
    id: "category-3",
    category: "Category 3",
    rule: "Must not cause injury equivalent to or greater than a rigid-object impact transferring 25 foot-pounds; no exposed lacerating rotating parts or safety defect; FAA-accepted declaration, label, and instructions required. No open-air assemblies; closed/restricted-access site where everyone is on notice, or no sustained flight over unprotected nonparticipants.",
  },
  {
    id: "category-4",
    category: "Category 4",
    rule: `Part 21 airworthiness certificate; follow approved operating limitations and maintenance requirements. ${GOVERNED_FACTS.operationsOverPeople.assemblyRemoteId}`,
  },
] as const;

export function maximumStandardAglBelowCloudBase(cloudBaseAglFeet: number) {
  if (!Number.isFinite(cloudBaseAglFeet) || cloudBaseAglFeet < 0) {
    throw new RangeError("Cloud-base altitude must be a nonnegative finite number");
  }

  const clearanceLimitedAltitude =
    cloudBaseAglFeet - GOVERNED_FACTS.airspaceWeather.cloudClearanceBelowFeet;
  if (clearanceLimitedAltitude < 0) return null;
  return Math.min(
    GOVERNED_FACTS.operatingLimitations.standardMaxAltitudeAglFeet,
    clearanceLimitedAltitude,
  );
}

export function describeCloudCeilingLimit(cloudBaseAglFeet: number) {
  const maximumAltitude = maximumStandardAglBelowCloudBase(cloudBaseAglFeet);
  if (maximumAltitude === null) {
    return `A cloud base at ${cloudBaseAglFeet} ft AGL does not leave the required ${GOVERNED_FACTS.airspaceWeather.cloudClearanceBelowFeet}-ft vertical clearance above the surface.`;
  }

  return `A cloud base at ${cloudBaseAglFeet} ft AGL limits the standard operation to ${maximumAltitude} ft AGL to remain ${GOVERNED_FACTS.airspaceWeather.cloudClearanceBelowFeet} ft below; the ${GOVERNED_FACTS.operatingLimitations.standardMaxAltitudeAglFeet}-ft AGL ceiling does not override cloud clearance.`;
}

const CONTENT_OWNER_ROLE = "FAA 107 course content maintainer";
const INDEPENDENT_REVIEWER_ROLE = "Independent FAA regulatory content reviewer";
export const REGULATORY_SOURCE_REGISTRY: readonly RegulatorySourceRecord[] = [
  {
    id: "part-107-operating-limitations",
    topic: "part-107-operating-limitations",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-02",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: [
        "Any amendment to 14 CFR §§ 1.1, 107.9, 107.37, or 107.51",
        "Any FAA notice changing standard operating limitations",
      ],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.smallUasDefinition,
      OFFICIAL_REGULATORY_SOURCES.operatingLimitations,
      OFFICIAL_REGULATORY_SOURCES.rightOfWay,
      OFFICIAL_REGULATORY_SOURCES.safetyEventReporting,
    ],
    factKeys: [
      "operatingLimitations.standardMaxAltitudeAglFeet",
      "operatingLimitations.structureRadiusFeet",
      "operatingLimitations.maxHeightAboveStructureFeet",
      "operatingLimitations.maxGroundspeedMph",
      "operatingLimitations.maxGroundspeedKnots",
      "operatingLimitations.smallUasWeightLimitPoundsExclusive",
      "operatingLimitations.rightOfWaySummary",
      "operatingLimitations.safetyEventReportDays",
      "operatingLimitations.propertyDamageThresholdExclusiveDollars",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 2 limits and Module 11 readiness summary" },
      { path: "lib/questions.ts", notes: "Operating-limit assessment items" },
      { path: "lib/flashcards.ts", notes: "Altitude and groundspeed review cards" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable operating-limit summary" },
      { path: "components/study-plan.tsx", notes: "Day-one numeric memory prompt" },
      { path: "research/regulations.md", notes: "Regulatory research summary" },
    ],
  },
  {
    id: "part-107-in-flight-emergency",
    topic: "in-flight-emergency",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Amendment to § 107.21 or new FAA emergency deviation guidance"],
    },
    sources: [OFFICIAL_REGULATORY_SOURCES.inFlightEmergency],
    factKeys: ["inFlightEmergency.deviation", "inFlightEmergency.report"],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 7 emergency procedures" },
      { path: "lib/questions.ts", notes: "Emergency authority and reporting questions" },
      { path: "lib/flashcards.ts", notes: "Emergency deviation review card" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable emergency rule summary" },
    ],
  },
  {
    id: "faa-uas-loading-performance",
    topic: "loading-performance",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Changes to FAA ACS Area IV, FAA loading guidance, or § 107.49(e)"],
    },
    sources: [OFFICIAL_REGULATORY_SOURCES.uasAcs, OFFICIAL_REGULATORY_SOURCES.loadingStudyGuide, OFFICIAL_REGULATORY_SOURCES.preflightPayload],
    factKeys: ["loadingPerformance.balance", "loadingPerformance.fixedWingTurn"],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 7 loading and aircraft performance lesson" },
      { path: "lib/questions.ts", notes: "Performance-data and fixed-wing turn questions" },
      { path: "lib/flashcards.ts", notes: "Weight and balance review card" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable loading and performance review" },
    ],
  },
  {
    id: "part-107-preflight-and-payload",
    topic: "preflight-and-payload",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Changes to §§ 107.36, 107.49, 137.3, 137.11, 49 CFR § 171.8, or FAA guidance on Part 137 drone operations"],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.preflightPayload,
      OFFICIAL_REGULATORY_SOURCES.hazardousMaterialCarriage,
      OFFICIAL_REGULATORY_SOURCES.hazardousMaterialDefinition,
      OFFICIAL_REGULATORY_SOURCES.agriculturalOperationsDefinition,
      OFFICIAL_REGULATORY_SOURCES.agriculturalOperatorCertificate,
      OFFICIAL_REGULATORY_SOURCES.faaAgriculturalDispensing,
    ],
    factKeys: [
      "preflightAndPayload.controlLinks",
      "preflightAndPayload.availablePower",
      "preflightAndPayload.securePayload",
      "preflightAndPayload.hazardousMaterial",
      "preflightAndPayload.agriculturalDispensing",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 7 preflight and Module 13 payload rules" },
      { path: "lib/questions.ts", notes: "Module 7 quiz and payload exam scenarios" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable preflight and payload review" },
    ],
  },
  {
    id: "part-107-airport-radio-and-traffic",
    topic: "airport-radio-and-traffic",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Changes to §§ 107.37, 107.41, 107.43, FCC Part 87 station rules, or FAA airport advisory guidance"],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.rightOfWay,
      OFFICIAL_REGULATORY_SOURCES.controlledAirspace,
      OFFICIAL_REGULATORY_SOURCES.airportTrafficInterference,
      OFFICIAL_REGULATORY_SOURCES.aviationStationLicense,
      OFFICIAL_REGULATORY_SOURCES.airportAdvisoryPractices,
      OFFICIAL_REGULATORY_SOURCES.faaFlyingNearAirports,
    ],
    factKeys: [
      "airportRadioAndTraffic.monitoring",
      "airportRadioAndTraffic.transmission",
      "airportRadioAndTraffic.trafficAvoidance",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 5 airport operations, radio use, and preflight assessment" },
      { path: "lib/questions.ts", notes: "Airport communications, traffic hazards, and quiet-CTAF scenario" },
      { path: "lib/flashcards.ts", notes: "CTAF and airport radio review cards" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable airport radio and traffic review" },
    ],
  },
  {
    id: "part-107-condition-for-safe-operation",
    topic: "condition-for-safe-operation",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Changes to § 107.15 or FAA small UAS maintenance and inspection guidance"],
    },
    sources: [OFFICIAL_REGULATORY_SOURCES.conditionForSafeOperation, OFFICIAL_REGULATORY_SOURCES.faaMaintenanceGuidance],
    factKeys: ["safeOperation.damagedPropeller", "safeOperation.propellerCompatibility"],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 10 inspection and replacement guidance" },
      { path: "lib/questions.ts", notes: "Damaged-propeller quiz and exam answers" },
      { path: "lib/flashcards.ts", notes: "Damaged-propeller flashcard" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable preflight review" },
      { path: "app/exam/results/page.tsx", notes: "Correction on older completed propeller reviews" },
    ],
  },
  {
    id: "part-107-registration",
    topic: "registration",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: [
        "FAA DroneZone registration fee, term, eligibility, or category changes",
        "Any amendment to registration rules applicable to Part 107 aircraft",
      ],
    },
    sources: [OFFICIAL_REGULATORY_SOURCES.registration, OFFICIAL_REGULATORY_SOURCES.registrationMarking],
    factKeys: [
      "registration.requiredForPart107",
      "registration.marking",
      "registration.validityYears",
      "registration.registrationIsPerAircraft",
      "registration.recreationalWeightExceptionAppliesToPart107",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 2 registration lesson" },
      { path: "lib/questions.ts", notes: "Registration assessment items" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable registration statement" },
      { path: "research/regulations.md", notes: "Regulatory research summary" },
    ],
  },
  {
    id: "part-107-certificate-and-waiver-duties",
    topic: "certificate-and-waiver-duties",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Amendments to §§ 107.7, 107.77, 107.200, or 107.205"],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.certificateInspection,
      OFFICIAL_REGULATORY_SOURCES.certificateAddressChange,
      OFFICIAL_REGULATORY_SOURCES.waiverPolicy,
      OFFICIAL_REGULATORY_SOURCES.waiverEligibility,
    ],
    factKeys: [
      "certificateAndWaivers.inspection",
      "certificateAndWaivers.faaInspection",
      "certificateAndWaivers.addressChange",
      "certificateAndWaivers.waiverPolicy",
      "certificateAndWaivers.waiverLimits",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 2 certification and waivers instruction" },
      { path: "lib/questions.ts", notes: "Certificate, address change, and waiver scenario questions" },
      { path: "lib/cram-sheet-data.ts", notes: "Certificate and waiver rule summaries" },
    ],
  },
  {
    id: "part-107-alcohol-drug-restrictions",
    topic: "alcohol-drug-restrictions",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: [
        "Any amendment to 14 CFR §§ 107.27 or 91.17",
        "Any FAA guidance changing how these independent prohibitions are taught",
      ],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.part107AlcoholDrugIncorporation,
      OFFICIAL_REGULATORY_SOURCES.alcoholDrugProhibitions,
    ],
    factKeys: [
      "alcoholDrugRestrictions.lookbackHours",
      "alcoholDrugRestrictions.prohibitedConcentrationAtOrAbove",
      "alcoholDrugRestrictions.drugScenarioAnswer",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Modules 2 and 9 crew-fitness instruction" },
      { path: "lib/questions.ts", notes: "Alcohol and medication scenarios" },
      { path: "lib/flashcards.ts", notes: "Alcohol/drug rule flashcard" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable alcohol/drug summary" },
      { path: "components/study-plan.tsx", notes: "Day-one numeric memory prompt" },
      { path: "research/regulations.md", notes: "Regulatory research summary" },
    ],
  },
  {
    id: "part-107-recency-certificate-terminology",
    topic: "recurrent-training-certificate-terminology",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: [
        "Any amendment to 14 CFR §§ 107.61, 107.63, 107.65, or 107.71",
        "FAA course-code, eligibility-path, testing, or certificate-status guidance changes",
      ],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.remotePilotEligibility,
      OFFICIAL_REGULATORY_SOURCES.remotePilotIssuance,
      OFFICIAL_REGULATORY_SOURCES.aeronauticalKnowledgeRecency,
      OFFICIAL_REGULATORY_SOURCES.knowledgeTestRetesting,
      OFFICIAL_REGULATORY_SOURCES.uagTestingMatrix,
      OFFICIAL_REGULATORY_SOURCES.knowledgeTestingOrder,
      OFFICIAL_REGULATORY_SOURCES.recencyCalendarExample,
      OFFICIAL_REGULATORY_SOURCES.remotePilotCertification,
      OFFICIAL_REGULATORY_SOURCES.remotePilotCertificateExpiration,
    ],
    factKeys: [
      "recency.certificateExpires",
      "recency.periodCalendarMonths",
      "recency.initialKnowledgeTestQualifies",
      "recency.part61InitialCourseCode",
      "recency.allPart107CourseCode",
      "recency.currentPart61CourseCode",
      "recency.minimumCertificateAge",
      "recency.retestWaitCalendarDays",
      "recency.passingReportValidityCalendarMonths",
      "recency.currentPart61Eligibility",
      "acsWeighting.minimumKnowledgeTestAge",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 1 certification, recency, and retesting lessons" },
      { path: "lib/questions.ts", notes: "Module 1 quiz and exam scenarios" },
      { path: "lib/flashcards.ts", notes: "Eligibility, recency, and retest review cards" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable exam and recency terminology" },
      { path: "research/regulations.md", notes: "Regulatory research summary" },
    ],
  },
  {
    id: "part-107-operations-over-people",
    topic: "operations-over-people",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: [
        "Any amendment to 14 CFR §§ 107.25, 107.39, 107.205, or Part 107 Subpart D",
        "Any FAA declaration-of-compliance, category, Remote ID, or open-air-assembly guidance change",
      ],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.operationsOverPeopleCategory1,
      OFFICIAL_REGULATORY_SOURCES.operationsOverPeopleCategory2Operating,
      OFFICIAL_REGULATORY_SOURCES.operationsOverPeopleCategory2,
      OFFICIAL_REGULATORY_SOURCES.operationsOverPeopleCategory3Operating,
      OFFICIAL_REGULATORY_SOURCES.operationsOverPeopleCategory3,
      OFFICIAL_REGULATORY_SOURCES.operationsOverPeopleCategory4,
      OFFICIAL_REGULATORY_SOURCES.operationsOverPeople,
      OFFICIAL_REGULATORY_SOURCES.overHumanBeings,
      OFFICIAL_REGULATORY_SOURCES.movingVehicleOperations,
      OFFICIAL_REGULATORY_SOURCES.operatingFromMovingVehicles,
      OFFICIAL_REGULATORY_SOURCES.waiverEligibility,
    ],
    factKeys: [
      "operationsOverPeople.category1MaxWeightPoundsInclusive",
      "operationsOverPeople.category2InjuryThresholdFootPounds",
      "operationsOverPeople.category3InjuryThresholdFootPounds",
      "operationsOverPeople.generalRule",
      "operationsOverPeople.assemblyRemoteId",
      "operationsOverPeople.assemblyFriaLimit",
      "operationsOverPeople.movingVehicleCategories1To3",
      "operationsOverPeople.movingVehicleCategory4",
      "operationsOverPeople.operatingFromVehicle",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 2 category table and moving-vehicle lesson" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable category and moving-vehicle summary" },
      { path: "lib/questions.ts", notes: "Moving-vehicle scenarios and answer explanations" },
      { path: "lib/flashcards.ts", notes: "Moving-vehicle review card" },
    ],
  },
  {
    id: "faa-part-89-remote-identification",
    topic: "remote-id",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Changes to Part 89, FAA Remote ID guidance, or Part 107 registration requirements"],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.remoteIdRequirement,
      OFFICIAL_REGULATORY_SOURCES.remoteIdStandard,
      OFFICIAL_REGULATORY_SOURCES.remoteIdAlternatives,
      OFFICIAL_REGULATORY_SOURCES.remoteIdGuide,
      OFFICIAL_REGULATORY_SOURCES.registration,
    ],
    factKeys: [
      "remoteId.registration",
      "remoteId.compliancePaths",
      "remoteId.standard",
      "remoteId.module",
      "remoteId.fria",
      "remoteId.broadcastLoss",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Module 2 Remote ID lesson" },
      { path: "lib/questions.ts", notes: "Registration, visual contact, and broadcast failure scenarios" },
      { path: "lib/flashcards.ts", notes: "Remote ID compliance and visual contact review cards" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable Part 107 and Remote ID summary" },
    ],
  },
  {
    id: "part-107-airspace-weather-minimums",
    topic: "airspace-weather-minimums",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly, at each chart-guide edition, and before each curriculum release",
      events: [
        "Any amendment to 14 CFR §§ 107.41 or 107.51",
        "A revision or change to FAA Order 7400.2 Class E designation criteria",
        "A new FAA Aeronautical Chart User's Guide edition or changes to AIM 3-2-4 or 3-5-2",
      ],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.controlledAirspace,
      OFFICIAL_REGULATORY_SOURCES.classEAirspaceDesignations,
      OFFICIAL_REGULATORY_SOURCES.operatingLimitations,
      OFFICIAL_REGULATORY_SOURCES.chartUsersGuideIndex,
      OFFICIAL_REGULATORY_SOURCES.chartUsersGuide,
      OFFICIAL_REGULATORY_SOURCES.aimClassC,
      OFFICIAL_REGULATORY_SOURCES.aimMilitaryRoutes,
    ],
    factKeys: [
      "airspaceWeather.authorizationClasses",
      "airspaceWeather.authorizationSummary",
      "airspaceWeather.dashedMagentaGuidance",
      "airspaceWeather.minimumVisibilitySm",
      "airspaceWeather.cloudClearanceBelowFeet",
      "airspaceWeather.cloudClearanceHorizontalFeet",
      "airspaceWeather.classCCore",
      "airspaceWeather.classCShelf",
      "airspaceWeather.militaryRouteNumbers",
      "airspaceWeather.openCircleAirport",
      "airspaceWeather.maximumElevationFigure",
      "airspaceWeather.chartSymbols",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Airspace, chart, and weather lessons" },
      { path: "lib/questions.ts", notes: "Airspace symbol and weather assessment items" },
      { path: "lib/flashcards.ts", notes: "Airspace and weather review cards" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable airspace and weather tables" },
      { path: "components/study-plan.tsx", notes: "Study-plan weather-minimum reminder" },
      { path: "research/regulations.md", notes: "Regulatory research summary" },
    ],
  },
  {
    id: "part-107-night-operations-and-vision",
    topic: "night-operations-and-vision",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each curriculum release",
      events: ["Changes to §§ 107.29 or 107.65, or FAA aeromedical night-vision guidance"],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.nightOperations,
      OFFICIAL_REGULATORY_SOURCES.aeronauticalKnowledgeRecency,
      OFFICIAL_REGULATORY_SOURCES.nightVisionGuidance,
    ],
    factKeys: [
      "nightOperations.knowledgeRequirement",
      "nightOperations.lightingRequirement",
      "nightOperations.lightingUse",
      "nightOperations.twilightPeriod",
      "nightVision.darkAdaptation",
      "nightVision.offCenterViewing",
    ],
    consumerSurfaces: [
      { path: "lib/course-data.ts", notes: "Night operations and ground-observer vision lessons" },
      { path: "lib/questions.ts", notes: "Night operations and vision scenarios" },
      { path: "lib/flashcards.ts", notes: "Night lighting and knowledge requirements" },
      { path: "lib/cram-sheet-data.ts", notes: "Night and twilight summary" },
    ],
  },
  {
    id: "faa-uas-acs-weighting",
    topic: "faa-acs-weighting",
    ownerRole: CONTENT_OWNER_ROLE,
    reviewerRole: INDEPENDENT_REVIEWER_ROLE,
    lastReviewed: "2026-12-03",
    reviewTrigger: {
      cadence: "Quarterly and before each exam-content release",
      events: [
        "A new FAA UAS ACS edition or revised FAA ACS index entry",
        "A revised UAG Applicant Information Bulletin or FAA testing advisory",
      ],
    },
    sources: [
      OFFICIAL_REGULATORY_SOURCES.acsIndex,
      OFFICIAL_REGULATORY_SOURCES.uasAcs,
      OFFICIAL_REGULATORY_SOURCES.uagApplicantBulletin,
      OFFICIAL_REGULATORY_SOURCES.faaUagBlueprintAdvisory,
      OFFICIAL_REGULATORY_SOURCES.faaUagFiguresAdvisory,
    ],
    factKeys: [
      "acsWeighting.edition",
      "acsWeighting.effectiveDate",
      "acsWeighting.scoredQuestions",
      "acsWeighting.validationQuestions",
      "acsWeighting.testingTimeMinutes",
      "acsWeighting.minimumKnowledgeTestAge",
      "acsWeighting.percentages",
    ],
    consumerSurfaces: [
      { path: "lib/acs-weights.ts", notes: "Canonical display of current UAG percentages" },
      { path: "lib/assessment-engine.ts", notes: "60 scored practice questions allocated by current UAG percentages" },
      { path: "lib/course-data.ts", notes: "Module 11 UAG weighting and format" },
      { path: "lib/questions.ts", notes: "UAG weighting assessment explanation" },
      { path: "lib/flashcards.ts", notes: "UAG weighting flashcard" },
      { path: "lib/cram-sheet-data.ts", notes: "Printable UAG weighting and format" },
      { path: "components/practice-exam.tsx", notes: "Timed-exam count and duration" },
      { path: "components/study-plan.tsx", notes: "Study-tip count and duration" },
      { path: "research/regulations.md", notes: "Regulatory research summary" },
    ],
  },
] as const;
