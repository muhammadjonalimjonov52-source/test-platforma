const LABELS = ['A', 'B', 'C', 'D'];

/**
 * Creates a raw question object where `correctText` is always validated
 * to be distinct from all `distractors`. Options are later deterministically
 * rotated by `finalizeBank` so A/B/C/D are evenly balanced.
 */
export function makeQ({ text, points = 1.3, explanation, correct, distractors }) {
  if (!text || typeof text !== 'string' || !text.trim()) {
    throw new Error('Question text must be a non-empty string');
  }
  if (!explanation || typeof explanation !== 'string' || !explanation.trim()) {
    throw new Error(`Explanation missing for question: ${text.slice(0, 60)}`);
  }
  if (!Array.isArray(distractors) || distractors.length !== 3) {
    throw new Error(`Question must have exactly 3 distractors: ${text.slice(0, 60)}`);
  }
  const all = [String(correct).trim(), ...distractors.map((d) => String(d).trim())];
  if (all.some((x) => !x)) {
    throw new Error(`Empty option in question: ${text.slice(0, 60)}`);
  }
  const uniqueSet = new Set(all.map((x) => x.toLowerCase()));
  if (uniqueSet.size !== 4) {
    throw new Error(`Duplicate options in question: ${text.slice(0, 60)} -> ${JSON.stringify(all)}`);
  }
  if (points !== 1.3 && points !== 2.2) {
    throw new Error(`Invalid points ${points} in question: ${text.slice(0, 60)}`);
  }
  return {
    raw_text: text.trim(),
    points,
    explanation: explanation.trim(),
    correct_text: all[0],
    distractor_texts: all.slice(1)
  };
}

/**
 * Deterministically builds final Milliy Sertifikat question objects numbered
 * from `startNumber` sequentially, with balanced A/B/C/D correct answers.
 */
export function finalizeBank(rawQuestions, startNumber = 36) {
  return rawQuestions.map((q, idx) => {
    const qNum = startNumber + idx;
    // Deterministic permutation pattern cycling target correct index across 0..3
    // with varied distractor orders for natural spread.
    const targetIdx = (idx * 3 + Math.floor(idx / 4)) % 4;
    const dOrder = (idx % 6);
    const d = q.distractor_texts;
    const perms = [
      [d[0], d[1], d[2]],
      [d[1], d[2], d[0]],
      [d[2], d[0], d[1]],
      [d[0], d[2], d[1]],
      [d[2], d[1], d[0]],
      [d[1], d[0], d[2]]
    ];
    const orderedDistractors = perms[dOrder];
    const texts = [];
    let di = 0;
    for (let i = 0; i < 4; i++) {
      if (i === targetIdx) {
        texts.push(q.correct_text);
      } else {
        texts.push(orderedDistractors[di++]);
      }
    }
    const cleanText = q.raw_text.replace(/^\d+\.\s*/, '');
    return {
      question_text: `${qNum}. ${cleanText}`,
      code_snippet: '',
      image_url: '',
      points: q.points,
      explanation: q.explanation,
      options: texts.map((optText, i) => ({
        label: LABELS[i],
        option_text: optText,
        is_correct: i === targetIdx
      }))
    };
  });
}

/** Formats number with Uzbek decimal comma and optional unit. */
export function fmtUz(num, decimals = 0) {
  const val = decimals > 0 ? Number(num.toFixed(decimals)) : Math.round(num);
  return String(val).replace('.', ',');
}

/** Formats number with thin/space thousands separator if large and comma decimal. */
export function fmtNum(num, decimals = 0) {
  const fixed = decimals > 0 ? num.toFixed(decimals) : String(Math.round(num));
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return decPart ? `${formattedInt},${decPart.replace(/0+$/, '')}` : formattedInt;
}

/** Ensures 3 distinct numeric distractors around `correct` without negatives (unless allowed). */
export function numDistractors(correct, candidates, formatter = (v) => String(v), allowNegative = false) {
  const cStr = formatter(correct);
  const out = [];
  const seen = new Set([cStr]);
  for (const val of candidates) {
    if (!allowNegative && val <= 0) continue;
    if (typeof val !== 'number' || !Number.isFinite(val)) continue;
    const s = formatter(val);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
      if (out.length === 3) break;
    }
  }
  let step = 1;
  while (out.length < 3) {
    const val = correct + step;
    const s = formatter(val);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    step++;
  }
  return out;
}
