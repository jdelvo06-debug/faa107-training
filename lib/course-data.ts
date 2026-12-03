import type { Module } from "@/lib/types";
import { UAG_TOPIC_WEIGHTS, FAA_UAS_ACS_SOURCE, UAG_BLUEPRINT_SOURCE } from "@/lib/acs-weights";
import { RIDGWAY_CHART } from "@/lib/question-figures";
import {
  GOVERNED_FACTS,
  MAXIMUM_ELEVATION_FIGURE_SUMMARY,
  MTR_NUMBERING_SUMMARY,
  NIGHT_LIGHTING_SUMMARY,
  NIGHT_TRAINING_REQUIREMENT,
  OFFICIAL_REGULATORY_SOURCES,
  OPEN_CIRCLE_AIRPORT_SYMBOL,
  TYPICAL_CLASS_C_CORE,
  TYPICAL_CLASS_C_SHELF,
  VLOS_ABILITY_REQUIREMENT,
  VLOS_WHO_MAINTAINS_IT,
  NON_CEILING_CLOUD_CLEARANCE_REMINDER,
  OPERATIONS_OVER_PEOPLE_SUMMARIES,
  REMOTE_PILOT_RECENCY_SUMMARY,
  REMOTE_PILOT_RECURRENT_COURSES,
  SAFETY_EVENT_REPORTING_SUMMARY,
  SMALL_UAS_WEIGHT_SUMMARY,
  UAG_AGE_SUMMARY,
  UAG_QUESTION_COUNT_SUMMARY,
  UAG_PASSING_REPORT_SUMMARY,
  UAG_RETEST_SUMMARY,
  describeCloudCeilingLimit,
} from "@/lib/regulatory-sources";

const faaPilotSource = {
  label: "FAA: Become a Certificated Remote Pilot",
  href: "https://www.faa.gov/uas/commercial_operators/become_a_drone_pilot"
};

const faaCommercialSource = {
  label: "FAA: Certificated Remote Pilots",
  href: "https://www.faa.gov/uas/commercial_operators"
};

const faaPeopleSource = {
  label: "FAA: Operations Over People",
  href: "https://www.faa.gov/uas/commercial_operators/operations_over_people"
};

const faaWaiverSource = {
  label: "FAA: Part 107 Waivers",
  href: "https://www.faa.gov/uas/commercial_operators/part_107_waivers"
};

const faaAirspaceSource = {
  label: "FAA: Airspace Classifications",
  href: "https://www.faa.gov/air_traffic/publications/"
};

const airportTrafficSources = [
  OFFICIAL_REGULATORY_SOURCES.faaFlyingNearAirports,
  OFFICIAL_REGULATORY_SOURCES.rightOfWay,
  OFFICIAL_REGULATORY_SOURCES.airportTrafficInterference,
].map(({ title, url }) => ({ label: title, href: url }));

const airportRadioSources = [
  OFFICIAL_REGULATORY_SOURCES.airportAdvisoryPractices,
  OFFICIAL_REGULATORY_SOURCES.aviationStationLicense,
].map(({ title, url }) => ({ label: title, href: url }));

const airportAirspaceSource = {
  label: OFFICIAL_REGULATORY_SOURCES.controlledAirspace.title,
  href: OFFICIAL_REGULATORY_SOURCES.controlledAirspace.url,
};

const maintenanceSources = [
  OFFICIAL_REGULATORY_SOURCES.conditionForSafeOperation,
  OFFICIAL_REGULATORY_SOURCES.faaMaintenanceGuidance,
].map(({ title, url }) => ({ label: title, href: url }));

const faaTfrSource = {
  label: "FAA: Temporary Flight Restrictions",
  href: "https://tfr.faa.gov/"
};

const faaSuasSource = {
  label: "FAA Aeronautical Chart User's Guide",
  href: "https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/aero_guide/"
};

const ecfrOperatingLimitsSource = {
  label: "eCFR: 14 CFR § 107.51 Operating Limitations",
  href: "https://www.ecfr.gov/current/title-14/part-107/section-107.51"
};

const ecfrPart107AlcoholSource = {
  label: "eCFR: 14 CFR § 107.27 Alcohol or Drugs",
  href: "https://www.ecfr.gov/current/title-14/part-107/section-107.27"
};

const ecfrPart91AlcoholSource = {
  label: "eCFR: 14 CFR § 91.17 Alcohol or Drugs",
  href: "https://www.ecfr.gov/current/title-14/part-91/section-91.17"
};

const faaSampleQuestionsSource = {
  label: "FAA: UAG Sample Questions and Testing Supplement Guidance",
  href: "https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/uag_questions.pdf"
};

const aimControlledAirspaceSource = {
  label: "FAA AIM 3-2: Controlled Airspace",
  href: OFFICIAL_REGULATORY_SOURCES.aimClassC.url
};

const aimMilitaryRoutesSource = {
  label: OFFICIAL_REGULATORY_SOURCES.aimMilitaryRoutes.title,
  href: OFFICIAL_REGULATORY_SOURCES.aimMilitaryRoutes.url
};

const faaWeatherHandbookSource = {
  label: "FAA Aviation Weather Handbook (FAA-H-8083-28B)",
  href: "https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28b-aviation-weather-handbook",
};

const graphicalForecastSource = {
  label: "NOAA Aviation Weather Center: Graphical Forecasts for Aviation",
  href: "https://aviationweather.gov/gfa/",
};

const faaAeromedicalSource = {
  label: OFFICIAL_REGULATORY_SOURCES.nightVisionGuidance.title,
  href: OFFICIAL_REGULATORY_SOURCES.nightVisionGuidance.url,
};

const faaDecisionMakingSource = {
  label: "FAA Pilot’s Handbook of Aeronautical Knowledge, Chapter 2: Aeronautical Decision-Making",
  href: "https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/phak/chapter-2-aeronautical-decision-making",
};

const aimRunwayMarkingsSource = {
  label: "FAA AIM 2-3-3: Runway Markings",
  href: "https://www.faa.gov/Air_traffic/publications/atpubs/aim_html/chap2_section_3.html"
};

const ecfrPreflightSource = {
  label: "eCFR: 14 CFR § 107.49 Preflight Requirements",
  href: OFFICIAL_REGULATORY_SOURCES.preflightPayload.url,
};

const ecfrVlosSource = {
  label: "eCFR: 14 CFR § 107.31 Visual Line of Sight",
  href: "https://www.ecfr.gov/current/title-14/part-107/section-107.31"
};

const ecfrNightOpsSource = {
  label: OFFICIAL_REGULATORY_SOURCES.nightOperations.title,
  href: OFFICIAL_REGULATORY_SOURCES.nightOperations.url
};

