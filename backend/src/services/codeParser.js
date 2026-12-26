import vm from 'node:vm';
import {
  normalizeLabel,
  parseStructuredText,
  stripCorrectMarkers
} from './questionTextParser.js';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function stripCodeFences(input) {
  let text = String(input || '').trim();
  const fenceMatch = text.match(/^```[a-zA-Z0-9_-]*\s*\n([\s\S]*?)\n```$/);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }
  return text;
}

function preprocessScript(raw) {
  let code = stripCodeFences(raw);
  // Strip single-line import statements
  code = code.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  code = code.replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '');
  // Strip TS `as const`
  code = code.replace(/\s+as\s+const\b/g, '');
  // Convert `export const/let/var` -> `const/let/var`
  code = code.replace(/^\s*export\s+(?=(?:const|let|var)\s)/gm, '');
  // Strip Python boolean/null literals outside obvious words
  code = code
    .replace(/(?<=[\s:[,(])True(?=[\s,\])}])/g, 'true')
    .replace(/(?<=[\s:[,(])False(?=[\s,\])}])/g, 'false')
    .replace(/(?<=[\s:[,(])None(?=[\s,\])}])/g, 'null');
  return code.trim();
}

function evaluateJsPayload(raw) {
  const code = preprocessScript(raw);

  // Fast path: direct expression (JSON-like object/array, `export default ...`, `const x = [...]`)
  let expr = code
    .replace(/^\s*export\s+default\s+/i, '')
    .replace(/^\s*module\.exports\s*=\s*/i, '')
    .replace(/^\s*(?:const|let|var)\s+[a-zA-Z_$][a-zA-Z0-9_$]*\s*(?::[^=]+)?=\s*/, '')
    .replace(/;\s*$/, '')
    .trim();

  try {
    return vm.runInNewContext(`(${expr})`, Object.create(null), { timeout: 250 });
  } catch {
    // Multi-statement script fallback: expose common variable names cleanly
    const sandbox = {
      module: { exports: undefined },
      exports: {}
    };
    const wrapped = `
      ${code.replace(/\bexport\s+default\s+/g, 'module.exports = ')}
      ;(function() {
        if (typeof module !== 'undefined' && module.exports !== undefined) return module.exports;
        if (typeof exports !== 'undefined' && Object.keys(exports).length > 0) return exports.default || exports;
        if (typeof questions !== 'undefined') return questions;
        if (typeof savollar !== 'undefined') return savollar;
        if (typeof quiz !== 'undefined') return quiz;
        if (typeof tests !== 'undefined') return tests;
        if (typeof items !== 'undefined') return items;
        if (typeof data !== 'undefined') return data;
        return null;
      })()
    `;
    const result = vm.runInNewContext(wrapped, sandbox, { timeout: 300 });
    if (result === null || result === undefined) {
      throw new Error("Kod ichida questions / savollar / module.exports topilmadi");
    }
    return result;
  }
}

function cleanOptionString(rawStr) {
  let s = String(rawStr ?? '').trim();
  let isCorrect = false;

  // Strip leading correct markers first (*B) Variant or +B) Variant)
  const lead = stripCorrectMarkers(s);
  s = lead.cleaned;
  if (lead.isCorrect) isCorrect = true;

  // Strip leading option letter prefix like "A) ", "B. ", "(C) " so it doesn't duplicate labels
  const prefixMatch = s.match(/^(?:\([A-Ha-hА-Еа-е]\)|[A-Ha-hА-Еа-е][).:])\s*(.+)$/);
  if (prefixMatch) {
    s = prefixMatch[1].trim();
  }

  // Strip trailing correct markers again
  const trail = stripCorrectMarkers(s);
  s = trail.cleaned;
  if (trail.isCorrect) isCorrect = true;

  return { text: s, isCorrect };
}

function extractFlatOptions(item) {
  const letterSets = [
    ['A', 'B', 'C', 'D', 'E', 'F'],
    ['a', 'b', 'c', 'd', 'e', 'f'],
    ['optionA', 'optionB', 'optionC', 'optionD', 'optionE', 'optionF'],
    ['option_a', 'option_b', 'option_c', 'option_d', 'option_e', 'option_f'],
    ['variantA', 'variantB', 'variantC', 'variantD', 'variantE', 'variantF'],
    ['variant_a', 'variant_b', 'variant_c', 'variant_d', 'variant_e', 'variant_f'],
    ['option1', 'option2', 'option3', 'option4', 'option5', 'option6'],
    ['variant1', 'variant2', 'variant3', 'variant4', 'variant5', 'variant6'],
    ['opt1', 'opt2', 'opt3', 'opt4', 'opt5', 'opt6']
  ];

  for (const keys of letterSets) {
    const present = keys.filter((k) => item[k] !== undefined && item[k] !== null && String(item[k]).trim() !== '');
    if (present.length >= 2) {
      return present.map((k, idx) => {
        const { text, isCorrect } = cleanOptionString(item[k]);
        return {
          label: LABELS[idx] || String(idx + 1),
          option_text: text,
          is_correct: isCorrect
        };
      });
    }
  }
  return [];
}

