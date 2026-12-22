import vm from 'node:vm';
import { normalizeLabel, parseStructuredText } from './questionTextParser.js';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function stripCodeFences(input) {
  let text = String(input || '').trim();
  const fenceMatch = text.match(/^```[a-zA-Z0-9_-]*\s*\n([\s\S]*?)\n```$/);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }
  return text;
}

function normalizeJsExpression(raw) {
  let code = stripCodeFences(raw);

  // Strip export default / module.exports = / const x =
  code = code.replace(/^\s*export\s+default\s+/i, '');
  code = code.replace(/^\s*module\.exports\s*=\s*/i, '');
  code = code.replace(/^\s*(?:const|let|var)\s+[a-zA-Z_$][a-zA-Z0-9_$]*\s*=\s*/, '');

  // Strip trailing semicolon
  code = code.replace(/;\s*$/, '').trim();

  // Support simple Python dict/list literals (True/False/None) outside strings
  code = code
    .replace(/(?<=[\s:[,(])True(?=[\s,\])}])/g, 'true')
    .replace(/(?<=[\s:[,(])False(?=[\s,\])}])/g, 'false')
    .replace(/(?<=[\s:[,(])None(?=[\s,\])}])/g, 'null');

  return code;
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
      payload.questions || payload.savollar || payload.items || payload.tests || payload.data;
    if (Array.isArray(qList)) {
      rawQuestions = qList;
    } else {
      throw new Error('Ob\'ekt ichida "questions" yoki "savollar" massivi topilmadi');
    }
  } else {
    throw new Error('Kod natijasi massiv yoki ob\'ekt bo\'lishi kerak');
  }

  const questions = rawQuestions.map((item, idx) => {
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
    const rawPoints = Number(item.points ?? item.ball ?? 1);
    const points = Number.isFinite(rawPoints) && rawPoints > 0 ? rawPoints : 1;

    const rawOptions =
      item.options ?? item.variants ?? item.variantlar ?? item.answers ?? item.choices ?? [];

    let options = [];

    if (Array.isArray(rawOptions)) {
      options = rawOptions.map((opt, optIdx) => {
        if (typeof opt === 'string' || typeof opt === 'number') {
          return {
            label: LABELS[optIdx] || String(optIdx + 1),
            option_text: String(opt).trim(),
            is_correct: false
          };
        }
        if (opt && typeof opt === 'object') {
          return {
            label: normalizeLabel(opt.label || LABELS[optIdx] || String(optIdx + 1)),
            option_text: String(opt.option_text ?? opt.text ?? opt.value ?? opt.variant ?? '').trim(),
            is_correct: Boolean(opt.is_correct ?? opt.isCorrect ?? opt.correct ?? opt.togri)
          };
        }
        return null;
      }).filter(Boolean);
    } else if (rawOptions && typeof rawOptions === 'object') {
      options = Object.entries(rawOptions).map(([key, val]) => ({
        label: normalizeLabel(key),
        option_text: String(val ?? '').trim(),
        is_correct: false
      }));
    }

    const rawCorrect =
      item.correct ??
      item.answer ??
      item.javob ??
      item.correctIndex ??
      item.correct_index ??
      item.correct_answer ??
      item.togri_javob;

    if (rawCorrect !== undefined && rawCorrect !== null && rawCorrect !== '') {
      if (typeof rawCorrect === 'number' && Number.isInteger(rawCorrect)) {
        if (options[rawCorrect]) {
          options.forEach((o, i) => {
            o.is_correct = i === rawCorrect;
          });
        }
      } else if (typeof rawCorrect === 'string') {
        const trimmed = rawCorrect.trim();
        const normalizedKey = normalizeLabel(trimmed);
        const byLabel = options.find((o) => o.label === normalizedKey);
        if (byLabel && trimmed.length <= 2) {
          options.forEach((o) => {
            o.is_correct = o === byLabel;
          });
        } else {
          const byText = options.find(
            (o) => o.option_text.toLowerCase() === trimmed.toLowerCase()
          );
          if (byText) {
            options.forEach((o) => {
              o.is_correct = o === byText;
            });
          } else if (/^\d+$/.test(trimmed)) {
            const numIdx = Number(trimmed);
            if (options[numIdx]) {
              options.forEach((o, i) => {
                o.is_correct = i === numIdx;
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
  }).filter(Boolean);

  return { metadata, questions, warnings };
}

export function parseCodeInput(rawCode, format = 'auto') {
  const cleaned = stripCodeFences(rawCode);
  if (!cleaned) {
    throw new Error('Kod yoki matn maydoni bo\'sh');
  }

  const mode = (format || 'auto').toLowerCase();

  // Explicit JSON
  if (mode === 'json') {
    const parsed = JSON.parse(cleaned);
    const result = normalizeParsedPayload(parsed);
    return { ...result, detectedFormat: 'json' };
  }

  // Explicit JS / code literal
  if (mode === 'js') {
    const expr = normalizeJsExpression(cleaned);
    const evaluated = vm.runInNewContext(`(${expr})`, Object.create(null), {
      timeout: 200
    });
    const result = normalizeParsedPayload(evaluated);
    return { ...result, detectedFormat: 'js' };
  }

  // Explicit text DSL
  if (mode === 'text') {
    const { questions, warnings } = parseStructuredText(cleaned);
    return {
      metadata: {},
      questions,
      warnings,
      detectedFormat: 'text'
    };
  }

  // Auto-detection: 1) JSON, 2) JS object/array literal, 3) structured text DSL
  if (cleaned.startsWith('{') || cleaned.startsWith('[')) {
    try {
      const parsed = JSON.parse(cleaned);
      const result = normalizeParsedPayload(parsed);
      return { ...result, detectedFormat: 'json' };
    } catch {
      // Fall through to JS evaluation
    }
  }

  if (
    /^\s*(?:\{|\[|export\s+default\s+|module\.exports\s*=|(?:const|let|var)\s+\w+\s*=)/i.test(
      cleaned
    )
  ) {
    try {
      const expr = normalizeJsExpression(cleaned);
      const evaluated = vm.runInNewContext(`(${expr})`, Object.create(null), {
        timeout: 200
      });
      const result = normalizeParsedPayload(evaluated);
      return { ...result, detectedFormat: 'js' };
    } catch (err) {
      throw new Error(`Dastur kodini tahlil qilishda xatolik: ${err.message}`);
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
