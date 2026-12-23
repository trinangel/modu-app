import { GRADE3_EXTRA_EXAMPLES } from "./vocabExamplesGrade3";
import { GRADE4_EXAMPLES } from "./vocabExamplesGrade4";
import { GRADE5_EXAMPLES } from "./vocabExamplesGrade5";
import { GRADE6_EXAMPLES } from "./vocabExamplesGrade6";

export interface VocabExampleEntry {
  en: string;
  ko: string;
}

/**
 * Grade-calibrated example sentences for all Grades 3–6 Key Words & Support Words
 * not already covered in `data/grade3Examples.ts` or `lib/vocab-database.ts`.
 * Lowest grade takes precedence if a key ever overlaps.
 */
export const VOCAB_EXAMPLES: Record<string, VocabExampleEntry> = {
  ...GRADE6_EXAMPLES,
  ...GRADE5_EXAMPLES,
  ...GRADE4_EXAMPLES,
  ...GRADE3_EXTRA_EXAMPLES,
};