function normalizeParsedPayload(payload) {
  const warnings = [];
  let metadata = {};
  let rawQuestions = [];

  if (Array.isArray(payload)) {
    rawQuestions = payload;
  } else if (payload && typeof payload === 'object') {
    metadata = {
      title: payload.title || payload.nomi || '',
      description: payload.description || payload.tavsif || '',
      category: payload.category || payload.kategoriya || '',
      time_limit_minutes: Number(payload.time_limit_minutes ?? payload.timeLimit ?? payload.vaqt) || null,
      pass_percentage: Number(payload.pass_percentage ?? payload.passPercentage ?? payload.otish_bali) || null
    };
    const qList =
      payload.questions || payload.savollar || payload.items || payload.tests || payload.quiz || payload.data;
    if (Array.isArray(qList)) {
      rawQuestions = qList;
    } else {
      throw new Error('Ob\'ekt ichida "questions" yoki "savollar" massivi topilmadi');
    }
  } else {
    throw new Error("Kod natijasi massiv yoki ob'ekt bo'lishi kerak");
  }

  const questions = rawQuestions
    .map((item, idx) => {
      if (!item || typeof item !== 'object') {
        warnings.push(`${idx + 1}-element noto'g'ri formatda, o'tkazib yuborildi.`);
        return null;
      }

      const questionText = String(
        item.question_text ?? item.question ?? item.savol ?? item.text ?? item.prompt ?? ''
      ).trim();
      const codeSnippet = String(item.code_snippet ?? item.code ?? item.kod ?? '').trim();
      const imageUrl = String(item.image_url ?? item.image ?? item.rasm ?? item.img ?? '').trim();
      const explanation = String(item.explanation ?? item.izoh ?? item.tushuntirish ?? '').trim();
      const rawPoints = Number(String(item.points ?? item.ball ?? 1).replace(',', '.'));
      const points = Number.isFinite(rawPoints) && rawPoints > 0 ? rawPoints : 1;

      const rawOptions =
        item.options ?? item.variants ?? item.variantlar ?? item.answers ?? item.choices ?? null;

      let options = [];

      if (Array.isArray(rawOptions)) {
        options = rawOptions
          .map((opt, optIdx) => {
            if (typeof opt === 'string' || typeof opt === 'number') {
              const { text, isCorrect } = cleanOptionString(opt);
              return {
                label: LABELS[optIdx] || String(optIdx + 1),
                option_text: text,
                is_correct: isCorrect
              };
            }
            if (opt && typeof opt === 'object') {
              const rawText = opt.option_text ?? opt.text ?? opt.value ?? opt.variant ?? '';
              const { text, isCorrect: markerCorrect } = cleanOptionString(rawText);
              return {
                label: normalizeLabel(opt.label || LABELS[optIdx] || String(optIdx + 1)),
                option_text: text,
                is_correct:
                  Boolean(opt.is_correct ?? opt.isCorrect ?? opt.correct ?? opt.togri) ||
                  markerCorrect
              };
            }
            return null;
          })
          .filter(Boolean);
      } else if (rawOptions && typeof rawOptions === 'object') {
        options = Object.entries(rawOptions).map(([key, val]) => {
          const { text, isCorrect } = cleanOptionString(val);
          return {
            label: normalizeLabel(key),
            option_text: text,
            is_correct: isCorrect
          };
        });
      } else {
        options = extractFlatOptions(item);
      }

      const rawCorrect =
        item.correct ??
        item.answer ??
        item.javob ??
        item.correctIndex ??
        item.correct_index ??
        item.correct_answer ??
        item.togri_javob ??
        item.correctOption ??
        item.correct_option ??
        item.right ??
        item.key;

      if (rawCorrect !== undefined && rawCorrect !== null && rawCorrect !== '') {
        if (typeof rawCorrect === 'number' && Number.isInteger(rawCorrect)) {
          if (options[rawCorrect]) {
            options.forEach((o, i) => {
              o.is_correct = i === rawCorrect;
            });
          } else if (rawCorrect >= 1 && rawCorrect <= options.length) {
            options.forEach((o, i) => {
              o.is_correct = i === rawCorrect - 1;
            });
          }
        } else if (typeof rawCorrect === 'string') {
          const trimmed = rawCorrect.trim();
          const leadingLetter = trimmed.match(/^([A-Ha-hА-Еа-е])(?:[).:\s]|$)/);
          const strippedText = cleanOptionString(trimmed).text.toLowerCase();

          if (leadingLetter && trimmed.length <= 3) {
            const target = normalizeLabel(leadingLetter[1]);
            const byLabel = options.find((o) => o.label === target);
            if (byLabel) {
              options.forEach((o) => {
                o.is_correct = o === byLabel;
              });
            }
          } else {
            const byText = options.find(
              (o) =>
                o.option_text.toLowerCase() === trimmed.toLowerCase() ||
                o.option_text.toLowerCase() === strippedText
            );
            if (byText) {
              options.forEach((o) => {
                o.is_correct = o === byText;
              });
            } else if (leadingLetter) {
              const target = normalizeLabel(leadingLetter[1]);
              const byLabel = options.find((o) => o.label === target);
              if (byLabel) {
                options.forEach((o) => {
                  o.is_correct = o === byLabel;
                });
              }
            } else if (/^\d+$/.test(trimmed)) {
              const numIdx = Number(trimmed);
              if (options[numIdx]) {
                options.forEach((o, i) => {
                  o.is_correct = i === numIdx;
                });
              } else if (numIdx >= 1 && numIdx <= options.length) {
                options.forEach((o, i) => {
                  o.is_correct = i === numIdx - 1;
                });
              }
            }
          }
        }
      }

      if (!questionText) {
        warnings.push(`${idx + 1}-savol matni bo'sh.`);
      }

      const hasCorrect = options.some((o) => o.is_correct);
      const needsAnswerReview = !hasCorrect || options.length < 2 || !questionText;

      if (options.length < 2) {
        warnings.push(`${idx + 1}-savolda kamida 2 ta variant bo'lishi kerak.`);
      } else if (!hasCorrect) {
        warnings.push(`${idx + 1}-savol uchun to'g'ri javob ko'rsatilmagan.`);
      }

      return {
        question_text: questionText,
        code_snippet: codeSnippet,
        image_url: imageUrl,
        explanation,
        points,
        options,
        needsAnswerReview
      };
    })
    .filter(Boolean);

  return { metadata, questions, warnings };
}

