import {
  GOVERNED_FACTS,
  OFFICIAL_REGULATORY_SOURCES,
} from "@/lib/regulatory-sources";

const { scoredQuestions, percentages } = GOVERNED_FACTS.acsWeighting;

export const UAG_TOPIC_WEIGHTS = {
  regulations: `${percentages.regulations}%`,
  airspace: `${percentages.airspace}%`,
  weather: `${percentages.weather}%`,
  loadingPerformance: `${percentages.loadingPerformance}%`,
  operations: `${percentages.operations}%`,
} as const;

export const UAG_SCORED_QUESTION_TARGETS = {
  Regulations: Math.round((scoredQuestions * percentages.regulations) / 100),
  Airspace: Math.round((scoredQuestions * percentages.airspace) / 100),
  Weather: Math.round((scoredQuestions * percentages.weather) / 100),
  "Loading & Performance": Math.round((scoredQuestions * percentages.loadingPerformance) / 100),
  Operations: Math.round((scoredQuestions * percentages.operations) / 100),
} as const;

export const UAG_WEIGHTING_QUESTION = {
  id: "m11-q2",
  prompt: "Which topic accounts for the largest share of the current UAG test?",
  answer: "Regulations",
  explanation: `The current UAG Applicant Information Bulletin gives Regulations the largest share at ${UAG_TOPIC_WEIGHTS.regulations}, followed by Operations at ${UAG_TOPIC_WEIGHTS.operations} and Airspace at ${UAG_TOPIC_WEIGHTS.airspace}.`,
} as const;

export const FAA_UAS_ACS_SOURCE = {
  label: OFFICIAL_REGULATORY_SOURCES.uasAcs.title,
  href: OFFICIAL_REGULATORY_SOURCES.uasAcs.url,
} as const;

export const UAG_BLUEPRINT_SOURCE = {
  label: OFFICIAL_REGULATORY_SOURCES.uagApplicantBulletin.title,
  href: OFFICIAL_REGULATORY_SOURCES.uagApplicantBulletin.url,
} as const;
