export const DENVER_SECTIONAL_SOURCE = {
  label: "FAA Denver Sectional, October 29, 2026 edition",
  href: "https://aeronav.faa.gov/visual/10-29-2026/PDFs/Denver.pdf",
};

type QuestionFigure = {
  area: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  source: typeof DENVER_SECTIONAL_SOURCE;
};

const PUEBLO = {
  area: "Pueblo",
  src: "/images/charts/sectional-denver-2026-10-29-pueblo.webp",
  width: 800,
  height: 825,
  source: DENVER_SECTIONAL_SOURCE,
};

export const RIDGWAY_CHART = {
  area: "Ridgway",
  src: "/images/charts/sectional-denver-2026-10-29-montrose.webp",
  width: 595,
  height: 505,
  alt: "Sectional excerpt around Ridgway and Colona with a large blue 14 and a smaller raised 5 in the same chart quadrangle.",
  source: DENVER_SECTIONAL_SOURCE,
};

// A saved question ID refers to a specific edition and crop. Assign a new ID
// if a future chart changes what the learner needs to read or how it is scored.
const figures = new Map<string, QuestionFigure>([
  ["m4-q6", {
    ...PUEBLO,
    alt: "Pueblo sectional excerpt with the blue Pueblo Memorial runway symbol in the upper right and the 38-degree latitude parallel across the bottom.",
  }],
  ["m4-q7", {
    area: "Buckley",
    src: "/images/charts/sectional-denver-2026-10-29-centennial.webp",
    width: 630,
    height: 630,
    alt: "Denver sectional excerpt with a blue shelf label reading 120 over 75 immediately north of the Buckley Space Force Base label.",
    source: DENVER_SECTIONAL_SOURCE,
  }],
  ["m4-q8", {
    ...PUEBLO,
    alt: "Pueblo sectional excerpt with the obstacle south of Blende labeled 5335, then 500 in parentheses, followed by the word stacks.",
  }],
  ["m4-q9", {
    ...PUEBLO,
    alt: "Pueblo sectional excerpt with a dashed blue arc around the Pueblo Memorial runway symbol and a blue dashed box labeled 72 inside the arc.",
  }],
  ["m4-q10", RIDGWAY_CHART],
]);

export function getQuestionFigure(questionId: string) {
  return figures.get(questionId);
}
