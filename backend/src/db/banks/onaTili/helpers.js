const LABELS = ['A', 'B', 'C', 'D'];

// Deterministically spreads correct answers evenly across A, B, C, D without obvious cycling.
const TARGET_SLOTS = [
  1, 3, 0, 2, 3, 1, 2, 0,
  2, 0, 3, 1, 0, 2, 1, 3
];

export function makeQ(num, questionText, options4, correctIndex, points, explanation) {
  if (!Number.isInteger(num) || num < 36 || num > 300) {
    throw new Error(`Invalid question number: ${num}`);
  }
  if (!Array.isArray(options4) || options4.length !== 4) {
    throw new Error(`Question ${num} must have exactly 4 options`);
  }
  if (![1.1, 1.9, 2.2].includes(points)) {
    throw new Error(`Question ${num} has invalid points: ${points}`);
  }
  if (!explanation || !explanation.trim()) {
    throw new Error(`Question ${num} must have a non-empty explanation`);
  }
  const trimmedOpts = options4.map((o) => String(o).trim());
  if (trimmedOpts.some((o) => !o)) {
    throw new Error(`Question ${num} has an empty option`);
  }
  if (new Set(trimmedOpts).size !== 4) {
    throw new Error(`Question ${num} has duplicate options: ${JSON.stringify(trimmedOpts)}`);
  }
  if (correctIndex < 0 || correctIndex > 3) {
    throw new Error(`Question ${num} has invalid correctIndex: ${correctIndex}`);
  }

  const targetIndex = TARGET_SLOTS[(num - 36) % TARGET_SLOTS.length];
  const rotated = [...trimmedOpts];
  if (correctIndex !== targetIndex) {
    const tmp = rotated[targetIndex];
    rotated[targetIndex] = rotated[correctIndex];
    rotated[correctIndex] = tmp;
  }

  const cleanText = String(questionText).replace(/^\d+\.\s*/, '').trim();

  return {
    question_text: `${num}. ${cleanText}`,
    code_snippet: '',
    image_url: '',
    points,
    explanation: explanation.trim(),
    options: rotated.map((option_text, idx) => ({
      label: LABELS[idx],
      option_text,
      is_correct: idx === targetIndex
    }))
  };
}