const moduleBlueprints = [
  {
    id: "1",
    number: 1,
    title: "Welcome & Getting Started",
    description: "The certification path, test format, core terms, and how to use this course.",
    estimatedMinutes: 28,
    topicArea: "Operations",
    slides: [
      {
        id: "m1-1",
        kicker: "Orientation",
        title: "Your Part 107 Flight Plan",
        blocks: [
          {
            type: "paragraph",
            text: "Part 107 is the FAA rule set for most non-recreational small UAS operations. This course is built as a practical study cockpit: short slides, knowledge checks, flashcards, and a timed exam mode."
          },
          {
            type: "bullets",
            items: [
              "Use slides for the main lesson.",
              "Use quizzes to test recall immediately after a module.",
              "Use flashcards for terms, limits, and process steps.",
              "Use the practice exam to build pace and topic awareness."
            ]
          },
          {
            type: "callout",
            title: "How to use this course",
            text: "Start with Module 1 for orientation and exam format. Work through modules in order or jump to weak areas identified by your practice exam results. All 13 modules are fully built."
          }
        ],
        sources: [faaPilotSource],
        takeaway: "Part 107 governs most commercial small UAS flights. Use these modules in any order, but aim to complete all 13 before attempting the practice exam."
      },
      {
        id: "m1-2",
        kicker: "Certificate Basics",
        title: "What Part 107 Means",
        blocks: [
          {
            type: "paragraph",
            text: "A Remote Pilot Certificate shows that you understand the operating rules, safety procedures, and airspace responsibilities required to fly a small UAS under Part 107."
          },
          {
            type: "bullets",
            items: [
              `Small UAS means an unmanned aircraft that is ${SMALL_UAS_WEIGHT_SUMMARY.toLowerCase()}.`,
              "Part 107 covers work, business, public safety, education, and many other non-recreational operations.",
              "Recreational flying has a separate rule path, but Part 107 is the professional credential."
            ]
          },
          {
            type: "callout",
            title: "Keep your knowledge current",
            text: `${REMOTE_PILOT_RECENCY_SUMMARY} ${REMOTE_PILOT_RECURRENT_COURSES}`
          },
          {
            type: "paragraph",
            text: `For example, a remote pilot who completes ${GOVERNED_FACTS.recency.allPart107CourseCode} on June 12, 2026, remains current through June 30, 2028. If they haven’t completed another qualifying event, they cannot act as remote PIC starting July 1, 2028, until they complete the applicable training.`
          }
        ],
        sources: [
          faaPilotSource,
          faaCommercialSource,
          { label: OFFICIAL_REGULATORY_SOURCES.aeronauticalKnowledgeRecency.title, href: OFFICIAL_REGULATORY_SOURCES.aeronauticalKnowledgeRecency.url },
          { label: OFFICIAL_REGULATORY_SOURCES.recencyCalendarExample.title, href: OFFICIAL_REGULATORY_SOURCES.recencyCalendarExample.url }
        ]
      },
      {
        id: "m1-3",
        kicker: "Eligibility",
        title: "Who Can Become a Remote Pilot?",
        blocks: [
          {
            type: "table",
            headers: ["Requirement", "What it means"],
            rows: [
              ["Minimum ages", UAG_AGE_SUMMARY],
              ["Language", "Be able to read, speak, write, and understand English."],
              ["Fitness", "Be in a physical and mental condition to safely fly a drone."],
              ["Knowledge", "Meet the initial knowledge requirement through the UAG test or the eligible Part 61 training path."]
            ]
          },
          {
            type: "callout",
            title: "Initial training for eligible Part 61 pilots",
            text: `If you hold a non-student Part 61 pilot certificate and have a current flight review under § 61.56, you may complete the FAA’s initial online course (${GOVERNED_FACTS.recency.part61InitialCourseCode}) instead of taking the UAG test. You still apply for the Remote Pilot Certificate.`
          }
        ],
        sources: [
          faaPilotSource,
          { label: OFFICIAL_REGULATORY_SOURCES.remotePilotEligibility.title, href: OFFICIAL_REGULATORY_SOURCES.remotePilotEligibility.url },
          { label: OFFICIAL_REGULATORY_SOURCES.remotePilotIssuance.title, href: OFFICIAL_REGULATORY_SOURCES.remotePilotIssuance.url },
          UAG_BLUEPRINT_SOURCE,
          { label: OFFICIAL_REGULATORY_SOURCES.uagTestingMatrix.title, href: OFFICIAL_REGULATORY_SOURCES.uagTestingMatrix.url }
        ]
      },
      {
        id: "m1-4",
        kicker: "Process",
        title: "FTN to Certificate",
        blocks: [
          {
            type: "diagram",
            title: "UAG testing path",
            items: [
              "Create an IACRA profile and get an FAA Tracking Number.",
              "Schedule the UAG knowledge test with an FAA-approved testing center.",
              "Pass the knowledge test.",
              "Complete FAA Form 8710-13 in IACRA.",
              "Complete TSA background processing.",
              "Print the temporary certificate, then wait for the permanent card."
            ]
          },
          {
            type: "callout",
            title: "Bring ID",
            text: "The FAA process points students to an approved testing center and requires a government-issued photo ID at the test appointment."
          }
        ],
        sources: [faaPilotSource]
      },
      {
        id: "m1-5",
        kicker: "Test Format",
        title: "Know the Exam You Are Training For",
        blocks: [
          {
            type: "table",
            headers: ["Exam item", "Value"],
            rows: [
              ["Test code", "UAG - Unmanned Aircraft General - Small"],
              ["Questions", UAG_QUESTION_COUNT_SUMMARY],
              ["Time", `${GOVERNED_FACTS.acsWeighting.testingTimeMinutes} minutes`],
              ["Passing score", "70 percent"],
              ["Minimum correct", "42 of 60"]
            ]
          },
          {
            type: "bullets",
            items: [
              "Train to answer steadily, not just quickly.",
              "Read every answer choice before selecting.",
              "Flag hard questions and return after banking easier points."
            ]
          },
          {
            type: "callout",
            title: "Retesting after a failed UAG",
            text: UAG_RETEST_SUMMARY
          },
          {
            type: "paragraph",
            text: UAG_PASSING_REPORT_SUMMARY
          }
        ],
        sources: [
          UAG_BLUEPRINT_SOURCE,
          { label: OFFICIAL_REGULATORY_SOURCES.uagTestingMatrix.title, href: OFFICIAL_REGULATORY_SOURCES.uagTestingMatrix.url },
          { label: OFFICIAL_REGULATORY_SOURCES.knowledgeTestRetesting.title, href: OFFICIAL_REGULATORY_SOURCES.knowledgeTestRetesting.url },
          { label: OFFICIAL_REGULATORY_SOURCES.knowledgeTestingOrder.title, href: OFFICIAL_REGULATORY_SOURCES.knowledgeTestingOrder.url }
        ]
      },
      {
        id: "m1-6",
        kicker: "ACS Map",
        title: "What the FAA Expects You to Know",
        blocks: [
          {
            type: "bullets",
            items: [
              "Regulations, privileges, limitations, and flight operation.",
              "Airspace classification, operating requirements, and restrictions.",
              "Weather sources and weather effects on performance.",
              "Loading, performance, emergency procedures, and maintenance.",
              "Crew resource management, radio communication, physiology, and airport operations."
            ]
          },
          {
            type: "callout",
            title: "Study strategy",
            text: "Use the practice exam topic breakdown to spot weak areas, then return to the matching module."
          }
        ],
        sources: [faaPilotSource]
      },
      {
        id: "m1-7",
        kicker: "Glossary",
        title: "Terms You Will See Immediately",
        blocks: [
          {
            type: "table",
            headers: ["Term", "Plain-language meaning"],
            rows: [
              ["Remote PIC", "The remote pilot in command responsible for the operation."],
              ["Small UAS", SMALL_UAS_WEIGHT_SUMMARY],
              ["VLOS", "Visual line of sight with unaided vision except corrective lenses."],
              ["LAANC", "The FAA system used for near real-time controlled airspace authorizations."],
              ["AGL", "Altitude above ground level."],
              ["NOTAM", "Notice to Airmen with time-sensitive aviation information."]
            ]
          }
        ]
      },
      {
        id: "m1-8",
        kicker: "How to Study",
        title: "A Simple Weekly Rhythm",
        blocks: [
          {
            type: "bullets",
            items: [
              "Day 1: Read slides and make a first quiz attempt.",
              "Day 2: Review missed explanations and run flashcards.",
              "Day 3: Take a timed mini exam and review weak areas.",
              "Repeat the cycle until scores are consistently above passing."
            ]
          },
          {
            type: "callout",
            title: "Practical habit",
            text: "When a rule has a number in it, turn it into a flashcard. The real test loves operational limits."
          }
        ]
      }
    ]
  },
  {
    id: "2",
    number: 2,
    title: "FAA Regulations",
    description: "The core Part 107 rules: certificate duties, registration, operating limits, waivers, Remote ID, and LAANC.",
    estimatedMinutes: 42,
    topicArea: "Regulations",
    slides: [
      {
        id: "m2-1",
        kicker: "Rule Framework",
        title: "Part 107 Applies to Professional Small UAS Operations",
        blocks: [
          {
            type: "paragraph",
            text: "Part 107 is the FAA operating framework for small UAS flown for work or business. The rules cover who may operate, where flights may occur, and which limits require authorization or waiver."
          },
          {
            type: "bullets",
            items: [
              `Small UAS must be ${SMALL_UAS_WEIGHT_SUMMARY.toLowerCase()}.`,
              GOVERNED_FACTS.certificateAndWaivers.inspection,
              GOVERNED_FACTS.certificateAndWaivers.faaInspection,
              GOVERNED_FACTS.certificateAndWaivers.addressChange,
              "The remote pilot is responsible for the safety of the operation.",
              "Operations outside normal limitations require a waiver or authorization where applicable."
            ]
          }
        ],
        sources: [
          { label: OFFICIAL_REGULATORY_SOURCES.certificateInspection.title, href: OFFICIAL_REGULATORY_SOURCES.certificateInspection.url },
          { label: OFFICIAL_REGULATORY_SOURCES.certificateAddressChange.title, href: OFFICIAL_REGULATORY_SOURCES.certificateAddressChange.url },
        ]
      },
      {
        id: "m2-2",
        kicker: "Registration",
        title: "Register the Aircraft Before You Fly",
        blocks: [
          {
            type: "bullets",
            items: [
              "Part 107 operators register through FAADroneZone.",
              "All drones operated under Part 107 must be registered, regardless of weight.",
              "The 0.55-pound threshold is a limited exception for recreational operations, not Part 107.",
              "Part 107 registration is tied to each aircraft, not one number for every drone.",
              GOVERNED_FACTS.registration.marking,
              `Registration is valid for ${GOVERNED_FACTS.registration.validityYears} years.`
            ]
          },
          {
            type: "callout",
            title: "Do not mix categories",
            text: "A drone registered only for recreational operations cannot be used under Part 107 until it is registered appropriately."
          }
        ],
        sources: [
          {
            label: OFFICIAL_REGULATORY_SOURCES.registration.title,
            href: OFFICIAL_REGULATORY_SOURCES.registration.url,
          },
          { label: OFFICIAL_REGULATORY_SOURCES.registrationMarking.title, href: OFFICIAL_REGULATORY_SOURCES.registrationMarking.url },
        ]
      },
      {
        id: "m2-3",
        kicker: "Operating Limits",
        title: "The Numbers You Must Know",
        blocks: [
          {
            type: "table",
            headers: ["Limit", "Part 107 baseline"],
            rows: [
              ["Altitude", `${GOVERNED_FACTS.operatingLimitations.standardMaxAltitudeAglFeet} ft AGL, or within ${GOVERNED_FACTS.operatingLimitations.structureRadiusFeet} ft of a structure and no more than ${GOVERNED_FACTS.operatingLimitations.maxHeightAboveStructureFeet} ft above its uppermost limit.`],
              ["Speed", `${GOVERNED_FACTS.operatingLimitations.maxGroundspeedMph} mph (${GOVERNED_FACTS.operatingLimitations.maxGroundspeedKnots} knots) groundspeed.`],
              ["Visibility", `At least ${GOVERNED_FACTS.airspaceWeather.minimumVisibilitySm} statute miles from the control station.`],
              ["Cloud clearance", `${GOVERNED_FACTS.airspaceWeather.cloudClearanceBelowFeet} ft below clouds and ${GOVERNED_FACTS.airspaceWeather.cloudClearanceHorizontalFeet.toLocaleString("en-US")} ft horizontally.`],
              ["Aircraft weight", `${SMALL_UAS_WEIGHT_SUMMARY}.`]
            ]
          },
          {
            type: "callout",
            title: "Exam clue",
            text: "When an answer choice changes miles to feet, knots to mph, or AGL to MSL, slow down."
          }
        ],
        sources: [ecfrOperatingLimitsSource]
      },
      {
        id: "m2-4",
        kicker: "Visual Line of Sight",
        title: "VLOS Is a Core Safety Rule",
        blocks: [
          {
            type: "bullets",
            items: [
              VLOS_ABILITY_REQUIREMENT,
              VLOS_WHO_MAINTAINS_IT,
              "VLOS supports traffic avoidance, attitude awareness, and hazard recognition.",
              "Beyond visual line of sight operations require a waiver."
            ]
          },
          {
            type: "callout",
            title: "Remote PIC responsibility",
            text: "A visual observer can help, but the remote pilot in command remains responsible for safe operation."
          }
        ],
        sources: [ecfrVlosSource, faaWaiverSource]
      },
      {
        id: "m2-5",
        kicker: "Right of Way",
        title: "Other Aircraft and Vehicles Come First",
        blocks: [
          {
            type: "bullets",
            items: [
              `Small UAS must ${GOVERNED_FACTS.operatingLimitations.rightOfWaySummary.toLowerCase()}.`,
              "Never create a collision hazard.",
              "Avoid airport environments unless you understand the airspace and authorization requirements.",
              "If safety is uncertain, terminate or delay the flight."
            ]
          }
        ],
        sources: [faaCommercialSource, faaPeopleSource]
      },
      {
        id: "m2-6",
        kicker: "Crew Fitness",
        title: "Alcohol, Drugs, and Condition for Safe Flight",
        blocks: [
          {
            type: "table",
            headers: ["Rule area", "Operational takeaway"],
            rows: [
              ["Alcohol", `Do not operate within ${GOVERNED_FACTS.alcoholDrugRestrictions.lookbackHours} hours after consuming alcohol.`],
              ["Alcohol concentration", `Do not operate with an alcohol concentration of ${GOVERNED_FACTS.alcoholDrugRestrictions.prohibitedConcentrationAtOrAbove} or greater in blood or breath.`],
              ["Impairment", "Do not operate while under the influence of alcohol or while using any drug that affects faculties contrary to safety."],
              ["Medical fitness", "Do not fly when your physical or mental condition makes the operation unsafe."],
              ["Crew judgment", "Use IMSAFE-style self-checks before acting as remote PIC."]
            ]
          }
        ],
        sources: [ecfrPart107AlcoholSource, ecfrPart91AlcoholSource]
      },
      {
        id: "m2-7",
        kicker: "Night Operations",
        title: "Night Flight Is Routine Only Under Conditions",
        blocks: [
          {
            type: "bullets",
            items: [
              "Part 107 pilots may fly at night without a waiver when rule requirements are met.",
              NIGHT_TRAINING_REQUIREMENT,
              NIGHT_LIGHTING_SUMMARY,
              GOVERNED_FACTS.airspaceWeather.authorizationSummary
            ]
          }
        ],
        sources: [ecfrNightOpsSource]
      },
      {
        id: "m2-8",
        kicker: "People and Vehicles",
        title: "Operations Over People and Moving Vehicles",
        blocks: [
          { type: "paragraph", text: GOVERNED_FACTS.operationsOverPeople.generalRule },
          {
            type: "table",
            headers: ["Category", "High-level idea"],
            rows: OPERATIONS_OVER_PEOPLE_SUMMARIES.map(({ category, rule }) => [
              category,
              rule,
            ])
          },
          {
            type: "callout",
            title: "Open-air assemblies and FRIAs",
            text: GOVERNED_FACTS.operationsOverPeople.assemblyFriaLimit
          },
          {
            type: "callout",
            title: "People inside moving vehicles (§ 107.145)",
            text: GOVERNED_FACTS.operationsOverPeople.movingVehicleCategories1To3
          },
          {
            type: "paragraph",
            text: GOVERNED_FACTS.operationsOverPeople.movingVehicleCategory4
          },
          {
            type: "callout",
            title: "Public road or restricted site?",
            text: "A Category 2 drone may not follow occupied cars from directly overhead on a public road. Sustained flight over occupied moving vehicles can qualify at a restricted test track if the drone stays within or over the site throughout the operation, all occupants of moving vehicles are on notice, and the flight meets the applicable Category 2 and Part 107 rules."
          },
          {
            type: "paragraph",
            text: GOVERNED_FACTS.operationsOverPeople.operatingFromVehicle
          }
        ],
        sources: [
          faaPeopleSource,
          { label: OFFICIAL_REGULATORY_SOURCES.overHumanBeings.title, href: OFFICIAL_REGULATORY_SOURCES.overHumanBeings.url },
          { label: OFFICIAL_REGULATORY_SOURCES.movingVehicleOperations.title, href: OFFICIAL_REGULATORY_SOURCES.movingVehicleOperations.url },
          { label: OFFICIAL_REGULATORY_SOURCES.operatingFromMovingVehicles.title, href: OFFICIAL_REGULATORY_SOURCES.operatingFromMovingVehicles.url },
          { label: OFFICIAL_REGULATORY_SOURCES.waiverEligibility.title, href: OFFICIAL_REGULATORY_SOURCES.waiverEligibility.url }
        ]
      },
      {
        id: "m2-9",
        kicker: "Reporting",
        title: "Safety Event Reporting",
        blocks: [
          {
            type: "bullets",
            items: [
              "The remote pilot in command is responsible for reporting qualifying events to the FAA.",
              "Damage to the small unmanned aircraft itself does not count toward the property damage criterion.",
              "Good operational records make reporting faster and more accurate."
            ]
          },
          {
            type: "callout",
            title: "Study note",
            text: SAFETY_EVENT_REPORTING_SUMMARY
          }
        ],
        sources: [{
          label: OFFICIAL_REGULATORY_SOURCES.safetyEventReporting.title,
          href: OFFICIAL_REGULATORY_SOURCES.safetyEventReporting.url
        }]
      },
      {
        id: "m2-10",
        kicker: "Remote ID",
        title: "Remote ID Is the Digital License Plate",
        blocks: [
          {
            type: "paragraph",
            text: `Remote ID broadcasts identification and location information from an aircraft in flight. ${GOVERNED_FACTS.remoteId.registration} That includes a 249 g drone used for a Part 107 flight.`
          },
          {
            type: "table",
            headers: ["Compliance path", "What to check"],
            rows: [
              ["Standard Remote ID", GOVERNED_FACTS.remoteId.standard],
              ["Remote ID broadcast module", GOVERNED_FACTS.remoteId.module],
              ["FAA-Recognized Identification Area (FRIA)", GOVERNED_FACTS.remoteId.fria]
            ]
          },
          {
            type: "paragraph",
            text: `Register each Part 107 aircraft individually. When using Standard Remote ID or a broadcast module, enter the applicable Remote ID serial number on the aircraft’s registration. Confirm the broadcast equipment is working before takeoff. A FRIA still requires compliance with registration, airspace authorization, and other applicable Part 107 rules. ${GOVERNED_FACTS.operationsOverPeople.assemblyFriaLimit}`
          },
          {
            type: "callout",
            title: "Loss of broadcast",
            text: GOVERNED_FACTS.remoteId.broadcastLoss
          }
        ],
        sources: [
          { label: OFFICIAL_REGULATORY_SOURCES.remoteIdGuide.title, href: OFFICIAL_REGULATORY_SOURCES.remoteIdGuide.url },
          { label: OFFICIAL_REGULATORY_SOURCES.registration.title, href: OFFICIAL_REGULATORY_SOURCES.registration.url },
          { label: OFFICIAL_REGULATORY_SOURCES.remoteIdRequirement.title, href: OFFICIAL_REGULATORY_SOURCES.remoteIdRequirement.url },
          { label: OFFICIAL_REGULATORY_SOURCES.remoteIdStandard.title, href: OFFICIAL_REGULATORY_SOURCES.remoteIdStandard.url },
          { label: OFFICIAL_REGULATORY_SOURCES.remoteIdAlternatives.title, href: OFFICIAL_REGULATORY_SOURCES.remoteIdAlternatives.url }
        ]
      },
      {
        id: "m2-11",
        kicker: "Authorization",
        title: "LAANC and Controlled Airspace",
        blocks: [
          {
            type: "bullets",
            items: [
              GOVERNED_FACTS.airspaceWeather.authorizationSummary,
              "LAANC can provide near real-time authorization in participating areas.",
              "Authorization is not the same thing as a waiver.",
              "Night operations in controlled airspace still need airspace authorization."
            ]
          }
        ],
        sources: [faaCommercialSource]
      },
      {
        id: "m2-12",
        kicker: "Waivers",
        title: "Waivers Are for Operations Outside Published Limits",
        blocks: [
          {
            type: "paragraph",
            text: "A waiver is FAA approval to deviate from a specific Part 107 rule while still flying safely using alternative methods."
          },
          {
            type: "bullets",
            items: [
              GOVERNED_FACTS.certificateAndWaivers.waiverPolicy,
              GOVERNED_FACTS.certificateAndWaivers.waiverLimits,
              "The FAA also has a separate airspace authorization process under § 107.41."
            ]
          },
          {
            type: "table",
            headers: ["Section", "Provision eligible for a Part 107 waiver"],
            rows: [
              ["§§ 107.25 and 107.31", "Operation from a moving vehicle or aircraft, and visual line of sight. The paid carriage restriction above applies to both."],
              ["§§ 107.29(a)(2) and (b), 107.33, and 107.35", "Anti-collision lighting at night and during civil twilight, visual observers, and operating multiple small UAS."],
              ["§§ 107.37(a), 107.39, 107.41, 107.51, and 107.145", "Yielding right of way, flight over people, operation in certain airspace, operating limitations, and flight over people in moving vehicles."],
            ]
          }
        ],
        sources: [
          faaWaiverSource,
          { label: OFFICIAL_REGULATORY_SOURCES.waiverPolicy.title, href: OFFICIAL_REGULATORY_SOURCES.waiverPolicy.url },
          { label: OFFICIAL_REGULATORY_SOURCES.waiverEligibility.title, href: OFFICIAL_REGULATORY_SOURCES.waiverEligibility.url },
        ]
      }
    ]
  },
  {
    id: "3",
    number: 3,
    title: "National Airspace System",
    description: "Airspace classes, special use airspace, MTRs, TFRs, and NOTAMs.",
    estimatedMinutes: 35,
    topicArea: "Airspace",
    slides: [
      {
        id: "m3-1",
        kicker: "Airspace Basics",
        title: "Why Airspace Matters for Drone Pilots",
        blocks: [
          {
            type: "paragraph",
            text: "The FAA divides the sky into different classes of airspace — some controlled by air traffic control, some not. As a Part 107 pilot, knowing which airspace you're in determines whether you can fly freely or need authorization first."
          },
          {
            type: "bullets",
            items: [
              "Controlled airspace includes Classes A, B, C, D, and E. Part 107 authorization requirements are a separate question.",
              "Uncontrolled airspace: Class G — no ATC services, often your best bet for drone operations.",
              "Most Part 107 pilots fly in Class G most of the time. Authorization opens up the rest.",
              "Flying without authorization where § 107.41 requires it can result in enforcement action."
            ]
          },
          {
            type: "callout",
            title: "Test tip",
            text: GOVERNED_FACTS.airspaceWeather.authorizationSummary
          }
        ],
        sources: [aimControlledAirspaceSource, airportAirspaceSource]
      },
      {
        id: "m3-2",
        kicker: "Class B",
        title: "Class B — The Big One",
        blocks: [
          {
            type: "paragraph",
            text: "Class B airspace surrounds the nation's busiest airports. It is shaped like an upside-down wedding cake with multiple layers extending outward and upward. Think Atlanta, Chicago O'Hare, LAX."
          },
          {
            type: "table",
            headers: ["Characteristic", "Class B detail"],
            rows: [
              ["Shape", "Upside-down wedding cake — multiple layered shelves"],
              ["Top altitude", "Typically 10,000 ft MSL"],
              ["Manned-aircraft entry", "ATC clearance required"],
              ["Part 107 authorization", "Required — LAANC or manual FAA authorization"],
              ["Equipment", "Two-way radio, transponder with altitude reporting, and ADS-B Out generally apply to crewed aircraft entering Class B under Part 91."]
            ]
          },
          {
            type: "callout",
            title: "Drone reality",
            text: "Obtain prior FAA authorization for Part 107 flights in Class B. Part 107 prohibits transmitting ADS-B Out or operating a transponder unless the FAA Administrator authorizes it. Remote ID is a separate requirement."
          }
        ],
        sources: [
          aimControlledAirspaceSource,
          { label: "eCFR: 14 CFR § 91.225 ADS-B Out equipment and use", href: "https://www.ecfr.gov/current/title-14/section-91.225" },
          { label: "eCFR: 14 CFR § 107.52 Transponder prohibition", href: "https://www.ecfr.gov/current/title-14/section-107.52" },
          { label: "eCFR: 14 CFR § 107.53 ADS-B Out prohibition", href: "https://www.ecfr.gov/current/title-14/section-107.53" },
          airportAirspaceSource,
        ]
      },
      {
        id: "m3-3",
        kicker: "Class C",
        title: "Class C — Mid-Size Airport Protection",
        blocks: [
          {
            type: "paragraph",
            text: "Class C airspace typically has a surface core and an outer shelf. Each airport has its own configuration, and sectional charts show the actual altitude limits in feet MSL."
          },
          {
            type: "bullets",
            items: [
              `Typical core: ${TYPICAL_CLASS_C_CORE}.`,
              `Typical shelf: ${TYPICAL_CLASS_C_SHELF}.`,
              "Part 107 authorization is required for operations in Class C.",
              "Two-way radio communication is required for manned aircraft entry."
            ]
          },
          {
            type: "callout",
            title: "Memory anchor",
            text: "Class C = \"Crowded\" but not the busiest. Two rings, authorization required."
          }
        ],
        sources: [aimControlledAirspaceSource]
      },
      {
        id: "m3-4",
        kicker: "Class D",
        title: "Class D — The Towered Airport Ring",
        blocks: [
          {
            type: "paragraph",
            text: "Class D airspace surrounds airports with an operating control tower. It is typically a single cylinder with a 4-5 NM radius from surface to 2,500 ft AGL. The airspace only exists when the tower is operating."
          },
          {
            type: "table",
            headers: ["Characteristic", "Class D detail"],
            rows: [
              ["Shape", "Single cylinder around the airport"],
              ["Radius", "Typically 4-5 nautical miles"],
              ["Vertical limit", "Surface to 2,500 ft AGL (individually tailored)"],
              ["When active", "Only when the control tower is operating"],
              ["Drone authorization", "Required — LAANC or manual"]
            ]
          },
          {
            type: "callout",
            title: "Key exam concept",
            text: "When the Class D tower closes, the airspace typically reverts to Class E or G. Know which one — the exam tests this."
          }
        ],
        sources: [faaAirspaceSource]
      },
      {
        id: "m3-5",
        kicker: "Class E",
        title: "Class E — The Tricky One",
        blocks: [
          {
            type: "paragraph",
            text: "Class E is controlled airspace that is not Class A, B, C, or D. It exists in many configurations: airport surface areas, surface extension areas, transition areas starting at 700 or 1,200 ft AGL, and en route airspace above 14,500 ft MSL."
          },
          {
            type: "bullets",
            items: [
              "Class E at the surface: Dashed magenta boundaries can depict an airport surface area (Class E2) or an extension area.",
              GOVERNED_FACTS.airspaceWeather.authorizationSummary,
              "700 ft AGL Class E: Shaded magenta vignette. Most drone ops below this are unaffected.",
              "Where Class E starts at 1,200 ft AGL, a flight below that floor is outside that layer. Check for other airspace and restrictions that may still apply.",
              "En route Class E: Above 14,500 ft MSL. Not relevant for small UAS."
            ]
          },
          {
            type: "callout",
            title: "Exam nuance",
            text: GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance
          }
        ],
        sources: [faaAirspaceSource, faaSuasSource]
      },
      {
        id: "m3-6",
        kicker: "Class G",
        title: "Class G — Your Drone's Best Friend",
        blocks: [
          {
            type: "paragraph",
            text: "Class G is uncontrolled airspace — no ATC authority, no clearance required for manned or unmanned aircraft. It is where the vast majority of Part 107 drone operations take place."
          },
          {
            type: "table",
            headers: ["Element", "Class G detail"],
            rows: [
              ["ATC services", "None provided"],
              ["Part 107 authorization", "Not required"],
              ["Part 107 weather minimums", "3 statute miles visibility; 500 ft below and 2,000 ft horizontally from clouds"],
              ["Upper limit", "Varies — typically to 700 ft or 1,200 ft AGL, then becomes Class E"],
              ["Best practice", "Still check for TFRs and NOTAMs before flying"]
            ]
          },
          {
            type: "callout",
            title: "Operational habit",
            text: "Class G doesn't mean 'no rules.' Part 107 operating limits still apply: 400 ft AGL, VLOS, 3 miles visibility, right-of-way."
          }
        ],
        sources: [faaAirspaceSource, ecfrOperatingLimitsSource]
      },
      {
        id: "m3-7",
        kicker: "Special Use",
        title: "Special Use Airspace — Stay Alert",
        blocks: [
          {
            type: "paragraph",
            text: "Special use airspace designates areas where activities may be hazardous to non-participating aircraft. These are marked on sectional charts and often appear in exam questions."
          },
          {
            type: "table",
            headers: ["Type", "Description", "Drone impact"],
            rows: [
              ["Restricted Area", "Hazardous activities (artillery, missiles)", "Requires permission — avoid unless authorized"],
              ["Prohibited Area", "Flight not permitted for security reasons", "Do NOT fly"],
              ["MOA (Military Operations Area)", "Training activities, aerobatics", "Not prohibited but use extreme caution"],
              ["Warning Area", "Same as restricted but over international waters", "Avoid if possible"],
              ["Alert Area", "High volume of pilot training", "Be vigilant, no restriction"]
            ]
          },
          {
            type: "callout",
            title: "Exam pattern",
            text: "The FAA loves questions distinguishing 'restricted' from 'prohibited.' Restricted = permission possible. Prohibited = never."
          }
        ],
        sources: [faaAirspaceSource, faaSuasSource]
      },
      {
        id: "m3-8",
        kicker: "MTRs",
        title: "Military Training Routes — Low and Fast",
        blocks: [
          {
            type: "paragraph",
            text: "Military Training Routes are used for military flight training. VR identifies a VFR route and IR identifies an IFR route. The number of digits tells you about segment altitude."
          },
          {
            type: "bullets",
            items: [
              MTR_NUMBERING_SUMMARY,
              "The route identifier does not specify its width. A three-digit route can also contain low-altitude segments.",
              "On sectional charts, look for the line labeled with the route identifier and confirm its meaning using the chart legend.",
              "Aircraft on MTRs may be moving at 250+ knots — you won't see them until they're on top of you."
            ]
          },
          {
            type: "callout",
            title: "Part 107 priority",
            text: "An MTR may be used by fast, low-flying aircraft. Check route information as part of preflight planning, maintain visual line of sight, and yield right of way to other aircraft."
          }
        ],
        sources: [aimMilitaryRoutesSource, faaSuasSource]
      },
      {
        id: "m3-9",
        kicker: "TFRs",
        title: "Temporary Flight Restrictions — Check Every Flight",
        blocks: [
          {
            type: "paragraph",
            text: "TFRs are temporary airspace restrictions issued for events like presidential movements, disaster response, major sporting events, and space launches. They can pop up with little notice and apply to all aircraft — including drones."
          },
          {
            type: "bullets",
            items: [
              "Check TFRs before every flight: tfr.faa.gov or UAS apps.",
              "Presidential/VIP TFRs: Typically 30 NM outer ring, 10 NM inner — zero tolerance.",
              "Disaster TFRs: Issued for wildfires, floods, hurricanes. Drone interference with firefighting is a federal offense.",
              "Stadium TFRs: Active 1 hour before through 1 hour after major sporting events — 3 NM radius, up to 3,000 AGL.",
              "Violating a TFR can result in certificate suspension, fines, and criminal charges."
            ]
          },
          {
            type: "callout",
            title: "Real-world consequence",
            text: "A drone over a wildfire TFR grounds all firefighting aircraft. The FAA does not go easy on this one."
          }
        ],
        sources: [faaTfrSource]
      },
      {
        id: "m3-10",
        kicker: "NOTAMs",
        title: "NOTAMs — The Preflight Must-Check",
        blocks: [
          {
            type: "paragraph",
            text: "NOTAMs (Notices to Airmen) provide time-sensitive information about hazards, closures, or changes to the National Airspace System. Review relevant notices when assessing local airspace and flight restrictions before a Part 107 operation."
          },
          {
            type: "table",
            headers: ["NOTAM type", "What it covers"],
            rows: [
              ["D NOTAM (Distant)", "Airport and facility changes, navaid outages"],
              ["FDC NOTAM", "Regulatory changes to procedures, routes, or airspace"],
              ["TFR NOTAM", "Temporary Flight Restrictions"],
              ["Pointer NOTAM", "Highlights another NOTAM of importance"]
            ]
          },
          {
            type: "bullets",
            items: [
              "Check NOTAMs through 1800wxbrief.com, aviation apps, or FSS.",
              "Filter for NOTAMs relevant to your operating area and altitude.",
              "No matching NOTAMs does not establish that the area is clear for flight. Check airspace, restrictions, and any required authorization separately.",
              "Document your NOTAM check as part of your preflight record."
            ]
          }
        ],
        sources: [{ label: "FAA: What is a NOTAM?", href: "https://www.faa.gov/about/initiatives/notam/what_is_a_notam" }, faaTfrSource, ecfrPreflightSource]
      }
    ]
  },
  {
    id: "4",
    number: 4,
    title: "Reading Sectional Charts",
    description: "Chart symbols, airspace boundaries, latitude/longitude, MEFs, and obstacles.",
    estimatedMinutes: 40,
    topicArea: "Airspace",
    slides: [
      {
        id: "m4-1",
        kicker: "Chart Basics",
        title: "Sectional Charts Are Aviation Maps",
        blocks: [
          {
            type: "paragraph",
            text: "A sectional chart is the pilot's map of the National Airspace System. It shows airspace boundaries, airports, obstacles, terrain, navigation aids, special use areas, and other features needed to plan a safe flight."
          },
          {
            type: "bullets",
            items: [
              "Sectionals are updated on a regular FAA chart cycle — use current charts only.",
              "They use colors, symbols, numbers, and line styles to encode information.",
              "Drone pilots use sectionals to identify controlled airspace, obstacles, terrain, and hazards.",
              "The FAA exam expects you to interpret chart excerpts, not just memorize rules."
            ]
          },
          {
            type: "callout",
            title: "Exam mindset",
            text: "Every chart question is a scavenger hunt: locate the symbol, read the surrounding labels, then apply Part 107 limits."
          }
        ],
        sources: [faaSuasSource]
      },
      {
        id: "m4-2",
        kicker: "Latitude & Longitude",
        title: "Finding Position with Lat/Long",
        blocks: [
          {
            type: "paragraph",
            text: "Latitude and longitude identify precise positions on the earth. Latitude lines run east-west and measure north or south of the equator. Longitude lines run north-south and measure east or west of the prime meridian."
          },
          {
            type: "table",
            headers: ["Coordinate", "How to remember it"],
            rows: [
              ["Latitude", "Flatitude — lines run flat east-west; measures north/south"],
              ["Longitude", "Long lines from pole to pole; measures east/west"],
              ["Degrees", "Large divisions, shown with °"],
              ["Minutes", "1/60 of a degree, shown with '"],
              ["Seconds", "1/60 of a minute, shown with \" when used"]
            ]
          },
          {
            type: "callout",
            title: "Drone use",
            text: "Lat/long matters for documenting operating areas, emergency locations, and interpreting chart-based exam questions."
          }
        ],
        sources: [faaSuasSource]
      },
      {
        id: "m4-3",
        kicker: "Airspace Boundaries",
        title: "Lines Tell You Where Controlled Airspace Starts",
        blocks: [
          {
            type: "paragraph",
            text: GOVERNED_FACTS.airspaceWeather.authorizationSummary
          },
          {
            type: "image",
            src: "/images/charts/airspace-boundaries.png",
            alt: "FAA sectional chart airspace boundary depictions showing Class B, C, D, and E boundaries",
            caption: "FAA Chart Users' Guide — airspace boundary depictions. Solid blue = Class B, solid magenta = Class C, dashed blue = Class D, dashed magenta = Class E at the surface (airport surface area or extension)."
          },
          {
            type: "table",
            headers: ["Chart feature", "Meaning"],
            rows: [
              ["Solid blue line", "Class B boundary"],
              ["Solid magenta line", "Class C boundary"],
              ["Dashed blue line", "Class D surface boundary"],
              ["Dashed magenta line", "Class E surface boundary — airport surface area or extension"],
              ["Fuzzy magenta shading", "Class E begins at 700 ft AGL"],
              ["Fuzzy blue shading", "Class E begins at 1,200 ft AGL"]
            ]
          },
          {
            type: "callout",
            title: "Authorization clue",
            text: GOVERNED_FACTS.airspaceWeather.dashedMagentaGuidance
          }
        ],
        sources: [faaSuasSource, faaAirspaceSource]
      },
      {
        id: "m4-4",
        kicker: "Class B/C Altitudes",
        title: "Reading Airspace Shelf Numbers",
        blocks: [
          {
            type: "paragraph",
            text: "Class B and C shelves are labeled with altitude limits. These labels show the floor and ceiling of that airspace segment, usually in hundreds of feet MSL."
          },
          {
            type: "bullets",
            items: [
              "A label like 100/40 means ceiling 10,000 ft MSL, floor 4,000 ft MSL.",
              "SFC means the airspace starts at the surface.",
              "A label like 40/SFC means from surface to 4,000 ft MSL.",
              "Part 107 pilots care most about whether the controlled airspace reaches the surface or covers the planned altitude.",
              "Always compare shelf floors to your planned drone altitude."
            ]
          },
          {
            type: "callout",
            title: "Exam trap",
            text: "Airspace shelf numbers are MSL, but drone altitude limits are usually AGL. The test may force you to think about both."
          }
        ],
        sources: [faaSuasSource]
      },
      {
        id: "m4-5",
        kicker: "MEF",
        title: "Maximum Elevation Figures Keep You Terrain-Aware",
        blocks: [
          {
            type: "paragraph",
            text: MAXIMUM_ELEVATION_FIGURE_SUMMARY
          },
          {
            type: "image",
            src: "/images/charts/mef-terrain.png",
            alt: "FAA sectional chart MEF and terrain color legend",
            caption: "FAA Chart Users' Guide — MEF explanation and terrain color bands. Green = lower elevation, brown = higher. MEFs show the highest point in each quadrant in hundreds of feet MSL."
          },
          {
            type: "table",
            headers: ["MEF example", "Meaning"],
            rows: [
              ["12", "1,200 ft MSL"],
              ["28", "2,800 ft MSL"],
              ["154", "15,400 ft MSL"],
              ["First digits", "Thousands and hundreds of feet"],
              ["Purpose", "Terrain and obstacle awareness"]
            ]
          },
          {
            type: "image",
            src: RIDGWAY_CHART.src,
            alt: RIDGWAY_CHART.alt,
            caption: `${RIDGWAY_CHART.source.label}. Study excerpt.`
          },
          {
            type: "paragraph",
            text: "In the excerpt, find Ridgway and look northeast within the same quadrangle. The large blue 14 and smaller raised 5 together read 14,500 ft MSL. The nearby black numbers label individual elevations."
          },
          {
            type: "callout",
            title: "Drone limitation",
            text: "MEF is MSL terrain/obstacle information. Your Part 107 altitude limit is 400 ft AGL, so don't confuse the two."
          }
        ],
        sources: [faaSuasSource, RIDGWAY_CHART.source]
      },
      {
        id: "m4-6",
        kicker: "Obstacles",
        title: "Obstacle Symbols Show Towers and Hazards",
        blocks: [
          {
            type: "paragraph",
            text: "Sectionals mark obstacles like towers, antennas, wind turbines, and stacks. Obstacle labels often show two numbers: top elevation MSL and height AGL in parentheses."
          },
          {
            type: "image",
            src: "/images/charts/obstacle-symbols.png",
            alt: "FAA sectional chart obstacle symbols and airport beacons",
            caption: "FAA Chart Users' Guide — obstacle and obstruction symbols. Note how towers show MSL elevation and AGL height in parentheses."
          },
          {
            type: "bullets",
            items: [
              "Example: 1549 (309) means obstacle top is 1,549 ft MSL and height is 309 ft AGL.",
              "AGL in parentheses helps you understand how tall the obstacle is above local terrain.",
              "Lighted obstacles may have additional chart symbology.",
              "Drone pilots must maintain situational awareness around towers and guy wires.",
              "The 400-ft structure allowance depends on distance from the structure and remaining within 400 ft of it."
            ]
          },
          {
            type: "callout",
            title: "Real-world note",
            text: "Guy wires are hard to see and may extend far beyond the tower base. Give towers a wider berth than the symbol suggests."
          }
        ],
        sources: [faaSuasSource]
      },
      {
        id: "m4-7",
        kicker: "Airport Symbols",
        title: "Airport Color and Shape Matter",
        blocks: [
          {
            type: "paragraph",
            text: "Airport symbols tell you whether an airport has a control tower, what type of airport it is, and whether services are available. For drone pilots, the key question is whether the airport sits inside controlled airspace requiring authorization."
          },
          {
            type: "table",
            headers: ["Symbol feature", "Meaning"],
            rows: [
              ["Blue airport symbol", "Towered airport"],
              ["Magenta airport symbol", "Non-towered airport"],
              ["Open circle (public-use landplane)", OPEN_CIRCLE_AIRPORT_SYMBOL],
              ["Filled circle with runway pattern", "Public-use airport with a hard-surfaced runway from 1,500 to 8,069 ft."],
              ["Tick marks", "Fuel available. Check the Chart Supplement for services."],
              ["Heliport symbol", "Helicopter landing area — expect low-level traffic"]
            ]
          },
          {
            type: "callout",
            title: "Do not assume",
            text: "A non-towered airport can still sit under controlled airspace. Always read the airspace boundary, not just the airport color."
          }
        ],
        sources: [{
          label: "FAA Chart Users’ Guide: Sectional and Terminal Charts, Airports",
          href: "https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf#page=23"
        }]
      },
      {
        id: "m4-8",
        kicker: "Terrain & Topography",
        title: "Terrain Colors Show Elevation Changes",
        blocks: [
          {
            type: "paragraph",
            text: "Sectionals use color gradients and contour lines to show terrain elevation. Brown and tan areas indicate higher terrain; green areas generally show lower elevation."
          },
          {
            type: "image",
            src: "/images/charts/mef-terrain.png",
            alt: "FAA sectional chart terrain color bands and MEF legend",
            caption: "FAA Chart Users' Guide — terrain color bands from green (low) to brown (high). Contour lines connect equal elevation; tight spacing = steep terrain."
          },
          {
            type: "bullets",
            items: [
              "Contour lines connect points of equal elevation.",
              "Closer contour lines mean steeper terrain.",
              "Terrain matters for line of sight, signal reliability, emergency landing planning, and wind behavior.",
              "Operating in mountains can make 400 ft AGL harder to judge visually.",
              "Terrain can block your view of manned aircraft, roads, people, and obstacles."
            ]
          },
          {
            type: "callout",
            title: "Part 107 tie-in",
            text: "VLOS is not just seeing a dot. You must know the drone's location, attitude, altitude, and direction of flight. Terrain can defeat that quickly."
          }
        ],
        sources: [faaSuasSource]
      },
      {
        id: "m4-9",
        kicker: "Special Symbols",
        title: "Special Use and Other Chart Markings",
        blocks: [
          {
            type: "paragraph",
            text: "Beyond basic airspace, sectionals show special use airspace, wildlife refuges, parachute areas, glider operations, and other hazards that should affect your flight planning."
          },
          {
            type: "image",
            src: "/images/charts/special-use-airspace.png",
            alt: "FAA sectional chart special use airspace symbols including restricted, prohibited, MOA, and SFRA",
            caption: "FAA Chart Users' Guide — special use airspace symbols. Restricted = permission possible, Prohibited = never. Also shows MTR symbols and special flight rules areas."
          },
          {
            type: "table",
            headers: ["Marking", "Why it matters"],
            rows: [
              ["Restricted/prohibited boundaries", "May prevent flight or require permission"],
              ["MOA boundaries", "Military training may be active"],
              ["Parachute symbols", "Jump aircraft and parachutists may be present"],
              ["Glider symbols", "Unpowered aircraft may operate nearby"],
              ["Wildlife refuge note", "Pilots are requested to remain at least 2,000 ft AGL"],
              ["MTR route lines", "Fast military traffic may transit low altitude"]
            ]
          },
          {
            type: "callout",
            title: "Drone pilot judgment",
            text: "Some chart markings are not legal prohibitions, but they are risk warnings. The FAA expects you to manage risk, not hunt loopholes."
          }
        ],
        sources: [faaSuasSource, faaAirspaceSource]
      },
      {
        id: "m4-10",
        kicker: "Chart Workflow",
        title: "A Simple Chart-Reading Flow for Every Flight",
        blocks: [
          {
            type: "diagram",
            title: "Chart review sequence",
            items: [
              "Locate the operating area using address, coordinates, or landmarks.",
              "Identify the airspace class and whether controlled airspace reaches your planned altitude.",
              "Check nearby airports, heliports, parachute areas, glider sites, and MTRs.",
              "Read MEFs and obstacle labels for terrain and tower hazards.",
              "Check TFRs and NOTAMs after the chart review because charts may not show temporary changes.",
              "Document the result in your preflight notes."
            ]
          },
          {
            type: "callout",
            title: "Operational bottom line",
            text: "The chart tells you what is normally there. NOTAMs and TFRs tell you what changed today. You need both."
          }
        ],
        sources: [faaSuasSource, faaTfrSource]
      }
    ]
  },
  {
    id: "5",
    number: 5,
    title: "Airport Operations",
    description: "Towered and non-towered airports, runway markings, traffic patterns, CTAF, and UNICOM.",
    estimatedMinutes: 30,
    topicArea: "Operations",
    slides: [
      {
        id: "m5-1",
        kicker: "Airport Types",
        title: "Towered vs. Non-Towered Airports",
        blocks: [
          {
            type: "paragraph",
            text: "Airports fall into two broad categories: towered (with an operating control tower) and non-towered (no tower or tower closed). Each type has different communication and operational expectations. Drone pilots need to understand both, especially when operating nearby."
          },
          {
            type: "table",
            headers: ["Characteristic", "Towered", "Non-Towered"],
            rows: [
              ["Tower service", "Operating control tower", "No operating control tower"],
              ["Frequencies", "Tower, ground, clearance delivery", "CTAF (Common Traffic Advisory Frequency)"],
              ["Drone authorization", "Check the site's airspace and current restrictions", "Check the site's airspace and current restrictions"],
              ["Crewed-aircraft communication", "Communicate with ATC as required", "Pilots commonly announce positions and intentions on CTAF"],
            ]
          },
          {
            type: "callout",
            title: "Drone pilot rule",
            text: `${GOVERNED_FACTS.airspaceWeather.authorizationSummary} Sectionals show airports that have a control tower in blue, including part-time towers. Check the published hours and current airspace separately. ${GOVERNED_FACTS.airportRadioAndTraffic.trafficAvoidance}`
          }
        ],
        sources: [airportAirspaceSource, ...airportTrafficSources, faaSuasSource]
      },
      {
        id: "m5-2",
        kicker: "Towered Ops",
        title: "Operating Near a Towered Airport",
        blocks: [
          {
            type: "paragraph",
            text: `${GOVERNED_FACTS.airspaceWeather.authorizationSummary} Request airspace authorization via LAANC where available or through FAA DroneZone. Follow any coordination instructions in the authorization.`
          },
          {
            type: "bullets",
            items: [
              GOVERNED_FACTS.airportRadioAndTraffic.trafficAvoidance,
              "Use receive-only monitoring of the published tower frequency as an extra source of information. Keep scanning visually, including outside the controlled airspace boundary.",
            ]
          },
          {
            type: "callout",
            title: "Authority to transmit",
            text: GOVERNED_FACTS.airportRadioAndTraffic.transmission
          }
        ],
        sources: [airportAirspaceSource, ...airportTrafficSources, ...airportRadioSources]
      },
      {
        id: "m5-3",
        kicker: "Non-Towered Ops",
        title: "Non-Towered Airports and CTAF",
        blocks: [
          {
            type: "paragraph",
            text: "At non-towered airports, aircraft pilots commonly use the Common Traffic Advisory Frequency (CTAF) to announce their position and intentions. Drone pilots can monitor that frequency for additional information."
          },
          {
            type: "table",
            headers: ["CTAF component", "How pilots use it"],
            rows: [
              ["CTAF", "Check the Chart Supplement for the designated frequency, including when a part-time tower is closed."],
              ["Self-announcement", "Aircraft pilots may report their position on arrival, departure, or in the pattern."],
              ["UNICOM", "An air-ground advisory station. Its frequency can be designated as the CTAF."],
              ["MULTICOM", "122.9 MHz is used for self-announcements at airports with no tower, flight service station, or UNICOM."]
            ]
          },
          {
            type: "callout",
            title: "When the frequency is quiet",
            text: `${GOVERNED_FACTS.airportRadioAndTraffic.monitoring} ${GOVERNED_FACTS.airportRadioAndTraffic.transmission}`
          }
        ],
        sources: airportRadioSources
      },
      {
        id: "m5-4",
        kicker: "Traffic Patterns",
        title: "Traffic Patterns at Public-Use Airports",
        blocks: [
          {
            type: "paragraph",
            text: "Manned aircraft fly a rectangular traffic pattern around the runway: upwind, crosswind, downwind, base, and final. Standard patterns use left turns unless right traffic is specified on the sectional."
          },
          {
            type: "bullets",
            items: [
              "Downwind leg: Parallel to the runway, opposite direction of landing. This is where most pattern traffic flies.",
              "Base leg: 90° turn from downwind toward the runway. Aircraft descending and slowing.",
              "Final approach: Straight-in toward the runway. Lowest altitude — prime conflict zone for drones.",
              "Pattern altitude: Often 1,000 ft AGL for piston aircraft. Check published local procedures. Arrivals and departures cross lower altitudes.",
              "\"RP\" on a sectional means right pattern — all turns are to the right. Otherwise standard left pattern."
            ]
          },
          {
            type: "image",
            src: "/images/charts/traffic-pattern.png",
            alt: "FAA Chart Users' Guide traffic pattern legend showing RP notation for right pattern",
            caption: "FAA Chart Users' Guide — traffic pattern notation. RP indicates right traffic pattern. Absence of RP means standard left pattern."
          },
          {
            type: "callout",
            title: "Conflict zone",
            text: "An aircraft on approach or departure can cross the altitude of a nearby drone. Plan your flight to stay well clear of these paths and yield if a conflict develops."
          }
        ],
        sources: [faaSuasSource, ...airportTrafficSources]
      },
      {
        id: "m5-5",
        kicker: "Runway Markings",
        title: "Runway Markings You Should Recognize",
        blocks: [
          {
            type: "paragraph",
            text: "Runway markings tell pilots where the runway begins, where to aim, and where to hold short. Drone pilots operating near airports should recognize the key markings for situational awareness."
          },
          {
            type: "table",
            headers: ["Marking", "What it communicates"],
            rows: [
              ["Threshold markings", "Beginning of the runway available for landing — parallel white bars"],
              ["Runway numbers", "Magnetic heading rounded to nearest 10° — e.g., Runway 09 points ~090°"],
              ["Displaced threshold", "Landing in that direction starts farther down. Pavement before the threshold is available for takeoff in either direction and landing from the opposite direction."],
              ["Hold short lines", "Where aircraft must stop before entering active runway — double solid, double dashed"],
              ["Centerline", "Dashed white line down the middle of the runway"]
            ]
          },
          {
            type: "callout",
            title: "Why it matters",
            text: "Knowing which direction the runway faces helps you anticipate where aircraft will come from. Runway 27 is aligned roughly 270° magnetic. Traffic landing on Runway 27 approaches from the east and travels west, the same direction as departures on Runway 27."
          }
        ],
        sources: [aimRunwayMarkingsSource]
      },
      {
        id: "m5-6",
        kicker: "Airport Lighting",
        title: "Airport Lighting at Night",
        blocks: [
          {
            type: "paragraph",
            text: "Airport lighting helps pilots find the airport at night and navigate the taxi and runway environment. Understanding these lights helps drone pilots anticipate aircraft movements in the dark."
          },
          {
            type: "table",
            headers: ["Light system", "What it looks like"],
            rows: [
              ["Rotating beacon", "White/green flashing — marks a civilian land airport. White/green alternating."],
              ["Military beacon", "White/green/white — two white flashes between green. Military airfield."],
              ["Runway edge lights", "White lights along runway edges. Turns amber near the departure end."],
              ["PAPI/VASI", "Visual glide slope indicators — red/white light pattern shows if you are high, low, or on glide path."],
              ["REIL", "Runway End Identifier Lights — synchronized flashing lights at runway threshold."],
              ["Taxiway lights", "Blue edge lights along taxiways. Green centerline in some cases."]
            ]
          },
          {
            type: "image",
            src: "/images/charts/obstacle-symbols.png",
            alt: "FAA Chart Users' Guide airport beacon symbols and isolated location markers",
            caption: "FAA Chart Users' Guide — airport beacon symbols. Rotating beacons help identify airports at night. Green/white = civilian land airport."
          },
          {
            type: "callout",
            title: "Part 107 night ops",
            text: "Your anti-collision light must be visible for 3 SM. Airport beacons are not just landmarks — they mean an airport is nearby. Plan accordingly."
          }
        ],
        sources: [
          { label: "FAA AIM 2-1: Airport Lighting Aids", href: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_1.html" },
          faaSuasSource,
          ecfrNightOpsSource,
        ]
      },
      {
        id: "m5-7",
        kicker: "CTAF & UNICOM",
        title: "CTAF vs. UNICOM — Don't Confuse Them",
        blocks: [
          {
            type: "paragraph",
            text: "CTAF is the designated traffic advisory frequency at an airport without an operating tower. UNICOM is a nongovernment air-ground station that may provide airport advisories and information. A UNICOM frequency can also be designated as the CTAF."
          },
          {
            type: "bullets",
            items: [
              "CTAF calls can include position, traffic pattern entry, and landing intentions.",
              "UNICOM can provide local information such as wind direction and the recommended runway.",
              "MULTICOM on 122.9 MHz is used for self-announcements where there is no tower, flight service station, or UNICOM.",
              GOVERNED_FACTS.airportRadioAndTraffic.monitoring,
            ]
          },
          {
            type: "callout",
            title: "Authority to transmit",
            text: GOVERNED_FACTS.airportRadioAndTraffic.transmission
          }
        ],
        sources: airportRadioSources
      },
      {
        id: "m5-8",
        kicker: "Airport Signs",
        title: "Signs and Surface Markings at the Airport",
        blocks: [
          {
            type: "paragraph",
            text: "If your drone operation takes you onto or near an airport surface (with proper authorization), you need to understand surface signs and markings. Even if you never taxi a drone, these help interpret the airport environment."
          },
          {
            type: "table",
            headers: ["Sign/marking", "Color and meaning"],
            rows: [
              ["Runway hold position", "Red background with white text — mandatory stop. Do not cross without clearance."],
              ["ILS critical area", "Red and white — hold here when ILS is in use for that runway."],
              ["Taxiway direction", "Yellow background with black text and arrow — shows taxiway designations."],
              ["Runway distance remaining", "Black background with white numbers — thousands of feet remaining."],
              ["Mandatory instruction sign", "Red/white. Never cross unless cleared by ATC or when safe at non-towered fields."]
            ]
          },
          {
            type: "callout",
            title: "Drone context",
            text: "If you need to access controlled airport property for a drone operation, coordinate with the airport manager and ATC in advance. Never drive onto a movement area without clearance."
          }
        ],
        sources: [
          { label: "FAA AIM 2-3: Airport Marking Aids and Signs", href: aimRunwayMarkingsSource.href },
          ...airportTrafficSources,
        ]
      },
      {
        id: "m5-9",
        kicker: "Drone Near Airports",
        title: "Part 107 Considerations Near Airport Environments",
        blocks: [
          {
            type: "paragraph",
            text: "Airports create unique operating considerations for drone pilots — even when you are outside controlled airspace. Traffic density, altitude compression, and approach/departure corridors demand extra caution."
          },
          {
            type: "bullets",
            items: [
              "Class G areas near airports may have more manned traffic than you expect — especially near flight schools.",
              "Helicopters may use different traffic patterns or approaches. Check local procedures and scan beyond the fixed-wing pattern.",
              "Brief any visual observer on the expected traffic and how to report a potential conflict promptly.",
              GOVERNED_FACTS.airportRadioAndTraffic.trafficAvoidance,
            ]
          },
          {
            type: "callout",
            title: "If an aircraft could conflict",
            text: "Give way promptly and keep the drone well clear of the other aircraft. Land the drone safely if needed. Choose a different site or time if you cannot keep the operation clear of airport traffic."
          }
        ],
        sources: airportTrafficSources
      },
      {
        id: "m5-10",
        kicker: "Airport Workflow",
        title: "Preflight Airport Assessment Checklist",
        blocks: [
          {
            type: "diagram",
            title: "Airport proximity assessment",
            items: [
              "Check the sectional, current restrictions, and tower operating hours. Review the Chart Supplement for frequencies and local traffic patterns.",
              GOVERNED_FACTS.airspaceWeather.authorizationSummary,
              GOVERNED_FACTS.airportRadioAndTraffic.trafficAvoidance,
              GOVERNED_FACTS.airportRadioAndTraffic.monitoring,
            ]
          },
          {
            type: "callout",
            title: "When to change the plan",
            text: "Choose a different location or time if you cannot stay clear of traffic, takeoffs, and landings."
          }
        ],
        sources: [airportAirspaceSource, ...airportTrafficSources, ...airportRadioSources]
      }
    ]
  },
  {
    id: "6",
    number: 6,
    title: "Weather & Micrometeorology",
    description: "Weather sources, METARs, TAFs, density altitude, wind, clouds, fog, and thunderstorms.",
    estimatedMinutes: 45,
    topicArea: "Weather",
    slides: [
      {
        id: "m6-1",
        kicker: "Weather Sources",
        title: "Where Pilots Get Weather Information",
        blocks: [
          {
            type: "paragraph",
            text: "Every flight starts with a weather check. The FAA provides multiple official sources. Drone pilots must know where to get reliable, current weather before takeoff."
          },
          {
            type: "table",
            headers: ["Source", "What it provides"],
            rows: [
              ["METAR", "Routine aviation weather observation — updated hourly or as conditions change"],
              ["TAF", "Terminal Aerodrome Forecast — 24-30 hour forecast for specific airports"],
              ["AWOS/ASOS", "Automated weather stations at airports — real-time data and broadcast"],
              ["ATIS", "Automatic Terminal Information Service — towered airport conditions, updated hourly"],
              ["1800wxbrief.com", "FAA-contracted online weather briefing service for pilots"],
              ["Graphical Forecasts for Aviation (GFA)", "Regional forecasts for clouds, visibility, winds, and hazards. GFA replaced the text Area Forecast for the contiguous United States."]
            ]
          },
          {
            type: "image",
            src: "/images/charts/awos-asos.png",
            alt: "FAA Chart Users' Guide AWOS and ASOS automated weather broadcast symbols",
            caption: "FAA Chart Users' Guide — AWOS/ASOS symbols. These automated stations transmit real-time weather on discrete frequencies."
          },
          {
            type: "callout",
            title: "Part 107 rule",
            text: "You must check weather sources before flight. Part 107 requires at least 3 SM visibility. If conditions deteriorate during flight, you must land safely."
          }
        ],
        sources: [faaWeatherHandbookSource, graphicalForecastSource, faaSuasSource, ecfrOperatingLimitsSource]
      },
      {
        id: "m6-2",
        kicker: "METARs",
        title: "Decoding METARs — The Standard Weather Report",
        blocks: [
          {
            type: "paragraph",
            text: "METAR is the international standard format for aviation weather observations. Every pilot learns to decode these — and the FAA exam will test you on them."
          },
          {
            type: "table",
            headers: ["METAR component", "Example", "Meaning"],
            rows: [
              ["Station ID", "KCAE", "Columbia Metropolitan Airport"],
              ["Date/time", "061553Z", "6th day, 15:53 UTC"],
              ["Wind", "24012G18KT", "From 240° true at 12 knots, gusting 18"],
              ["Visibility", "10SM", "10 statute miles"],
              ["Weather", "-RA BR", "Light rain, mist"],
              ["Clouds", "BKN025 OVC040", "Broken at 2,500 ft AGL, overcast at 4,000 ft AGL"],
              ["Temp/Dew", "22/18", "Temperature 22°C, dew point 18°C"],
              ["Altimeter", "A2992", "29.92 inHg"]
            ]
          },
          {
            type: "callout",
            title: "Drone pilot focus",
            text: "Use the METAR as a nearby observation. Check conditions at the operating site. Part 107 applies visibility minimums at the control station and clearance to clouds, including scattered clouds that do not form a ceiling."
          }
        ],
        sources: [{ label: "FAA AIM 7-1: Meteorology", href: "https://www.faa.gov/air_traffic/publications/aim_html/chap7_section_1.html" }, ecfrOperatingLimitsSource]
      },
      {
        id: "m6-3",
        kicker: "TAFs",
        title: "TAFs — Weather Forecasts for Airports",
        blocks: [
          {
            type: "paragraph",
            text: "A TAF is a weather forecast for a specific airport, typically covering 24 hours. It uses similar abbreviations to METARs but projects future conditions. TAFs are updated four times daily."
          },
          {
            type: "bullets",
            items: [
              "TAFs use date/time groups (e.g., 0606/0706 = 6th at 06Z to 7th at 06Z).",
              "\"FM\" = from (abrupt change), \"BECMG\" = becoming (gradual change), \"TEMPO\" = temporary fluctuation.",
              "\"PROB30\" = 30% probability of a condition. Low probability, but still worth noting.",
              "Use forecast visibility and all cloud layers to plan. At the site, confirm visibility from the control station and the aircraft’s clearance from every cloud, including few or scattered layers.",
              "TAF amendments (AMD) mean the forecast changed significantly — check the amended version."
            ]
          },
          {
            type: "callout",
            title: "Operational use",
            text: "A TAF that shows deterioration in the afternoon means plan your flight for the morning. Don't fight the forecast — work with it."
          }
        ],
        sources: [faaWeatherHandbookSource]
      },
      {
        id: "m6-4",
        kicker: "Wind",
        title: "Wind — Direction, Speed, and Effects on Small UAS",
        blocks: [
          {
            type: "paragraph",
            text: "In a METAR or TAF, wind direction is where the wind comes from and is given in degrees true. Speed is in knots. For example, 24012KT means wind from 240° true at 12 knots. Tower runway wind and ATIS, ASOS, and AWOS voice broadcasts use magnetic north."
          },
          {
            type: "table",
            headers: ["Wind factor", "Effect on small UAS"],
            rows: [
              ["Headwind", "Increases time to destination, increases battery drain outbound"],
              ["Tailwind", "Decreases time to destination, may overshoot, reduces battery drain outbound"],
              ["Crosswind", "Affects stability, may cause drift — worst on launch and landing"],
              ["Gusts", "Sudden control demands — can overwhelm stabilization systems"],
              ["Wind shear", "Rapid change in wind speed/direction with altitude — dangerous"],
              ["Surface friction", "Wind at ground level is slower and more turbulent than wind at altitude"]
            ]
          },
          {
            type: "callout",
            title: "Safe limit",
            text: "Check your drone manual for its maximum wind rating. Most consumer drones handle 20-25 knots, but gusts near that limit are risky. When in doubt, don't fly."
          }
        ],
        sources: [{ label: "FAA AIM 7-1: Meteorology", href: "https://www.faa.gov/air_traffic/publications/aim_html/chap7_section_1.html" }, { label: "FAA AIM 4-3: Airport Operations", href: "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html" }]
      },
      {
        id: "m6-5",
        kicker: "Clouds & Ceilings",
        title: "Cloud Types, Coverage, and Clearance Requirements",
        blocks: [
          {
            type: "paragraph",
            text: "Clouds matter for two reasons under Part 107: cloud clearance minimums and visibility. Pilots report cloud coverage in oktas (eighths of sky), with key METAR codes: FEW (1-2/8), SCT scattered (3-4/8), BKN broken (5-7/8), OVC overcast (8/8)."
          },
          {
            type: "table",
            headers: ["Coverage code", "Coverage amount", "Part 107 meaning"],
            rows: [
              ["FEW", "1-2 oktas — few clouds", NON_CEILING_CLOUD_CLEARANCE_REMINDER],
              ["SCT", "3-4 oktas — scattered", NON_CEILING_CLOUD_CLEARANCE_REMINDER],
              ["BKN", "5-7 oktas — broken", "THIS IS A CEILING. Stay 500 ft below."],
              ["OVC", "8 oktas — overcast", "Ceiling. Stay 500 ft below."]
            ]
          },
          {
            type: "bullets",
            items: [
              "Part 107 cloud clearance: 500 ft below clouds, 2,000 ft horizontally from clouds.",
              describeCloudCeilingLimit(800),
              "Cloud types (cumulus, stratus, cirrus) tell you about stability, turbulence, and future weather.",
              "Towering cumulus = developing thunderstorms. Do not fly near them."
            ]
          },
          {
            type: "callout",
            title: "Exam trap",
            text: "With a cloud base at 1,200 ft AGL, the vertical clearance calculation gives 700 ft AGL. The standard 400 ft AGL limit is lower and still applies in this example. Check both limits and use the more restrictive one."
          }
        ],
        sources: [{ label: "FAA AIM 7-1: Meteorology", href: "https://www.faa.gov/air_traffic/publications/aim_html/chap7_section_1.html" }, ecfrOperatingLimitsSource]
      },
      {
        id: "m6-6",
        kicker: "Visibility",
        title: "Visibility — The 3 SM Rule and Its Limits",
        blocks: [
          {
            type: "paragraph",
            text: "Part 107 requires at least 3 statute miles visibility from the control station. This is a legal minimum — not a suggestion. If visibility drops below 3 SM during a flight, you must land."
          },
          {
            type: "table",
            headers: ["Condition", "METAR code", "Drone impact"],
            rows: [
              ["Haze", "HZ", "Reduces contrast — makes VLOS harder"],
              ["Mist", "BR", "Light fog — visibility 5/8 to 6 SM"],
              ["Fog", "FG", "Visibility below 5/8 SM — no-go for drones"],
              ["Smoke", "FU", "Similar to haze but may indicate nearby fires with TFR risk"],
              ["Rain", "RA (+ heavy, - light)", "Reduces visibility, may damage electronics if not weather-sealed"],
              ["Snow", "SN", "Very low visibility, cold battery issues, white-out risk"]
            ]
          },
          {
            type: "callout",
            title: "Practical check",
            text: "If you cannot clearly see an object 3 SM away, you cannot legally fly. Don't guess — use METAR data or visibility sensors."
          }
        ],
        sources: [faaWeatherHandbookSource, ecfrOperatingLimitsSource]
      },
      {
        id: "m6-7",
        kicker: "Density Altitude",
        title: "Density Altitude — The Silent Performance Killer",
        blocks: [
          {
            type: "paragraph",
            text: "Density altitude is pressure altitude corrected for non-standard temperature. In simple terms: it is how high the aircraft thinks it is, based on air density. High density altitude = thin air = reduced performance."
          },
          {
            type: "bullets",
            items: [
              "Hot + high + humid = the three H's of bad density altitude. All three reduce air density.",
              "Thin air means propellers generate less thrust and motors work harder.",
              "Higher power demand in thinner air can reduce endurance. Check performance data for the aircraft and conditions.",
              "Endurance loss varies by aircraft and conditions. Use manufacturer limits and leave a landing reserve.",
              "Density altitude affects takeoff, climb rate, maneuverability, and endurance."
            ]
          },
          {
            type: "callout",
            title: "Exam favorite",
            text: "The FAA loves asking what combination creates the highest density altitude. Answer: high temperature, high elevation, high humidity. Every time."
          }
        ],
        sources: [faaWeatherHandbookSource]
      },
      {
        id: "m6-8",
        kicker: "Fog & Low Ceilings",
        title: "Fog Formation and Low Ceiling Hazards",
        blocks: [
          {
            type: "paragraph",
            text: "Fog is a surface-based cloud that reduces visibility to less than 5/8 SM. It forms when temperature and dew point converge — typically overnight and early morning. Low ceilings compound the problem by limiting vertical clearance."
          },
          {
            type: "table",
            headers: ["Fog type", "How it forms"],
            rows: [
              ["Radiation fog", "Ground cools at night, cooling air above it. Clear skies, light wind. Burns off after sunrise."],
              ["Advection fog", "Warm moist air moves over a cold surface. Common near coasts. Can persist all day."],
              ["Upslope fog", "Moist air is forced up terrain. Cools as it rises. Common in mountains."],
              ["Steam fog", "Cold air over warm water. Looks like steam rising."]
            ]
          },
          {
            type: "callout",
            title: "Drone decision",
            text: "If fog is forecast to clear by 10 AM, do not launch at 8 AM hoping it will clear early. Wait for actual conditions — not forecast conditions — to meet Part 107 minimums."
          }
        ],
        sources: [faaWeatherHandbookSource]
      },
      {
        id: "m6-9",
        kicker: "Thunderstorms",
        title: "Thunderstorms — Three Stages, Three Reasons to Stay Away",
        blocks: [
          {
            type: "paragraph",
            text: "Thunderstorms go through three lifecycle stages: cumulus (building), mature (most dangerous), and dissipating. All three stages present hazards to small UAS. The FAA expects you to recognize and avoid them."
          },
          {
            type: "table",
            headers: ["Stage", "Characteristics", "Drone hazard"],
            rows: [
              ["Cumulus (building)", "Updrafts dominate. Towering clouds. No precipitation yet.", "Strong updrafts can loft a drone well above 400 ft AGL."],
              ["Mature", "Updrafts + downdrafts + precipitation + possible hail. This is the dangerous stage.", "Downdrafts/microbursts can force a drone to the ground. Lightning. Hail."],
              ["Dissipating", "Downdrafts dominate. Precipitation tapers off.", "Still turbulent. Residual wind shear."]
            ]
          },
          {
            type: "bullets",
            items: [
              "Lightning can strike up to 10 miles from the storm center — outside visible rain.",
              "Microbursts can exceed 6,000 ft/min descent — no drone can out-climb this.",
              "Hail can destroy propellers, camera gimbals, and airframe in seconds.",
              "If you hear thunder, you are within lightning range. Land immediately."
            ]
          },
          {
            type: "callout",
            title: "Zero tolerance",
            text: "There is no safe distance from a thunderstorm for a small UAS. If storms are in the area, cancel or delay the flight."
          }
        ],
        sources: [faaWeatherHandbookSource]
      },
      {
        id: "m6-10",
        kicker: "Weather Workflow",
        title: "The Complete Preflight Weather Checklist for Drone Pilots",
        blocks: [
          {
            type: "diagram",
            title: "Weather briefing sequence",
            items: [
              "Check METARs for the operating area and nearest airport — note visibility, wind, ceiling, temperature.",
              "Check TAFs for the operating period — look for deterioration trends.",
              "Check the Graphical Forecasts for Aviation and convective outlooks for thunderstorm potential.",
              "Check NOTAMs for any weather-related restrictions or equipment outages.",
              "Calculate density altitude if operating above 1,000 ft MSL or in high temperatures.",
              "Make the go/no-go decision: if any parameter violates Part 107 minimums, no-go."
            ]
          },
          {
            type: "callout",
            title: "Professional standard",
            text: "A written weather briefing takes 5 minutes. Defending a violation to the FAA takes months. The math is simple."
          }
        ],
        sources: [faaWeatherHandbookSource, graphicalForecastSource, ecfrPreflightSource]
      }
    ]
  },
  {
    id: "7",
    number: 7,
    title: "Drone Flight Operations",
    description: "Preflight planning, checklists, performance factors, emergencies, lost link, and battery safety.",
    estimatedMinutes: 35,
    topicArea: "Operations",
    slides: [
      {
        id: "m7-1",
        kicker: "Preflight Planning",
        title: "Preflight Planning Is a Regulatory Requirement",
        blocks: [
          {
            type: "paragraph",
            text: "Before flight, § 107.49 requires the remote pilot in command (PIC) to assess the operating environment, brief everyone directly involved, and confirm the aircraft is ready for the planned operation."
          },
          {
            type: "bullets",
            items: [
              "Assess local weather, airspace, flight restrictions, nearby people and property, and other ground hazards. Consider risks both in the air and on the ground. Check relevant NOTAMs and TFRs.",
              "Brief everyone directly participating on conditions, emergency and contingency procedures, individual roles and responsibilities, and potential hazards.",
              GOVERNED_FACTS.preflightAndPayload.controlLinks,
              GOVERNED_FACTS.preflightAndPayload.availablePower,
              GOVERNED_FACTS.preflightAndPayload.securePayload,
              "For flights conducted over people under Subpart D, confirm the aircraft meets the requirements for its category under § 107.110, § 107.120(a), § 107.130(a), or § 107.140, as applicable."
            ]
          },
          {
            type: "callout",
            title: "Professional standard",
            text: "A written checklist or preflight log can help you catch missed steps and record your decisions. Section 107.49 does not require a written log."
          }
        ],
        sources: [ecfrPreflightSource]
      },
      {
        id: "m7-2",
        kicker: "Checklists",
        title: "Use Checklists the Way Professional Aviators Do",
        blocks: [
          {
            type: "paragraph",
            text: "Checklists reduce human error. Even experienced pilots miss steps without them. For drone operations, a simple but complete checklist covers preflight, takeoff, in-flight monitoring, landing, and post-flight."
          },
          {
            type: "table",
            headers: ["Checklist phase", "What it covers"],
            rows: [
              ["Preflight", "Weather, airspace and restrictions, site risks, crew briefing, aircraft inspection, and aircraft eligibility if operating over people under Subpart D"],
              ["Pre-takeoff", "Home point and RTH settings checked if equipped, manufacturer-required equipment checks, and VLOS confirmed"],
              ["In-flight", "Battery monitoring, signal strength, airspeed, altitude, attitude, surrounding airspace scan"],
              ["Landing", "Approach clear, landing zone clear of people and obstacles, ground effect awareness"],
              ["Post-flight", "Battery cooling, data offload, damage inspection, maintenance log update, flight log entry"]
            ]
          },
          {
            type: "bullets",
            items: [
              GOVERNED_FACTS.preflightAndPayload.controlLinks,
              GOVERNED_FACTS.preflightAndPayload.availablePower,
              GOVERNED_FACTS.preflightAndPayload.securePayload,
            ]
          }
        ],
        sources: [ecfrPreflightSource]
      },
      {
        id: "m7-3",
        kicker: "Loading & Performance",
        title: "Check Weight, Balance, and Aircraft Performance",
        blocks: [
          {
            type: "paragraph",
            text: "Your drone's performance is not constant. Temperature, altitude, payload weight, battery age, wind, and flight mode all affect range, endurance, speed, and maneuverability. The pilot must account for all of these."
          },
          {
            type: "callout",
            title: "Check the center of gravity (CG)",
            text: `${GOVERNED_FACTS.loadingPerformance.balance} A payload mounted off-center or allowed to shift can move the CG and reduce stability or control margin even when total weight is within limits. A multirotor may need unequal motor thrust just to hold level when a payload creates a lateral imbalance. A forward CG generally improves a conventional fixed-wing aircraft’s pitch stability but may raise stall speed and increase trim drag in cruise. An aft CG reduces pitch stability and can make stall recovery harder.`
          },
          {
            type: "table",
            headers: ["Performance factor", "How it affects flight"],
            rows: [
              ["Payload weight", "More weight = shorter flight time, slower climb, reduced maneuverability"],
              ["Battery temperature", "Cold can reduce available power and endurance. Follow the manufacturer’s charging and flight temperature limits."],
              ["Altitude / density altitude", "Lower air density reduces available thrust. Higher power demand can shorten endurance."],
              ["Wind (headwind)", "Slower groundspeed outbound, faster return — plan for asymmetric battery use"],
              ["Wind (tailwind)", "Faster outbound, slower return — you may not have enough battery to get back"],
              ["Flight mode", "Sport/high-speed modes drain battery faster; GPS modes are more efficient"]
            ]
          },
          {
            type: "callout",
            title: "Worked example with manufacturer performance data",
            text: "Suppose the manufacturer’s performance data allows a 1.2 kg payload in mild conditions and 0.8 kg at the planned hot, high-elevation site. A camera and mount totaling 0.9 kg exceed the site limit by 0.1 kg. Use a lighter load or replan for conditions within the aircraft’s limits. Then verify weight and balance and check that the planned flight leaves a landing reserve. These example limits are for practice."
          },
          {
            type: "callout",
            title: "Fixed-wing turns and stall speed",
            text: `Load factor is the ratio of lift to aircraft weight. In a level turn, the wing must produce more lift as bank increases to keep enough lift acting upward. ${GOVERNED_FACTS.loadingPerformance.fixedWingTurn} For a coordinated, level turn, load factor equals 1 ÷ cos(bank angle). Stall speed scales with the square root of load factor, so a 30-knot stall speed at 1 G becomes about 42 knots in this turn at the same weight and configuration. A wing stalls when it exceeds its critical angle of attack. For multirotors, use the manufacturer’s limits and procedures.`
          },
          {
            type: "callout",
            title: "Return-to-home planning",
            text: "Plan for a slower return into the wind and enough energy left for landing. Use the aircraft’s performance, the wind, and your landing reserve to decide when to turn back. A fixed battery percentage cannot account for those conditions."
          }
        ],
        sources: [
          { label: OFFICIAL_REGULATORY_SOURCES.loadingStudyGuide.title, href: OFFICIAL_REGULATORY_SOURCES.loadingStudyGuide.url },
          { label: OFFICIAL_REGULATORY_SOURCES.preflightPayload.title, href: OFFICIAL_REGULATORY_SOURCES.preflightPayload.url },
          { label: "FAA AC 61-67C: Stall and Spin Awareness Training", href: "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_61-67C__CHG_1.pdf" },
          FAA_UAS_ACS_SOURCE,
        ]
      },
      {
        id: "m7-4",
        kicker: "Battery Safety",
        title: "Lithium Polymer Battery Safety",
        blocks: [
          {
            type: "paragraph",
            text: "Nearly all small UAS use lithium polymer (LiPo) or lithium-ion batteries. These are energy-dense and potentially hazardous if mishandled. The FAA and manufacturers both emphasize battery safety."
          },
          {
            type: "bullets",
            items: [
              "Inspect batteries before each flight: swelling, damage, puffing, or corrosion = do not fly.",
              "Use the battery manufacturer’s storage charge and temperature settings.",
              "Never charge batteries unattended or immediately after flight — let them cool first.",
              "Protect battery terminals from short circuits and follow the carrier’s applicable transport requirements.",
              "Cold can reduce available battery power and endurance. Follow the manufacturer’s temperature limits for storage, charging, and launch.",
              "A puffed battery is a fire waiting to happen. Dispose of it properly — do not attempt to 'fix' it."
            ]
          },
          {
            type: "callout",
            title: "Emergency protocol",
            text: "A lithium battery fire can produce intense heat, toxic smoke, and reignition. Move people to safety, call 911, and follow the site emergency plan. Reduce the risk by following the manufacturer’s handling and charging instructions."
          }
        ],
        sources: [
          { label: "FAA PackSafe: Lithium Batteries", href: "https://www.faa.gov/hazmat/packsafe/lithium-batteries" },
          { label: "U.S. Fire Administration: Lithium-ion battery safety", href: "https://www.usfa.fema.gov/a-z/lithium-ion-batteries/community-education/" },
        ]
      },
      {
        id: "m7-5",
        kicker: "Lost Link",
        title: "Lost Link and Return-to-Home Procedures",
        blocks: [
          {
            type: "paragraph",
            text: "Lost link occurs when the drone loses communication with the controller — due to distance, interference, or terrain. Every Part 107 pilot must understand what their aircraft will do and what they should do when this happens."
          },
          {
            type: "table",
            headers: ["Lost link element", "What the pilot must know"],
            rows: [
              ["RTH altitude", "Choose a route and height that clear terrain and obstacles and comply with authorization, altitude, and cloud-clearance limits"],
              ["RTH behavior", "Does it climb to RTH alt, fly home, then descend? Or descend at current position? Know your drone."],
              ["Signal recovery", "Most drones re-link when back in range — the pilot can cancel RTH and resume manual control"],
              ["Battery during RTH", "If lost link happens far away, the drone may not have enough battery to return — plan around this"],
              ["Emergency landing", "If RTH fails or battery is critical, know where the drone will auto-land and assess site safety pre-flight"]
            ]
          },
          {
            type: "callout",
            title: "Preflight must-do",
            text: "Verify how the manufacturer measures return height and what the aircraft will do after lost link. If no return path clears obstacles within the applicable limits, change the flight plan before takeoff."
          }
        ],
        sources: [ecfrPreflightSource, ecfrOperatingLimitsSource]
      },
      {
        id: "m7-6",
        kicker: "Emergency Procedures",
        title: "Emergency Procedures for Small UAS",
        blocks: [
          {
            type: "paragraph",
            text: "Emergencies in drone operations happen fast. The difference between a controlled outcome and a bad day is whether you rehearsed the response before you needed it."
          },
          {
            type: "callout",
            title: "Emergency authority and reporting under § 107.21",
            text: `${GOVERNED_FACTS.inFlightEmergency.deviation} ${GOVERNED_FACTS.inFlightEmergency.report} Separately, check whether the event triggers the safety-event reporting requirements in § 107.9.`
          },
          {
            type: "paragraph",
            text: "Example: A battery failure requires an immediate landing. If the safest available response requires a deviation from a Part 107 rule, limit the deviation to what is needed to handle the emergency. Return to compliance as soon as you can do so safely."
          },
          {
            type: "table",
            headers: ["Emergency scenario", "Recommended immediate action"],
            rows: [
              ["Loss of control", "Stop stick input, assess attitude. If uncontrolled, initiate emergency landing if safe."],
              ["Flyaway", "Switch to ATTI mode if available. Kill motors as last resort over a clear area."],
              ["Low battery critical", "Initiate immediate landing. Do not try to 'make it back' — land safely wherever possible."],
              ["Manned aircraft incursion", "Descend immediately. Do not climb. Land as soon as safe."],
              ["Person or vehicle in landing zone", "Abort landing. Climb and orbit until zone is clear or divert to alternate landing site."],
              ["Fire or smoke on aircraft", "Land immediately away from people, structures, and flammable material."]
            ]
          },
          {
            type: "callout",
            title: "Priority order",
            text: "In every emergency, the priority is: protect people on the ground first, protect other aircraft second, protect property third."
          }
        ],
        sources: [
          { label: OFFICIAL_REGULATORY_SOURCES.inFlightEmergency.title, href: OFFICIAL_REGULATORY_SOURCES.inFlightEmergency.url },
          { label: OFFICIAL_REGULATORY_SOURCES.safetyEventReporting.title, href: OFFICIAL_REGULATORY_SOURCES.safetyEventReporting.url },
        ]
      },
      {
        id: "m7-7",
        kicker: "Crew & VO",
        title: "Visual Observers and Crew Coordination",
        blocks: [
          {
            type: "paragraph",
            text: "A visual observer extends the remote PIC's situational awareness. Under Part 107, a visual observer is optional. When used, the observer and the rest of the crew have specific sight and coordination duties."
          },
          {
            type: "bullets",
            items: [
              VLOS_ABILITY_REQUIREMENT,
              VLOS_WHO_MAINTAINS_IT,
              "The remote PIC, person at the controls, and visual observer must maintain effective communication with one another at all times.",
              "A visual observer cannot extend the flight beyond the pilot’s visual line of sight under the standard rule. Spacing out observers does not remove the crew’s requirement to be able to see the drone.",
              "The VO does not relieve the remote PIC of responsibility for safe operation.",
              "Brief the VO on emergency procedures, lost link plan, and airspace boundaries before flight.",
              "If the VO loses sight of the aircraft, they must call it out immediately."
            ]
          },
          {
            type: "callout",
            title: "Crew concept",
            text: "The best VO knows aviation. They can call 'Cessna at your ten o'clock, low' before you hear the engine. That is worth more than any equipment."
          }
        ],
        sources: [ecfrVlosSource, { label: "eCFR: 14 CFR § 107.33 Visual Observer", href: "https://www.ecfr.gov/current/title-14/part-107/section-107.33" }]
      },
      {
        id: "m7-8",
        kicker: "Flight Modes",
        title: "Understanding Flight Modes and Their Limits",
        blocks: [
          {
            type: "paragraph",
            text: "Most modern drones offer multiple flight modes — GPS, ATTI, sport, cinematic. Each mode changes how the aircraft responds to inputs, how it handles wind, and what automated features are active."
          },
          {
            type: "table",
            headers: ["Flight mode", "Characteristics", "Operational use"],
            rows: [
              ["GPS / P-Mode", "Position hold, speed limited, obstacle avoidance active", "Standard for most Part 107 ops — stable and predictable"],
              ["ATTI Mode", "GPS off — altitude hold only, aircraft drifts with wind", "Fallback if GPS fails. Requires active piloting. Harder in wind."],
              ["Sport Mode", "Maximum speed and agility. Obstacle avoidance disabled.", "Faster response. Drains battery faster. Higher crash risk."],
              ["Cinematic / Tripod", "Very slow, smooth movements. Speed and sensitivity reduced.", "Inspection work. Tight spaces. Not for general transit flying."]
            ]
          },
          {
            type: "callout",
            title: "Know your aircraft",
            text: "Some drones will switch to ATTI mode automatically if GPS is lost — and the handling changes dramatically. Practice ATTI flying before you need it."
          }
        ],
        sources: [ecfrPreflightSource]
      },
      {
        id: "m7-9",
        kicker: "Night Operations",
        title: "Night Flying Under Part 107",
        blocks: [
          {
            type: "paragraph",
            text: "Part 107 night operations are permitted without a waiver — IF you meet specific requirements. This was a significant rule change, but it does not mean night flying is casual."
          },
          {
            type: "bullets",
            items: [
              NIGHT_TRAINING_REQUIREMENT,
              NIGHT_LIGHTING_SUMMARY,
              "VLOS is harder at night — position lights tell you where the drone is but not its attitude or direction.",
              "Depth perception is degraded in darkness. Obstacles are harder to judge.",
              GOVERNED_FACTS.nightVision.darkAdaptation,
            ]
          },
          {
            type: "callout",
            title: "Risk escalation",
            text: "Everything is harder at night: spotting traffic, judging distance, finding a landing zone in an emergency. Plan conservatively."
          }
        ],
        sources: [ecfrNightOpsSource, faaAeromedicalSource]
      },
      {
        id: "m7-10",
        kicker: "Ops Workflow",
        title: "The Complete Operational Flight Cycle",
        blocks: [
          {
            type: "diagram",
            title: "Mission cycle for Part 107 operations",
            items: [
              "Planning: Weather, airspace, NOTAMs, site assessment, crew briefing.",
              "Preflight: Aircraft and battery inspection, RTH altitude set, home point confirmed.",
              "Takeoff: Hover check, control response verified, visual observer scanning.",
              "Mission: Monitor battery, signal, conditions. If anything degrades, reassess.",
              "Recovery: Initiate return at planned battery threshold. Land into the wind.",
              "Post-flight: Log flight, inspect aircraft, note anomalies, file any reports."
            ]
          },
          {
            type: "callout",
            title: "Continuous loop",
            text: "Good operations are a cycle, not a checklist you do once. Assess, fly, reassess, adapt. This is what the FAA means by 'aeronautical decision-making.'"
          }
        ],
        sources: [ecfrPreflightSource]
      }
    ]
  },
  {
    id: "8",
    number: 8,
    title: "Aeronautical Decision-Making & CRM",
    description: "DECIDE, PAVE, IMSAFE, hazardous attitudes, risk matrices, and crew resource management.",
    estimatedMinutes: 30,
    topicArea: "Operations",
    slides: [
      {
        id: "m8-1",
        kicker: "ADM Fundamentals",
        title: "Aeronautical Decision-Making Is Your Job",
        blocks: [
          {
            type: "paragraph",
            text: "Aeronautical decision-making (ADM) is a systematic approach to the mental process used by pilots to consistently determine the best course of action in response to a given set of circumstances. The FAA considers it essential for safety — especially for remote pilots."
          },
          {
            type: "bullets",
            items: [
              "ADM is not instinct. It is a trained, practiced skill.",
              "Good decisions come from recognizing hazards, assessing risk, and choosing the safest option.",
              "Bad decisions often come from time pressure, complacency, or failing to recognize changing conditions.",
              "The FAA exam tests ADM through scenario-based questions — not just rote memory."
            ]
          },
          {
            type: "callout",
            title: "Drone relevance",
            text: "A drone pilot cannot rely on ATC to keep them safe. The remote PIC makes every safety decision independently. ADM is your first and last line of defense."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-2",
        kicker: "DECIDE Model",
        title: "The DECIDE Decision-Making Model",
        blocks: [
          {
            type: "paragraph",
            text: "DECIDE is a six-step decision-making framework used by pilots to process problems systematically. It works for preflight planning, in-flight contingencies, and post-flight analysis."
          },
          {
            type: "table",
            headers: ["Step", "Meaning", "Drone example"],
            rows: [
              ["Detect", "Recognize that something has changed", "Battery is draining faster than expected"],
              ["Estimate", "Determine the need to react", "At current rate, won't make it back to planned landing zone"],
              ["Choose", "Pick the safest outcome", "Divert to alternate landing site B"],
              ["Identify", "Identify actions to achieve that outcome", "Turn north, descend to 200 ft, reduce speed"],
              ["Do", "Execute the actions", "Execute the divert immediately"],
              ["Evaluate", "Monitor the result and adjust if needed", "Battery rate normalized — continue to alternate site B"]
            ]
          },
          {
            type: "callout",
            title: "Practice this",
            text: "DECIDE works in seconds. The more you practice it on the ground, the faster it works in the air."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-3",
        kicker: "PAVE Checklist",
        title: "PAVE — A Preflight Risk Assessment Tool",
        blocks: [
          {
            type: "paragraph",
            text: "PAVE divides risk into four categories: Pilot, Aircraft, enVironment, and External pressures. Running through PAVE before every flight helps identify hazards you might otherwise overlook."
          },
          {
            type: "table",
            headers: ["PAVE element", "Questions to ask"],
            rows: [
              ["Pilot", "Am I fit to fly? IMSAFE check. Recent experience? Currency?"],
              ["Aircraft", "Is the aircraft in a condition for safe operation? Check inspections, battery health, and configuration."],
              ["enVironment", "Weather, airspace, terrain, obstacles, people, NOTAMs, TFRs, time of day?"],
              ["External pressures", "Am I rushing? Client pressure? Social media pressure? 'Get-there-itis'?"]
            ]
          },
          {
            type: "callout",
            title: "Honest answer",
            text: "The most dangerous external pressure is usually self-imposed. 'I drove all the way out here' is not a reason to fly in bad conditions."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-4",
        kicker: "IMSAFE",
        title: "IMSAFE — The Pilot Fitness Self-Check",
        blocks: [
          {
            type: "paragraph",
            text: "IMSAFE is the standard pilot self-assessment: Illness, Medication, Stress, Alcohol, Fatigue, and Emotion. If any factor is compromised, do not fly."
          },
          {
            type: "table",
            headers: ["IMSAFE factor", "Self-check question"],
            rows: [
              ["Illness", "Am I sick? Even a cold degrades performance."],
              ["Medication", "Have I taken any medication that could impair cognition or reaction time?"],
              ["Stress", "Am I dealing with significant stress that could distract me?"],
              ["Alcohol", "Has it been at least 8 hours since my last drink? (And: am I under the influence?)"],
              ["Fatigue", "Am I tired? Fatigue impairs judgment as much as alcohol."],
              ["Emotion", "Am I angry, upset, or emotionally compromised?"]
            ]
          },
          {
            type: "callout",
            title: "Part 107 rule",
            text: "Alcohol: at least 8 hours from bottle to throttle. But the real standard is higher — impairment at any level is disqualifying."
          }
        ],
        sources: [faaDecisionMakingSource, ecfrPart107AlcoholSource, ecfrPart91AlcoholSource]
      },
      {
        id: "m8-5",
        kicker: "Hazardous Attitudes",
        title: "The Five Hazardous Attitudes — And Their Antidotes",
        blocks: [
          {
            type: "paragraph",
            text: "The FAA identifies five hazardous attitudes that lead to poor pilot decision-making. Each has a specific antidote — a counter-thought that the pilot can use to recognize and correct the attitude."
          },
          {
            type: "table",
            headers: ["Attitude", "What it sounds like", "Antidote"],
            rows: [
              ["Anti-authority", "\"The rules don't apply to me\"", "\"Follow the rules. They are usually right.\""],
              ["Impulsivity", "\"Do something — quickly!\"", "\"Not so fast. Think first.\""],
              ["Invulnerability", "\"It won't happen to me\"", "\"It could happen to me.\""],
              ["Macho", "\"I can handle it — watch this\"", "\"Taking chances is foolish.\""],
              ["Resignation", "\"There's nothing I can do\"", "\"I'm not helpless. I can make a difference.\""]
            ]
          },
          {
            type: "callout",
            title: "Exam favorite",
            text: "The FAA absolutely tests the five hazardous attitudes. Memorize each one and its antidote. Macho and Invulnerability are the most commonly tested."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-6",
        kicker: "Risk Management",
        title: "Risk Matrices and Accepting vs. Mitigating Risk",
        blocks: [
          {
            type: "paragraph",
            text: "Risk management means identifying hazards, assessing the likelihood and severity of bad outcomes, and taking action to reduce risk to an acceptable level. Some risks can be eliminated; others must be managed."
          },
          {
            type: "bullets",
            items: [
              "A risk matrix plots likelihood (probable, possible, unlikely) against severity (catastrophic, critical, marginal, negligible).",
              "High likelihood + high severity = unacceptable risk. Do not fly.",
              "Moderate risk can be mitigated: e.g., flying near water? Add float gear and stay higher.",
              "Low risk is acceptable with standard procedures.",
              "Document your risk assessment. If something goes wrong, your assessment proves you thought about it."
            ]
          },
          {
            type: "callout",
            title: "Operational reality",
            text: "No flight has zero risk. The goal is not to eliminate risk — it is to reduce it to a level where the benefits of the operation outweigh the remaining hazard."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-7",
        kicker: "CRM",
        title: "Crew Resource Management for Drone Teams",
        blocks: [
          {
            type: "paragraph",
            text: "Crew Resource Management (CRM) is the effective use of all available resources — people, equipment, and information — to ensure safe and efficient operations. For drone pilots, CRM applies any time you have a visual observer, payload operator, or support crew."
          },
          {
            type: "table",
            headers: ["CRM principle", "Application for drone ops"],
            rows: [
              ["Communication", "Clear, standardized callouts. \"Aircraft left, low, one mile\""],
              ["Task allocation", "PIC flies, VO scans for traffic, payload operator manages camera"],
              ["Briefings", "Pre-mission brief covers emergency procedures, lost link, and go/no-go criteria"],
              ["Assertiveness", "Any crew member can and must call out hazards — regardless of rank or experience"],
              ["Debrief", "Post-mission: what went well, what could improve, any anomalies logged"]
            ]
          },
          {
            type: "callout",
            title: "Transfer prior experience",
            text: "If you have used formal crew coordination in another field, apply the same habits here: clear roles, standardized callouts, and a structured debrief."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-8",
        kicker: "Get-There-Itis",
        title: "Get-There-Itis — The Most Common Killer in Aviation",
        blocks: [
          {
            type: "paragraph",
            text: "Get-there-itis is the compulsion to complete a flight despite conditions that should prevent it. It has killed more pilots than most mechanical failures. It applies equally to drone pilots."
          },
          {
            type: "bullets",
            items: [
              "Client is waiting. You drove two hours. The light is perfect. You already told them the shots would be done today.",
              "These are all external pressures — and none of them matter if conditions are unsafe.",
              "Recognize the pressure, name it, and use your decision models (DECIDE, PAVE) to override it.",
              "Every pilot has felt it. The professional pilots override it. The others become statistics.",
              "Having a pre-established go/no-go criteria removes emotion from the decision."
            ]
          },
          {
            type: "callout",
            title: "Simple rule",
            text: "If you would not fly if no one was watching, you should not fly because someone is watching."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-9",
        kicker: "Scenario ADM",
        title: "ADM in Real Drone Operations",
        blocks: [
          {
            type: "paragraph",
            text: "ADM frameworks are tools, not checklists you fill out once. The key skill is recognizing when conditions have changed — and having the discipline to reassess."
          },
          {
            type: "table",
            headers: ["Scenario", "What ADM looks like"],
            rows: [
              ["Wind picks up mid-flight", "Reassess — is endurance still adequate? Is control stable? Should I land early?"],
              ["Battery draining faster than planned", "Run DECIDE: detect the anomaly, estimate consequences, choose a closer landing zone"],
              ["Unfamiliar person approaches, asking questions", "CRM: brief your VO to handle the person while you focus on flying"],
              ["Client asks for a risky shot", "PAVE check — is this external pressure? What is my go/no-go criteria?"]
            ]
          },
          {
            type: "callout",
            title: "Muscle memory",
            text: "ADM is like stick-and-rudder skills. It gets better with practice. Run through scenarios on the ground so your brain has seen them before."
          }
        ],
        sources: [faaDecisionMakingSource]
      },
      {
        id: "m8-10",
        kicker: "ADM Workflow",
        title: "Building Your Personal ADM Routine",
        blocks: [
          {
            type: "diagram",
            title: "Personal ADM workflow",
            items: [
              "Preflight: Run PAVE and IMSAFE. Identify hazards. Set go/no-go criteria.",
              "Pre-takeoff: Final weather check. Confirm all mitigations are in place.",
              "In-flight: Continuously scan for changes. Run DECIDE for any anomaly.",
              "Hazard recognition: If you see a hazardous attitude in yourself, use the antidote.",
              "Post-flight: Debrief. Did anything surprise me? What would I do differently?"
            ]
          },
          {
            type: "callout",
            title: "Make it yours",
            text: "The FAA gives you frameworks. Your job is to internalize them until they become automatic. That is what 'professionalism' looks like."
          }
        ],
        sources: [faaDecisionMakingSource]
      }
    ]
  },
  {
    id: "9",
    number: 9,
    title: "Physiology",
    description: "Alcohol, drugs, fatigue, vision, illusions, hypoxia, hyperventilation, and motion sickness.",
    estimatedMinutes: 22,
    topicArea: "Operations",
    slides: [
      {
        id: "m9-1",
        kicker: "Alcohol & Drugs",
        title: "Alcohol, Drugs, and Part 107",
        blocks: [
          {
            type: "paragraph",
            text: "For alcohol and drug fitness, § 107.27 makes the remote PIC, person manipulating the controls, and visual observer subject to § 91.17. Its prohibitions are independent: no alcohol within 8 hours, no operation while under the influence, no drug use that affects faculties contrary to safety, and no alcohol concentration of 0.04 or greater in blood or breath."
          },
          {
            type: "table",
            headers: ["Substance rule", "Part 107 requirement"],
            rows: [
              ["Alcohol — time", "No consumption within 8 hours before operating"],
              ["Alcohol — influence", "No operation while under the influence, even after 8 hours"],
              ["Alcohol — concentration", "No operation at 0.04 or greater in a blood or breath specimen"],
              ["Prescription drugs", "If the label says 'do not operate machinery,' do not fly"],
              ["OTC medication", "Even common medications (antihistamines, cold medicine) can impair"],
              ["Any substance", "If it affects your judgment, coordination, or alertness — you are grounded"]
            ]
          },
          {
            type: "callout",
            title: "8-hour rule is a floor, not a ceiling",
            text: "Even if 8 hours have passed, if you still feel any effect from alcohol — you are not legal to fly. 'Hung over' is impaired."
          }
        ],
        sources: [ecfrPart107AlcoholSource, ecfrPart91AlcoholSource]
      },
      {
        id: "m9-2",
        kicker: "Fatigue",
        title: "Fatigue — The Invisible Threat",
        blocks: [
          {
            type: "paragraph",
            text: "Fatigue degrades reaction time, attention, and decision-making as severely as alcohol — but pilots often underestimate it. Long drives to a job site, early mornings, and back-to-back flights compound fatigue."
          },
          {
            type: "bullets",
            items: [
              "Fatigue causes: reduced vigilance, slower reaction time, impaired judgment, and tunnel vision.",
              "Fatigue is cumulative — multiple short nights add up.",
              "Drone operations appear 'low effort,' but sustained concentration is mentally draining.",
              "Recognize the signs: yawning, head-nodding, difficulty tracking the aircraft.",
              "The only cure for fatigue is rest. Caffeine does not restore decision-making ability."
            ]
          },
          {
            type: "callout",
            title: "Self-check",
            text: "If you would not want a fatigued surgeon operating on you, do not be a fatigued pilot operating a drone over people."
          }
        ],
        sources: [faaAeromedicalSource]
      },
      {
        id: "m9-3",
        kicker: "Vision",
        title: "Vision and Visual Illusions",
        blocks: [
          {
            type: "paragraph",
            text: "Your eyes are your primary instrument — Part 107 demands VLOS with unaided vision. But vision is fallible. The FAA expects you to understand visual limitations and common illusions."
          },
          {
            type: "table",
            headers: ["Vision factor", "How it affects drone ops"],
            rows: [
              ["Empty-field myopia", "In featureless sky or water, eyes focus 10-30 ft ahead — you may not spot distant traffic"],
              ["Dark adaptation", GOVERNED_FACTS.nightVision.darkAdaptation],
              ["Night blind spot", GOVERNED_FACTS.nightVision.offCenterViewing],
              ["Autokinesis", "A stationary light against a dark background appears to move — confusing at night"],
              ["Relative motion illusion", "A slow-moving object against a stationary background may appear stationary"],
              ["Size-distance illusion", "Your drone looks larger when close — you may misjudge its distance from obstacles"]
            ]
          },
          {
            type: "callout",
            title: "VLOS reality",
            text: "See and avoid means see, interpret, decide, and act. If you see a dot but cannot determine its direction of flight, you have not achieved see-and-avoid."
          }
        ],
        sources: [faaAeromedicalSource, ecfrVlosSource]
      },
      {
        id: "m9-4",
        kicker: "Hypoxia",
        title: "Hypoxia — Oxygen Deprivation",
        blocks: [
          {
            type: "paragraph",
            text: "Hypoxia is a deficiency of oxygen reaching the body's tissues. While most drone pilots operate at low altitude, the FAA includes hypoxia in Part 107 training because some operations occur at elevation."
          },
          {
            type: "table",
            headers: ["Hypoxia type", "Cause", "Drone relevance"],
            rows: [
              ["Hypoxic hypoxia", "Reduced oxygen at altitude — typically above 10,000 ft", "Pilots flying in mountains or high desert"],
              ["Hypemic hypoxia", "Blood cannot carry oxygen — carbon monoxide poisoning", "Operating near running engines, generators, or in enclosed spaces"],
              ["Stagnant hypoxia", "Blood flow restricted — G-forces, cold, tight clothing", "Rare for drone ops but included for situational awareness"],
              ["Histotoxic hypoxia", "Cells cannot use oxygen — alcohol or drug impairment", "Ties directly to the alcohol and drug rules"]
            ]
          },
          {
            type: "callout",
            title: "Drone context",
            text: "Assess your own elevation and environment. High terrain and generator exhaust can affect the pilot on the ground."
          }
        ],
        sources: [faaAeromedicalSource]
      },
      {
        id: "m9-5",
        kicker: "Hyperventilation",
        title: "Hyperventilation and Stress Response",
        blocks: [
          {
            type: "paragraph",
            text: "Hyperventilation is excessive breathing rate/depth, often triggered by stress or anxiety. It reduces CO2 in the blood, causing lightheadedness, tingling, and sometimes panic. It can happen on the ground or in flight."
          },
          {
            type: "bullets",
            items: [
              "Symptoms: lightheadedness, tingling in fingers and lips, muscle spasms, feeling of suffocation.",
              "Hypoxia can cause some of the same symptoms. Rapid breathing, tingling, and lightheadedness do not establish the cause.",
              "Stop the operation safely if symptoms interfere with flying. Rapid breathing can have causes other than anxiety. Seek medical help if symptoms are severe, persist, or the cause is unclear.",
              "Hyperventilation can lead to panic, which leads to poor decisions — the chain breaks at the first link."
            ]
          },
          {
            type: "callout",
            title: "Prevention",
            text: "If you feel anxious before a flight, do not launch. Run through IMSAFE. Address the stress, then reassess."
          }
        ],
        sources: [{ label: "ANZCOR: First Aid Management of Rapid Breathing", href: "https://www.anzcor.org/home/first-aid/guideline-9-2-8-first-aid-management-of-rapid-breathing-including-panic-attack" }]
      },
      {
        id: "m9-6",
        kicker: "Motion & Disorientation",
        title: "Motion Sickness and Spatial Disorientation",
        blocks: [
          {
            type: "paragraph",
            text: "Motion sickness is not just for passengers. Drone pilots can experience it from watching FPV feeds, head movement while tracking the aircraft, or vestibular conflicts. Spatial disorientation occurs when your senses give conflicting information."
          },
          {
            type: "table",
            headers: ["Condition", "Symptoms and response"],
            rows: [
              ["Motion sickness", "A moving camera feed can conflict with your sense of being stationary and cause nausea, dizziness, or sweating."],
              ["Loss of orientation", "Use a fixed horizon or ground reference to regain orientation. If the aircraft’s attitude or direction is hard to judge, execute the planned safe recovery or landing."],
              ["Flicker effects", "If flashes or glare cause visual discomfort or disorientation, recover the aircraft safely and address the distraction before flying again."]
            ]
          },
          {
            type: "callout",
            title: "Pilot action",
            text: "If you feel disoriented while flying, stop the maneuver and land safely as soon as practical. If a qualified second pilot is available, use your briefed handoff procedure."
          }
        ],
        sources: [faaAeromedicalSource]
      },
      {
        id: "m9-7",
        kicker: "Dehydration & Heat",
        title: "Dehydration and Heat Stress",
        blocks: [
          {
            type: "paragraph",
            text: "Dehydration and heat stress can impair concentration and decision-making during outdoor drone operations."
          },
          {
            type: "bullets",
            items: [
              "Dehydration impairs concentration, short-term memory, and reaction time.",
              "Heat stress causes fatigue, dizziness, and nausea — symptoms that make flying unsafe.",
              "Bring water. Seek shade. Use a hat. These are not luxury items — they are pilot equipment.",
              "Your drone battery also hates heat. If you are uncomfortably hot standing still, your battery is struggling in flight."
            ]
          },
          {
            type: "callout",
            title: "Plan for hot conditions",
            text: "Plan water, shade, and breaks. Reschedule when the crew cannot stay cool or work safely."
          }
        ],
        sources: [faaAeromedicalSource]
      },
      {
        id: "m9-8",
        kicker: "Physiology Workflow",
        title: "Physiological Self-Assessment Before Every Flight",
        blocks: [
          {
            type: "diagram",
            title: "Physiological readiness checklist",
            items: [
              "Alcohol: Has it been at least 8 hours? Do I feel any residual effect?",
              "Medication: Have I taken anything that warns against operating machinery?",
              "Fatigue: Am I well-rested? Would I feel safe driving a car right now?",
              "Vision: Can I clearly see objects at the planned operating distance? Night-adapted if flying in darkness?",
              "Hydration and heat: Am I prepared for the weather conditions?",
              "Overall: If any answer concerns me, I do not fly until it is resolved."
            ]
          },
          {
            type: "callout",
            title: "Simple standard",
            text: "The FAA standard is simple: if your physical or mental condition makes safe operation questionable, the only legal action is not flying."
          }
        ],
        sources: [faaAeromedicalSource]
      }
    ]
  },
  {
    id: "10",
    number: 10,
    title: "Maintenance & Preflight Inspection",
    description: "Condition for safe operation, inspection habits, batteries, firmware, and maintenance records.",
    estimatedMinutes: 25,
    topicArea: "Operations",
    slides: [
      {
        id: "m10-1",
        kicker: "Safe Condition",
        title: "Condition for Safe Operation",
        blocks: [
          {
            type: "paragraph",
            text: "Part 107 requires the remote pilot in command to ensure the small UAS is in a condition for safe operation before every flight. Do not operate if the small UAS is not in a condition for safe operation. If it becomes unsafe during flight, discontinue the operation."
          },
          {
            type: "bullets",
            items: [
              "\"Condition for safe operation\" means the aircraft is free of defects that could affect safe flight.",
              "This includes physical condition, firmware status, battery health, and configuration.",
              "The FAA can ask: 'How did you determine the aircraft was safe to fly?' Have an answer.",
              "If you discover a defect during inspection, document it and ground the aircraft until resolved."
            ]
          },
          {
            type: "callout",
            title: "Pilot in command",
            text: "The remote PIC bears ultimate responsibility. You cannot delegate the determination that the aircraft is safe — you make the call."
          }
        ],
        sources: maintenanceSources
      },
      {
        id: "m10-2",
        kicker: "Preflight Inspection",
        title: "The Systematic Preflight Walk-Around",
        blocks: [
          {
            type: "paragraph",
            text: "Every manned pilot does a preflight walk-around. Drone pilots should too. A systematic inspection catches issues before they become emergencies."
          },
          {
            type: "table",
            headers: ["Inspection area", "What to check"],
            rows: [
              ["Airframe / arms", "Cracks, loose joints, deformation. Flex and inspect. Any creaking = ground."],
              ["Propellers", "Check for chips, cracks, deformation, and loose mounting."],
              ["Motors", "Spin freely? Grinding or resistance? Debris inside? Check by hand before powering on."],
              ["Gimbal / camera", "Moves freely? Lens clean? No obstruction to gimbal range of motion?"],
              ["Landing gear", "Secure? Cracks? Will it absorb a hard landing?"],
              ["Sensors", "Obstacle avoidance sensors clean and unobstructed? Lens covers intact?"]
            ]
          },
          {
            type: "callout",
            title: "If you find a damaged propeller",
            text: `${GOVERNED_FACTS.safeOperation.damagedPropeller} ${GOVERNED_FACTS.safeOperation.propellerCompatibility}`
          }
        ],
        sources: maintenanceSources
      },
      {
        id: "m10-3",
        kicker: "Battery Inspection",
        title: "Battery Health Check Before Every Flight",
        blocks: [
          {
            type: "paragraph",
            text: "Batteries are the most failure-prone component on a small UAS. A thorough battery check is the single most important preflight step."
          },
          {
            type: "bullets",
            items: [
              "Visual: Any swelling, puffing, deformation, or discoloration? Any of these = do not use.",
              "Connectors: Bent pins, corrosion, loose fit? Clean and check every time.",
              "Charge level: Fully charged for the planned flight? Verify, do not assume.",
              "Cell balance: Check individual cell voltages if your charger displays them. Large imbalance = battery is failing.",
              "Age and cycles: Batteries degrade with use. A battery with 200+ cycles may have significantly reduced capacity.",
              "Temperature: Follow the aircraft and battery manufacturer’s limits before flight or charging."
            ]
          },
          {
            type: "callout",
            title: "Replace on condition",
            text: "There is no fixed replacement interval for drone batteries. Replace when capacity degrades noticeably, when internal resistance rises, or at the first sign of physical change."
          }
        ],
        sources: maintenanceSources
      },
      {
        id: "m10-4",
        kicker: "Firmware",
        title: "Firmware, Software, and Configuration Management",
        blocks: [
          {
            type: "paragraph",
            text: "Drone firmware updates can fix bugs, add features, or change behavior. Part 107 pilots must know what version their aircraft is running and whether updates affect safety or performance."
          },
          {
            type: "table",
            headers: ["Firmware consideration", "Best practice"],
            rows: [
              ["Check before flight", "Verify current firmware version. Check release notes for known issues."],
              ["Update timing", "Do not update firmware immediately before a paying job — test first."],
              ["Settings reset", "Firmware updates may reset RTH altitude, max altitude, and other settings. Verify after updates."],
              ["Geofencing", "Updates may change geofencing behavior. Confirm your authorized location is not newly restricted."],
              ["App version", "Ensure the controller app is compatible with the aircraft firmware version."]
            ]
          },
          {
            type: "callout",
            title: "Operational rule",
            text: "If a firmware update changes flight behavior, you must understand the change before flying with it. Read the release notes."
          }
        ],
        sources: maintenanceSources
      },
      {
        id: "m10-5",
        kicker: "Maintenance Records",
        title: "Documentation and Maintenance Logs",
        blocks: [
          {
            type: "paragraph",
            text: "Ordinary Part 107 operations have no general maintenance logbook mandate. Category 4 operations over people have specific maintenance and recordkeeping requirements under § 107.140."
          },
          {
            type: "bullets",
            items: [
              "Log every flight: date, location, duration, battery used, any anomalies.",
              "Log every maintenance action: prop replacement, firmware update, repair, battery replacement.",
              "Log every inspection: preflight findings, post-flight damage assessment.",
              "Good records answer the FAA's questions before they ask them: 'When did you last inspect this aircraft?'",
              "A maintenance history also helps you spot patterns — recurring issues, aging components, performance trends."
            ]
          },
          {
            type: "callout",
            title: "CYA",
            text: "Document maintenance to show what was done, when it was done, and who did it. For Category 4, follow the rule’s specific requirements."
          }
        ],
        sources: [{ label: "eCFR: 14 CFR § 107.140 Category 4 Operations", href: "https://www.ecfr.gov/current/title-14/part-107/section-107.140" }]
      },
      {
        id: "m10-6",
        kicker: "Post-Flight",
        title: "Post-Flight Inspection and Data Review",
        blocks: [
          {
            type: "paragraph",
            text: "The flight does not end when the motors stop. A post-flight inspection catches damage that occurred during flight and feeds into the next preflight."
          },
          {
            type: "table",
            headers: ["Post-flight step", "What to do"],
            rows: [
              ["Visual inspection", "Check for new damage, debris ingestion, insect strikes on props/leading edges"],
              ["Battery check", "Temperature, swelling, voltage. Let batteries cool before charging."],
              ["Data offload", "Download flight logs and media. Review for anomalies."],
              ["Firmware notes", "Did the aircraft behave differently than expected? Note it."],
              ["Storage", "Remove battery for storage. Fold arms if applicable. Store in a dry, cool location."]
            ]
          },
          {
            type: "callout",
            title: "Continuous cycle",
            text: "Post-flight IS preflight for the next mission. What you find today prevents a problem tomorrow."
          }
        ],
        sources: maintenanceSources
      },
      {
        id: "m10-7",
        kicker: "Common Defects",
        title: "Common Wear Items and Failure Points",
        blocks: [
          {
            type: "paragraph",
            text: "Every drone platform has known wear items. Knowing yours — and inspecting them deliberately — separates professional operators from hobbyists."
          },
          {
            type: "bullets",
            items: [
              "Propeller hubs: Stress fractures at the hub are invisible until they fail. Inspect under good light.",
              "Motor bearings: Gradual wear creates vibration that degrades video and eventually causes failure.",
              "Battery connectors: Repeated plug/unplug cycles wear connectors. Loose connection = voltage sag in flight.",
              "Gimbal dampeners: Rubber isolators degrade in heat and UV. Replace annually in heavy-use aircraft.",
              "Arm pivots and latches: Folding mechanisms wear. A loose arm in flight changes aerodynamics instantly.",
              "Landing gear mounts: Hard landings crack attachment points. Inspect after every rough touchdown."
            ]
          },
          {
            type: "callout",
            title: "Preventive replacement",
            text: "Replace wear items on a schedule, not just when they fail. A propeller that has hit something once should be replaced — period."
          }
        ],
        sources: maintenanceSources
      },
      {
        id: "m10-8",
        kicker: "Inspection Workflow",
        title: "The Complete Inspection Routine",
        blocks: [
          {
            type: "diagram",
            title: "Inspection sequence for every flight",
            items: [
              "Pre-power: Visual airframe inspection, prop check, motor spin test, battery visual check.",
              "Power-on: Confirm home point, RTH altitude, battery level, firmware version, sensor status.",
              "Startup: Motor start sound check. Any unusual vibration? Shut down and inspect.",
              "After preflight confirms the aircraft is safe to fly, follow the manufacturer’s procedures for any flight checks.",
              "Post-flight: Visual re-inspection, battery removal, damage assessment, log entry.",
              "If anything fails any step: the aircraft is grounded until the issue is resolved and re-inspected."
            ]
          },
          {
            type: "callout",
            title: "Trust but verify",
            text: "Your drone's self-diagnostics are helpful but incomplete. They cannot detect a cracked propeller hub. Your eyes can."
          }
        ],
        sources: maintenanceSources
      }
    ]
  },
  {
    id: "11",
    number: 11,
    title: "Practice Exams",
    description: "Timed exams, review flags, topic weighting, explanations, and weak-area identification.",
    estimatedMinutes: 120,
    topicArea: "Operations",
    slides: [
      {
        id: "m11-1",
        kicker: "Exam Structure",
        title: "The Real Part 107 Exam — What You're Training For",
        blocks: [
          {
            type: "paragraph",
            text: `The FAA Unmanned Aircraft General – Small (UAG) test presents ${UAG_QUESTION_COUNT_SUMMARY}, with a ${GOVERNED_FACTS.acsWeighting.testingTimeMinutes}-minute limit. You need 70% (42 scored answers correct) to pass. Check the testing provider for scheduling and fees.`
          },
          {
            type: "table",
            headers: ["Exam fact", "What it means for you"],
            rows: [
              [`${GOVERNED_FACTS.acsWeighting.testingTimeMinutes} minutes`, "Budget time to answer all questions and review the ones you flagged."],
              ["70% passing score", "You can miss 18 scored questions and still pass."],
              ["Multiple-choice format", "Read each of the three answer choices and select the best answer."],
              ["FAA testing supplement", "Figure questions can use the FAA-CT-8080-2H supplement or on-screen graphics from current FAA charts. The FAA says candidates continue to have access to the supplement during the transition. The proctor determines allowed test aids."],
              ["Identification", "Check the UAG Applicant Information Bulletin for valid identification and address verification requirements."]
            ]
          },
          {
            type: "callout",
            title: "The goal",
            text: "Pass the real test on the first attempt. Re-tests cost time and money. This practice exam module trains you to walk in ready."
          }
        ],
        sources: [
          UAG_BLUEPRINT_SOURCE,
          { label: OFFICIAL_REGULATORY_SOURCES.faaUagFiguresAdvisory.title, href: OFFICIAL_REGULATORY_SOURCES.faaUagFiguresAdvisory.url },
          faaSampleQuestionsSource,
        ]
      },
      {
        id: "m11-2",
        kicker: "Topic Weighting",
        title: "Know Where the Points Are",
        blocks: [
          {
            type: "paragraph",
            text: "The FAA weights topic areas on the exam. Not every subject gets equal questions. Focus your study time where the points are densest."
          },
          {
            type: "table",
            headers: ["Topic area", "Approximate weight", "Priority"],
            rows: [
              ["Regulations", UAG_TOPIC_WEIGHTS.regulations, "Part 107 rules, privileges, and limitations"],
              ["Airspace & Requirements", UAG_TOPIC_WEIGHTS.airspace, "Airspace, authorization, and flight restrictions"],
              ["Weather", UAG_TOPIC_WEIGHTS.weather, "Sources, METARs, TAFs, and effects on performance"],
              ["Loading & Performance", UAG_TOPIC_WEIGHTS.loadingPerformance, "Aircraft loading and performance"],
              ["Operations", UAG_TOPIC_WEIGHTS.operations, "Procedures, ADM, airports, and maintenance"]
            ]
          },
          {
            type: "callout",
            title: "Study strategy",
            text: "Regulations has the largest share of scored questions. Use the five topic weights and your practice results to plan study time."
          }
        ],
        sources: [UAG_BLUEPRINT_SOURCE]
      },
      {
        id: "m11-3",
        kicker: "Test Strategy",
        title: "A Battle-Tested Test-Taking Strategy",
        blocks: [
          {
            type: "diagram",
            title: "Three-pass approach to the exam",
            items: [
              "Pass 1: Answer every question you know immediately. Skip the hard ones. Flag uncertain answers.",
              "Pass 2: Return to flagged questions. Eliminate obviously wrong answers first. If still uncertain, go with your first instinct.",
              "Pass 3: Review all answers if time permits. Check for misread questions, changed unit conversions (SM vs NM, AGL vs MSL).",
              "Throughout: Watch the clock. If you spend more than 3 minutes on one question, flag it and move on."
            ]
          },
          {
            type: "bullets",
            items: [
              "Read every answer choice before selecting. The FAA often includes one nearly-correct distractor.",
              "Check whether the question gives values in AGL or MSL, statute or nautical miles, or local or UTC time.",
              "If you genuinely do not know, eliminate the impossible answers and guess from the remainder. Never leave a question blank."
            ]
          }
        ]
      },
      {
        id: "m11-4",
        kicker: "Using the Platform",
        title: "How to Use This Platform's Practice Exam",
        blocks: [
          {
            type: "paragraph",
            text: "The timed practice exam uses 60 scored questions with the current UAG topic mix. You can flag and change answers until submission or time expires."
          },
          {
            type: "bullets",
            items: [
              "Take the exam under real conditions: no distractions, no phone, no open reference tabs.",
              "Use the flag feature for questions you are unsure about — exactly as you will on test day.",
              "Review the topic breakdown on the results page. Weak areas (low percentage) are your study target.",
              "Track your score over multiple attempts. A rising trend means your studying is working.",
              "Aim for 85%+ consistently on practice exams before scheduling the real test."
            ]
          },
          {
            type: "callout",
            title: "Don't memorize the practice bank",
            text: "When you start scoring high because you have seen all the questions, you are no longer testing knowledge — you are testing memory. Switch to fresh question pools or increase the difficulty."
          }
        ]
      },
      {
        id: "m11-5",
        kicker: "Common Traps",
        title: "Common Exam Traps and How to Avoid Them",
        blocks: [
          {
            type: "table",
            headers: ["Trap type", "Example", "How to beat it"],
            rows: [
              ["Unit confusion", "Switching SM to NM, AGL to MSL, knots to mph", "Circle the units in the question. Answer in those units."],
              ["'NOT' questions", "\"Which of the following is NOT required?\"", "Read the NOT. Flip the question mentally before answering."],
              ["Nearly correct distractor", "Answer B sounds right but swaps one number", "Read every choice before picking. The difference is often one word."],
              ["Weather code trick", "METAR report with multiple cloud layers", "BKN/OVC = ceiling. SCT/FEW = not a ceiling. Count the oktas."],
              ["Airspace boundary", "\"Can you fly here?\" with sectional excerpt", "Trace the boundary line. Read the shelf label. Apply authorization rules."]
            ]
          },
          {
            type: "callout",
            title: "Slow down",
            text: "The FAA builds traps that catch fast readers. The pilot who finishes in 40 minutes and misses 20 questions fails. The pilot who uses 90 minutes and scores 85% passes."
          }
        ]
      },
      {
        id: "m11-6",
        kicker: "Results Analysis",
        title: "Reading Your Results Like a Coach",
        blocks: [
          {
            type: "paragraph",
            text: "Your practice exam results page gives you a topic-by-topic breakdown. This is your study roadmap. Do not just look at the overall score — look at where you lost points."
          },
          {
            type: "table",
            headers: ["Result pattern", "What it means", "Corrective action"],
            rows: [
              ["High Regs, low Airspace", "You know the rules but cannot read charts", "Spend extra time in Modules 3 and 4"],
              ["High Airspace, low Weather", "You read charts well but misread METARs", "Revisit Module 6 — practice decoding METARs daily"],
              ["All scores borderline (65-75%)", "You know a little about everything but not enough", "Start with Regulations, which has the largest share, then use your results to prioritize other gaps"],
              ["One topic dramatically below others", "You have a blind spot", "Run the flashcards for that module, then re-quiz"]
            ]
          },
          {
            type: "callout",
            title: "Continuous improvement",
            text: "Each exam attempt is a diagnostic. The goal is not '85% once.' The goal is '85% or higher, consistently, across multiple attempts with fresh questions.'"
          }
        ],
        sources: [UAG_BLUEPRINT_SOURCE]
      },
      {
        id: "m11-7",
        kicker: "Study Schedule",
        title: "A 2-Week Study Plan for First-Time Test Takers",
        blocks: [
          {
            type: "diagram",
            title: "Two-week intensive study plan",
            items: [
              "Days 1-3: Modules 1-2 (Orientation and Regulations). Take Module 1 and 2 quizzes.",
              "Days 4-5: Modules 3-4 (Airspace and Sectional Charts). Practice reading real sectionals.",
              "Days 6-7: Modules 5-6 (Airports and Weather). Decode 10 METARs and 5 TAFs from real data.",
              "Days 8-9: Modules 7-10 (Operations, ADM, Physiology, Maintenance). Take all module quizzes.",
              "Days 10-12: Practice exams — one full exam per day. Review weak areas between each attempt.",
              "Days 13-14: Targeted review of weakest topics. Final practice exam. If 85%+, schedule the real test."
            ]
          },
          {
            type: "callout",
            title: "Adjust to you",
            text: "If you already know a topic area well, skip ahead. If one area is weak, spend extra days there. This is a template, not a contract."
          }
        ]
      },
      {
        id: "m11-8",
        kicker: "Ready to Test",
        title: "You Are Ready When This Is True",
        blocks: [
          {
            type: "bullets",
            items: [
              "You consistently score 85%+ on practice exams with fresh question pools.",
              "You can decode a METAR and TAF without looking up abbreviations.",
              "You can identify airspace classes, boundaries, and authorization requirements from a sectional chart excerpt.",
              "You know the five hazardous attitudes and their antidotes.",
              `You know the Part 107 operating limits: ${GOVERNED_FACTS.operatingLimitations.standardMaxAltitudeAglFeet} ft AGL, ${GOVERNED_FACTS.operatingLimitations.maxGroundspeedMph} mph, ${GOVERNED_FACTS.airspaceWeather.minimumVisibilitySm} SM visibility, less than ${GOVERNED_FACTS.operatingLimitations.smallUasWeightLimitPoundsExclusive} lb on takeoff, and the ${GOVERNED_FACTS.alcoholDrugRestrictions.lookbackHours}-hour alcohol rule.`,
              "You feel calm about the test — not because it is easy, but because you are prepared."
            ]
          },
          {
            type: "callout",
            title: "Final word",
            text: "The Part 107 test is a gate, not a wall. Walk through it with the confidence that comes from real preparation. You have the tools. Now use them."
          }
        ]
      }
    ]
  },
  {
    id: "12",
    number: 12,
    title: "Practical Flight Skills",
    description: "Drone hardware, controls, flight maneuvers, intelligent modes, camera settings, and simulators.",
    estimatedMinutes: 40,
    topicArea: "Operations",
    slides: [
      {
        id: "m12-1",
        kicker: "Hardware",
        title: "Know Your Aircraft Inside and Out",
        blocks: [
          {
            type: "paragraph",
            text: "A professional drone pilot knows their equipment the way a pilot knows their aircraft. You should understand every component, its function, its failure modes, and how it interacts with the rest of the system."
          },
          {
            type: "bullets",
            items: [
              "Flight controller: the brain — processes sensor data and pilot inputs to maintain stability.",
              "ESC (Electronic Speed Controller): translates flight controller commands into motor RPM.",
              "IMU (Inertial Measurement Unit): accelerometers and gyroscopes that sense attitude and movement.",
              "GPS/GLONASS module: positioning — requires clear sky view. Degraded near buildings and under tree canopy.",
              "Barometer: altitude reference. Sensitive to pressure changes and wind gusts at the sensor port.",
              "Obstacle avoidance sensors: infrared, ultrasonic, or visual. Each has range limits and blind spots."
            ]
          },
          {
            type: "callout",
            title: "Failure awareness",
            text: "Know what happens when each component fails. GPS loss = ATTI mode. IMU failure = uncontrollable. ESC failure = motor stops. You cannot respond to what you do not understand."
          }
        ]
      },
      {
        id: "m12-2",
        kicker: "Controls",
        title: "Stick-and-Rudder Skills for Drone Pilots",
        blocks: [
          {
            type: "paragraph",
            text: "Basic control inputs translate to aircraft movement: throttle (altitude), yaw (rotation), pitch (forward/back tilt), and roll (side tilt). Coordinated use of all four is what separates smooth pilots from jerky ones."
          },
          {
            type: "table",
            headers: ["Control input", "Aircraft response", "Common mistake"],
            rows: [
              ["Throttle up", "Aircraft climbs", "Over-controlling — small adjustments are smoother"],
              ["Yaw left/right", "Aircraft rotates on vertical axis", "Using yaw for turns instead of coordinated banked turns"],
              ["Pitch forward", "Aircraft tilts forward and moves ahead", "Pitching too aggressively — smooth acceleration looks better"],
              ["Roll left/right", "Aircraft tilts and slides sideways", "Rolling without adjusting throttle — you lose altitude in a bank"]
            ]
          },
          {
            type: "callout",
            title: "Practice drill",
            text: "Hover at 10 ft. Fly a figure-8 pattern maintaining constant altitude and speed. This single drill builds throttle, yaw, pitch, and roll coordination simultaneously."
          }
        ]
      },
      {
        id: "m12-3",
        kicker: "Flight Maneuvers",
        title: "Essential Flight Maneuvers for Professional Work",
        blocks: [
          {
            type: "paragraph",
            text: "Every commercial drone job requires specific maneuvers. Mastering these on demand — not just when conditions are perfect — is what clients pay for."
          },
          {
            type: "table",
            headers: ["Maneuver", "When you use it", "Key to doing it well"],
            rows: [
              ["Orbit / point of interest", "Real estate, inspection, cinematic shots", "Keep the subject centered while flying a perfect circle"],
              ["Fly-over / reveal", "Property tours, establishing shots", "Start low and tilted up, climb while pitching forward"],
              ["Top-down / nadir", "Mapping, roof inspection, orthomosaic capture", "Maintain consistent altitude and overlap — use grid patterns"],
              ["Dronie / pull-back", "Self-filming, group shots, event coverage", "Fly backward and upward while keeping subject framed"],
              ["Tracking shot", "Following vehicles, people, or animals", "Match subject speed smoothly. ActiveTrack helps but can fail"]
            ]
          },
          {
            type: "callout",
            title: "Rehearse before the job",
            text: "If a shot is critical, fly it once at a safe altitude to check framing and obstacles. Then fly it for real. The client sees the second take."
          }
        ]
      },
      {
        id: "m12-4",
        kicker: "Intelligent Modes",
        title: "Understanding and Trusting (But Not Over-Trusting) Automation",
        blocks: [
          {
            type: "paragraph",
            text: "Modern drones offer intelligent flight modes: ActiveTrack, Waypoints, Hyperlapse, QuickShots, and more. These are powerful tools — and potential traps if you do not understand their limitations."
          },
          {
            type: "bullets",
            items: [
              "ActiveTrack follows a subject visually. It can lose lock in low contrast, backlight, or when the subject passes behind obstacles.",
              "Waypoints fly a pre-programmed route. Obstacles that were not there during programming WILL be hit.",
              "QuickShots execute pre-programmed maneuvers. They do not check for traffic — that is still your job.",
              "Return-to-Home is automation. A bad RTH altitude setting turns it into automation that flies into a tower.",
              "Treat every automated mode as if it could fail at any moment. Keep your hands on the sticks."
            ]
          },
          {
            type: "callout",
            title: "Automation rule",
            text: "Automation assists the pilot. It does not replace the pilot. If you cannot fly the maneuver manually, you should not trust the automation to do it for you."
          }
        ]
      },
      {
        id: "m12-5",
        kicker: "Camera Settings",
        title: "Camera Basics for Drone Pilots",
        blocks: [
          {
            type: "paragraph",
            text: "Most commercial drone work is about the footage. Understanding basic camera settings makes the difference between usable results and wasted flight time."
          },
          {
            type: "table",
            headers: ["Setting", "What it controls", "Drone tip"],
            rows: [
              ["Shutter speed", "Motion blur — 2x frame rate is standard (1/60 for 30fps)", "Use ND filters in bright light to avoid overexposure"],
              ["ISO", "Sensor sensitivity — higher = more noise", "Keep as low as possible. 100-400 in daylight."],
              ["White balance", "Color temperature — match the light source", "Set manually. Auto WB shifts mid-shot and looks amateur."],
              ["Resolution & frame rate", "4K/30fps = standard. 60fps for slow motion.", "Higher frame rates need more light. Plan accordingly."],
              ["Photo interval", "Match capture timing to the planned mapping overlap", "Use the mapping software’s overlap guidance for the site and verify image coverage and sharpness."]
            ]
          },
          {
            type: "callout",
            title: "Pre-flight camera check",
            text: "Format the SD card. Set manual exposure. Confirm ND filter is on. Check focus. These 30 seconds save entire missions."
          }
        ]
      },
      {
        id: "m12-6",
        kicker: "Simulators",
        title: "Practice Without Risk Using Simulators",
        blocks: [
          {
            type: "paragraph",
            text: "Drone flight simulators let you practice maneuvers, emergency procedures, and new flight modes without risking your real aircraft. They are a professional development tool, not a toy."
          },
          {
            type: "bullets",
            items: [
              "Choose a simulator that supports your controller and the aircraft type or flight modes you want to practice.",
              "Practice ATTI mode extensively in the sim — it is hard to safely practice in real life.",
              "Simulate emergencies: lost link, low battery, flyaway. Build muscle memory.",
              "30 minutes of sim time per week maintains and improves stick skills, especially in bad-weather months."
            ]
          },
          {
            type: "callout",
            title: "Training mindset",
            text: "The best pilots in the world use simulators to stay sharp. You are not above it. Nobody is."
          }
        ]
      },
      {
        id: "m12-7",
        kicker: "Skill Workflow",
        title: "Building and Maintaining Your Flight Proficiency",
        blocks: [
          {
            type: "diagram",
            title: "Proficiency maintenance plan",
            items: [
              "Weekly: 2-3 real flights practicing specific maneuvers (orbits, reveals, tracking).",
              "Monthly: One full mission simulation — planning through post-flight, as if a client were watching.",
              "Quarterly: Fly in a new environment or condition you are less comfortable with (wind, urban, night).",
              "As needed: Simulator practice for emergency procedures and ATTI mode handling.",
              "Always: Log every flight. Note what went well and what needs work. Review your logs periodically."
            ]
          },
          {
            type: "callout",
            title: "Never stop learning",
            text: "The day you think you have nothing left to learn as a pilot is the day you become dangerous. Stay humble. Stay sharp."
          }
        ]
      }
    ]
  },
  {
    id: "13",
    number: 13,
    title: "Industry Pathways & Careers",
    description: "Career paths, drone services businesses, insurance, portfolios, and job search resources.",
    estimatedMinutes: 28,
    topicArea: "Operations",
    slides: [
      {
        id: "m13-1",
        kicker: "Career Landscape",
        title: "The Drone Industry Is Real and Growing",
        blocks: [
          {
            type: "paragraph",
            text: "The commercial drone industry has matured significantly. It is no longer just real estate photography. Opportunities exist in construction, inspection, surveying, public safety, agriculture, insurance, film, and defense contracting."
          },
          {
            type: "table",
            headers: ["Industry sector", "What drone pilots do"],
            rows: [
              ["Construction & Engineering", "Progress monitoring, site surveys, BIM integration, cut-fill analysis"],
              ["Infrastructure Inspection", "Cell towers, bridges, power lines, wind turbines, pipelines"],
              ["Real Estate & Marketing", "Property photos, video tours, 3D walkthroughs, community aerials"],
              ["Agriculture", "Crop health imaging (NDVI), livestock monitoring, drainage mapping, and Part 137 dispensing services"],
              ["Public Safety", "Search and rescue, fire scene documentation, accident reconstruction"],
              ["Defense & Government", "C-UAS, TTP development, test range operations, ISR support"]
            ]
          },
          {
            type: "callout",
            title: "Payload carriage and agricultural dispensing",
            text: `${GOVERNED_FACTS.preflightAndPayload.hazardousMaterial} ${GOVERNED_FACTS.preflightAndPayload.securePayload} Crop imaging or mapping without dispensing does not trigger Part 137. Applying a substance for crop nourishment or pest control is a different operation. ${GOVERNED_FACTS.preflightAndPayload.agriculturalDispensing}`
          }
        ],
        sources: [
          faaCommercialSource,
          ecfrPreflightSource,
          ...[
            OFFICIAL_REGULATORY_SOURCES.hazardousMaterialCarriage,
            OFFICIAL_REGULATORY_SOURCES.hazardousMaterialDefinition,
            OFFICIAL_REGULATORY_SOURCES.agriculturalOperationsDefinition,
            OFFICIAL_REGULATORY_SOURCES.agriculturalOperatorCertificate,
            OFFICIAL_REGULATORY_SOURCES.faaAgriculturalDispensing,
          ].map(({ title, url }) => ({ label: title, href: url })),
        ]
      },
      {
        id: "m13-2",
        kicker: "Business Setup",
        title: "Starting a Drone Services Business",
        blocks: [
          {
            type: "paragraph",
            text: "Many Part 107 pilots operate as independent contractors or small business owners. Setting up correctly from day one avoids legal, tax, and insurance headaches."
          },
          {
            type: "bullets",
            items: [
              "Business structure: LLC provides liability protection. Sole proprietorship is simpler but exposes personal assets.",
              "Insurance: At minimum, general liability. Hull insurance covers your aircraft. Many clients require proof of coverage.",
              "Contracts: Always use a written agreement. Scope of work, deliverables, payment terms, weather contingencies.",
              "Pricing: Charge for your expertise, not just your flight time. Planning, travel, editing, and deliverables are all billable.",
              "Portfolio: Build a website or reel showcasing your best work. Clients hire based on what they can see you have done."
            ]
          },
          {
            type: "callout",
            title: "Professional-development resources",
            text: "Small-business and workforce-development resources can help with business planning, mentoring, and local networking. Evaluate each program against your own goals."
          }
        ]
      },
      {
        id: "m13-3",
        kicker: "Certifications",
        title: "Additional Credentials That Increase Your Value",
        blocks: [
          {
            type: "paragraph",
            text: "A Part 107 certificate opens the door. Additional credentials open more doors — and higher rates."
          },
          {
            type: "table",
            headers: ["Credential", "What it adds"],
            rows: [
              ["FAA Part 61 (manned pilot)", "Deeper aviation knowledge and credibility"],
              ["Project management certification", "Project planning and delivery credibility"],
              ["Thermography certification", "Infrared inspection skills for solar, roofing, and electrical work"],
              ["FAA Part 107 recurrent", "Keeps aeronautical knowledge current"]
            ]
          },
          {
            type: "callout",
            title: "Amateur radio is not a commercial credential",
            text: "An amateur radio license does not authorize communications for compensation or in which the operator has a financial interest. Part 97 lists limited exceptions."
          }
        ],
        sources: [{
          label: "eCFR: 47 CFR § 97.113 Prohibited Transmissions",
          href: "https://www.ecfr.gov/current/title-47/part-97/section-97.113"
        }]
      },
      {
        id: "m13-4",
        kicker: "Job Search",
        title: "Finding Drone Work — Job Boards and Platforms",
        blocks: [
          {
            type: "paragraph",
            text: "Drone work comes through multiple channels: direct clients, staffing platforms, government contracts, and full-time employment. A smart job search uses all of them."
          },
          {
            type: "bullets",
            items: [
              "Look for current openings on the career pages of UAS operators, survey firms, utilities, and inspection companies.",
              "General platforms: Upwork (drone photography/video), Indeed/LinkedIn (search 'UAS' and 'Part 107').",
              "Government contracting: SAM.gov for federal contracts. State and local RFPs for infrastructure work.",
              "Networking: Build relationships through local aviation groups, industry events, and professional associations.",
              "Direct outreach: Contact construction companies, real estate agencies, and engineering firms. Most have never considered hiring a drone pilot. Show them what you can do."
            ]
          },
          {
            type: "callout",
            title: "Search deliberately",
            text: "Use job boards, USAJobs, direct company applications, and referrals as separate channels. Track applications and follow-up dates so opportunities do not get lost."
          }
        ]
      },
      {
        id: "m13-5",
        kicker: "Portfolio",
        title: "Building a Portfolio That Wins Clients",
        blocks: [
          {
            type: "paragraph",
            text: "Your portfolio is your resume in visual form. It does not need to be massive — it needs to show quality, variety, and professionalism."
          },
          {
            type: "table",
            headers: ["Portfolio element", "What to include"],
            rows: [
              ["Hero reel", "60-90 second highlight video showing your best shots across different scenarios"],
              ["Project case studies", "3-5 projects: what the client needed, how you executed, the result"],
              ["Before/after examples", "Mapping outputs, inspection findings, progress comparisons"],
              ["Equipment list", "What you fly and what you can deliver — builds trust with technical clients"],
              ["Credentials section", "Part 107, relevant technical credentials, and insurance coverage"]
            ]
          },
          {
            type: "callout",
            title: "Website vs social",
            text: "A simple website (even a single page) looks more professional than an Instagram-only presence. Use both — the website for serious clients, social for visibility."
          }
        ]
      },
      {
        id: "m13-6",
        kicker: "Rates & Contracts",
        title: "Pricing Your Work and Protecting Yourself",
        blocks: [
          {
            type: "paragraph",
            text: "Drone pilots range from $50/hour hobbyists to $250+/hour specialists. Your rate depends on your credentials, equipment, deliverables, and the value you provide — not just the time you spend flying."
          },
          {
            type: "bullets",
            items: [
              "Never quote an hourly 'flying rate.' Quote a project rate that includes planning, travel, flight time, editing, and deliverables.",
              "Typical real estate: $200-400 per property. Construction progress: $500-1,500/month retainer.",
              "Inspection work: $150-250/hour on-site. Mapping: $100-300/acre depending on resolution and deliverables.",
              "Specialized government and technical work varies widely by scope, contract terms, and required deliverables.",
              "Always have a contract. Scope creep is real — the contract defines what is and is not included."
            ]
          },
          {
            type: "callout",
            title: "Price the complete service",
            text: "Base pricing on scope, risk, planning, equipment, travel, processing, and deliverables—not flight time alone."
          }
        ]
      },
      {
        id: "m13-7",
        kicker: "Next Steps",
        title: "A Practical Professional-Development Roadmap",
        blocks: [
          {
            type: "diagram",
            title: "Build momentum in stages",
            items: [
              "Now: Complete this training program. Score 85%+ on practice exams. Schedule your Part 107 test.",
              "Next 30 days: Pass the Part 107 exam. Build your portfolio website. Start networking on LinkedIn.",
              "Next 90 days: Apply to roles in your target sector and attend an industry event or UAS conference.",
              "Ongoing: Track applications or client leads, maintain currency, and add portfolio examples from completed work."
            ]
          },
          {
            type: "callout",
            title: "Review and adjust",
            text: "Set a regular review date, measure progress, and choose the next concrete action based on current results."
          }
        ]
      }
    ]
  }
] satisfies Module[];

export const modules: Module[] = moduleBlueprints;

export function getModule(id: string) {
  return modules.find((courseModule) => courseModule.id === id);
}

export function getNextModule(id: string) {
  const index = modules.findIndex((courseModule) => courseModule.id === id);
  return index >= 0 ? modules[index + 1] : undefined;
}

export function getPreviousModule(id: string) {
  const index = modules.findIndex((courseModule) => courseModule.id === id);
  return index > 0 ? modules[index - 1] : undefined;
}