export function parseCodeInput(rawCode, format = 'auto') {
  const cleaned = stripCodeFences(rawCode);
  if (!cleaned) {
    throw new Error("Kod yoki matn maydoni bo'sh");
  }

  const mode = (format || 'auto').toLowerCase();

  if (mode === 'json') {
    const parsed = JSON.parse(cleaned);
    const result = normalizeParsedPayload(parsed);
    return { ...result, detectedFormat: 'json' };
  }

  if (mode === 'js') {
    const evaluated = evaluateJsPayload(cleaned);
    const result = normalizeParsedPayload(evaluated);
    return { ...result, detectedFormat: 'js' };
  }

  if (mode === 'text') {
    const { questions, warnings } = parseStructuredText(cleaned);
    return {
      metadata: {},
      questions,
      warnings,
      detectedFormat: 'text'
    };
  }

  // Auto-detection: 1) JSON, 2) JS/TS multi-statement, 3) structured text / HEMIS / quiz DSL
  if (cleaned.startsWith('{') || cleaned.startsWith('[')) {
    try {
      const parsed = JSON.parse(cleaned);
      const result = normalizeParsedPayload(parsed);
      return { ...result, detectedFormat: 'json' };
    } catch {
      // Fall through to JS evaluation
    }
  }

  const looksLikeJs =
    /(?:^|\n)\s*(?:\{|\[|export\s+(?:default|const|let|var)\s|module\.exports\s*=|(?:const|let|var)\s+[a-zA-Z_$][a-zA-Z0-9_$]*\s*=)/i.test(
      cleaned
    );

  if (looksLikeJs) {
    try {
      const evaluated = evaluateJsPayload(cleaned);
      const result = normalizeParsedPayload(evaluated);
      return { ...result, detectedFormat: 'js' };
    } catch {
      // Fall through gracefully to structured text parser if it wasn't valid JS
    }
  }

  const { questions, warnings } = parseStructuredText(cleaned);
  return {
    metadata: {},
    questions,
    warnings,
    detectedFormat: 'text'
  };
}
