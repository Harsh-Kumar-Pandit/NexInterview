import { DSA_CATEGORIES } from "./problemBuilder.js";
import { PROBLEMS_PART_1 } from "./problemsPart1.js";
import { PROBLEMS_PART_2 } from "./problemsPart2.js";
import { PROBLEMS_PART_3 } from "./problemsPart3.js";
import { PROBLEMS_PART_4 } from "./problemsPart4.js";

export { DSA_CATEGORIES };

export const ALL_PROBLEMS = [
  ...PROBLEMS_PART_1,
  ...PROBLEMS_PART_2,
  ...PROBLEMS_PART_3,
  ...PROBLEMS_PART_4,
];

export const CURATED_100_PROBLEMS = ALL_PROBLEMS.filter(
  (p) => p.source === "curated-100"
);

export const PROBLEMS_BY_ID = Object.fromEntries(
  ALL_PROBLEMS.map((p) => [p.id, p])
);
