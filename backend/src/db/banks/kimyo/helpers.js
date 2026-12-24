// Kimyo Milliy Sertifikat (36–300) uchun yordamchi funksiyalar va aniq Ar qiymatlari

export const AR = {
  H: 1,
  He: 4,
  Li: 7,
  Be: 9,
  B: 11,
  C: 12,
  N: 14,
  O: 16,
  F: 19,
  Ne: 20,
  Na: 23,
  Mg: 24,
  Al: 27,
  Si: 28,
  P: 31,
  S: 32,
  Cl: 35.5,
  Ar: 40,
  K: 39,
  Ca: 40,
  Cr: 52,
  Mn: 55,
  Fe: 56,
  Cu: 64,
  Zn: 65,
  Br: 80,
  Ag: 108,
  I: 127,
  Ba: 137,
  Hg: 201,
  Pb: 207
};

export const VM = 22.4; // n.sh. da gaz molyar hajmi, l/mol
export const FARADAY = 96500; // Kl/mol
export const R_GAS = 8.314; // J/(mol·K)

/**
 * Raqamni o'zbekcha vergul bilan formatlash (ortiqcha nollarsiz).
 */
export function fmt(val, maxDigits = 2) {
  const num = Number(val);
  if (!Number.isFinite(num)) {
    throw new Error(`Invalid numeric value: ${val}`);
  }
  const factor = 10 ** maxDigits;
  const rounded = Math.round((num + Number.EPSILON) * factor) / factor;
  const raw = rounded.toFixed(maxDigits);
  const fixed = raw.includes('.') ? raw.replace(/\.?0+$/, '') : raw;
  return (fixed === '-0' ? '0' : fixed).replace('.', ',');
}

/**
 * Aniq 2 ta kasr belgisi yoki kerakli birlik bilan formatlash.
 */
export function fmtUnit(val, unit, maxDigits = 2) {
  return `${fmt(val, maxDigits)} ${unit}`;
}

/**
 * Variantlarni yaratish (raw ko'rinishda; index.js deterministik A/B/C/D balansini qo'llaydi).
 */
export function q(text, points, correct, distractors, explanation) {
  if (!Array.isArray(distractors) || distractors.length !== 3) {
    throw new Error(`Question must have exactly 3 distractors: ${text}`);
  }
  const cStr = String(correct).trim();
  const dStrs = distractors.map((d) => String(d).trim());
  const all = [cStr, ...dStrs];
  if (new Set(all).size !== 4) {
    throw new Error(`Duplicate option values in question: ${text} -> ${JSON.stringify(all)}`);
  }
  return {
    raw_text: String(text).trim(),
    points,
    explanation: String(explanation).trim(),
    correct_text: cStr,
    distractors: dStrs
  };
}

/**
 * 3 ta noyob sonli distraktor yaratish (to'g'ri javob bilan ustma-ust tushmasligi kafolatlanadi).
 */
export function numDistractors(correct, candidates, formatter = (v) => fmt(v, 2)) {
  const cText = formatter(correct);
  const out = [];
  const seen = new Set([cText]);
  for (const cand of candidates) {
    if (!Number.isFinite(cand) || cand <= 0) continue;
    const t = formatter(cand);
    if (!seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
    if (out.length === 3) return out;
  }
  let mult = 1.25;
  while (out.length < 3) {
    const fallback = formatter(Math.max(0.1, correct * mult));
    if (!seen.has(fallback)) {
      seen.add(fallback);
      out.push(fallback);
    }
    mult += 0.35;
  }
  return out;
}

/**
 * Deterministik A/B/C/D balanslangan slotlar massivini qaytaradi (uzunlik = total).
 * Har bir harf deyarli teng taqsimlanadi (265 uchun: 67, 66, 66, 66).
 */
export function buildBalancedSlots(total, seed = 20261224) {
  const letters = ['A', 'B', 'C', 'D'];
  const slots = [];
  for (let i = 0; i < total; i += 1) {
    slots.push(letters[i % 4]);
  }
  // Fisher-Yates with LCG PRNG
  let s = seed >>> 0;
  const nextRand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
  for (let i = slots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots;
}

/**
 * Raw savollar massivini yakuniy platforma formatiga keltiradi.
 */
export function finalizeQuestions(rawQuestions, startNumber = 36) {
  const labels = ['A', 'B', 'C', 'D'];
  const targetSlots = buildBalancedSlots(rawQuestions.length, 265036);

  return rawQuestions.map((item, idx) => {
    const num = startNumber + idx;
    const targetLabel = targetSlots[idx];
    const targetPos = labels.indexOf(targetLabel);

    // Distraktorlar tartibini deterministik aylantirish
    const dCopy = [...item.distractors];
    const rot = (idx * 3 + num) % 3;
    const rotated = [dCopy[rot], dCopy[(rot + 1) % 3], dCopy[(rot + 2) % 3]];

    const ordered = [];
    let dIdx = 0;
    for (let pos = 0; pos < 4; pos += 1) {
      if (pos === targetPos) {
        ordered.push({
          label: labels[pos],
          option_text: item.correct_text,
          is_correct: true
        });
      } else {
        ordered.push({
          label: labels[pos],
          option_text: rotated[dIdx],
          is_correct: false
        });
        dIdx += 1;
      }
    }

    return {
      question_text: `${num}. ${item.raw_text}`,
      code_snippet: '',
      image_url: '',
      points: item.points,
      explanation: item.explanation,
      options: ordered
    };
  });
}
