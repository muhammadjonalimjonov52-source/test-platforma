import { finalizeQuestions } from './helpers.js';
import { buildPart1 } from './part1_sonlar_algebra.js';
import { buildPart2 } from './part2_tenglama_tengsizlik.js';
import { buildPart3 } from './part3_funksiya_trig_analiz.js';
import { buildPart4 } from './part4_geometriya_ehtimollik.js';

const ALL_RAW = [
  ...buildPart1(), // 67 Qs (36..102)
  ...buildPart2(), // 66 Qs (103..168)
  ...buildPart3(), // 66 Qs (169..234)
  ...buildPart4()  // 66 Qs (235..300)
];

export const MATEMATIKA_EXTRA_265 = finalizeQuestions(ALL_RAW, 36);
