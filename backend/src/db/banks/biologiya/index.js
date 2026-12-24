import { finalizeBank } from './helpers.js';
import { PART1_SITOLOGIYA_BIOKIMYO } from './part1_sitologiya_biokimyo.js';
import { PART2_BOTANIKA } from './part2_botanika.js';
import { PART3_ZOOLOGIYA } from './part3_zoologiya.js';
import { PART4_ANATOMIYA_EKOLOGIYA } from './part4_anatomiya_ekologiya.js';
import { PART5_GENETIKA_MASALALAR } from './part5_genetika_masalalar.js';

const RAW_QUESTIONS = [
  ...PART1_SITOLOGIYA_BIOKIMYO,
  ...PART2_BOTANIKA,
  ...PART3_ZOOLOGIYA,
  ...PART4_ANATOMIYA_EKOLOGIYA,
  ...PART5_GENETIKA_MASALALAR
];

export const BIOLOGIYA_EXTRA_265 = finalizeBank(RAW_QUESTIONS, 36);
