import { finalizeQuestions } from './helpers.js';
import { PART1_UMUMIY_KIMYO } from './part1_umumiy_kimyo.js';
import { PART2_ANORGANIK } from './part2_anorganik.js';
import { PART3_ORGANIK } from './part3_organik.js';
import { PART4_HISOBLASH_MASALALAR } from './part4_hisoblash_masalalar.js';

const ALL_RAW = [
  ...PART1_UMUMIY_KIMYO,
  ...PART2_ANORGANIK,
  ...PART3_ORGANIK,
  ...PART4_HISOBLASH_MASALALAR
];

if (PART1_UMUMIY_KIMYO.length !== 65) {
  throw new Error(`PART1 must have 65 questions, got ${PART1_UMUMIY_KIMYO.length}`);
}
if (PART2_ANORGANIK.length !== 65) {
  throw new Error(`PART2 must have 65 questions, got ${PART2_ANORGANIK.length}`);
}
if (PART3_ORGANIK.length !== 65) {
  throw new Error(`PART3 must have 65 questions, got ${PART3_ORGANIK.length}`);
}
if (PART4_HISOBLASH_MASALALAR.length !== 70) {
  throw new Error(`PART4 must have 70 questions, got ${PART4_HISOBLASH_MASALALAR.length}`);
}

export const KIMYO_EXTRA_265 = finalizeQuestions(ALL_RAW, 36);
