const CYRILLIC_OPTION_MAP = {
  А: 'A',
  а: 'A',
  Б: 'B',
  б: 'B',
  В: 'C',
  в: 'C',
  Г: 'D',
  г: 'D',
  Д: 'E',
  д: 'E',
  Е: 'F',
  е: 'F'
};

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export function normalizeLabel(raw) {
  if (!raw) return 'A';
  const cleaned = String(raw).trim();
  if (CYRILLIC_OPTION_MAP[cleaned]) return CYRILLIC_OPTION_MAP[cleaned];
  const upper = cleaned.toUpperCase();
  if (CYRILLIC_OPTION_MAP[upper]) return CYRILLIC_OPTION_MAP[upper];
  return upper;
}

function stripCorrectMarkers(text) {
  let isCorrect = false;
  let cleaned = String(text || '').trim();

  // Leading marker already stripped by option regex, but guard against extra markers
  if (/^[*+✓✔☑]\s*/.test(cleaned)) {
    isCorrect = true;
    cleaned = cleaned.replace(/^[*+✓✔☑]\s*/, '');
  }

  // Trailing markers: (*), (to'g'ri), (togri), [correct], [to'g'ri], ✓, ✔, trailing *
  const trailingPatterns = [
    /\s*\(\s*\*\s*\)\s*$/i,
    /\s*\(\s*(?:to['‘’`]?g['‘’`]?ri|correct|true|верно|правильно)\s*\)\s*$/i,
    /\s*\[\s*(?:to['‘’`]?g['‘’`]?ri|correct|true|верно|правильно|\*)\s*\]\s*$/i,
    /\s*[✓✔☑]\s*$/,
    /\s+\*\s*$/
  ];

  for (const re of trailingPatterns) {
    if (re.test(cleaned)) {
      isCorrect = true;
      cleaned = cleaned.replace(re, '').trim();
    }
  }

  return { cleaned: cleaned.trim(), isCorrect };
}

function splitInlineOptions(line) {
  // Split multiple options on the same line when separated by 2+ spaces before next option marker
  const parts = line.split(
    /\s{2,}(?=(?:[*+✓✔☑]\s*)?(?:\([A-Ha-hА-Еа-е]\)|[A-Ha-hА-Еа-е][).:])\s+)/
  );
  return parts.map((p) => p.trim()).filter(Boolean);
}

function matchOptionLine(segment) {
  const re = /^(?:([*+✓✔☑])\s*)?(?:\(([A-Ha-hА-Еа-е])\)|([A-Ha-hА-Еа-е])([).:]))\s+(.+)$/;
  const m = segment.match(re);
  if (!m) return null;

  const prefixMarker = Boolean(m[1]);
  const rawLabel = m[2] || m[3];
  const label = normalizeLabel(rawLabel);
  const { cleaned, isCorrect: suffixMarker } = stripCorrectMarkers(m[5]);

  return {
    label,
    option_text: cleaned,
    is_correct: prefixMarker || suffixMarker
  };
}

function matchAnswerKeyHeading(line) {
  return /^(?:javoblar|to['‘’`]?g['‘’`]?ri\s+javoblar|kalit|javoblar\s+kaliti|answers?|answer\s+key|ответы|ключи)\s*:?\s*$/i.test(
    line.trim()
  );
}

function parseAnswerKeyPairs(lines) {
  const map = new Map();
  const joined = lines.join(' ');
  const pairRe = /(?:^|[\s,;])(\d{1,4})\s*[-.:)=]\s*([A-Ha-hА-Еа-е])(?=$|[\s,;])/g;
  let match;
  while ((match = pairRe.exec(joined)) !== null) {
    const qNum = Number(match[1]);
    const ansLabel = normalizeLabel(match[2]);
    map.set(qNum, ansLabel);
  }
  return map;
}

export function parseStructuredText(rawInput) {
  const warnings = [];
  const text = String(rawInput || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00a0/g, ' ');

  const rawLines = text.split('\n').map((l) => l.trim());
  const nonEmptyLines = rawLines.filter((l) => l.length > 0);

  if (nonEmptyLines.length === 0) {
    return {
      questions: [],
      warnings: ['Matn bo\'sh yoki o\'qib bo\'lmadi']
    };
  }

  // Separate answer key block if present at the end
  let bodyLines = nonEmptyLines;
  let answerKeyMap = new Map();

  for (let i = nonEmptyLines.length - 1; i >= 0; i--) {
    if (matchAnswerKeyHeading(nonEmptyLines[i])) {
      const keyLines = nonEmptyLines.slice(i + 1);
      const parsed = parseAnswerKeyPairs(keyLines);
      if (parsed.size > 0) {
        answerKeyMap = parsed;
        bodyLines = nonEmptyLines.slice(0, i);
        break;
      }
    }
  }

  // Also check single-line trailing answer key like "Javoblar: 1-A, 2-B, 3-C"
  if (answerKeyMap.size === 0) {
    for (let i = bodyLines.length - 1; i >= Math.max(0, bodyLines.length - 5); i--) {
      const inlineKeyMatch = bodyLines[i].match(
        /^(?:javoblar|kalit|answers?|answer\s+key|ответы)\s*:\s*(.+)$/i
      );
      if (inlineKeyMatch) {
        const parsed = parseAnswerKeyPairs([inlineKeyMatch[1]]);
        if (parsed.size >= 1) {
          answerKeyMap = parsed;
          bodyLines = [...bodyLines.slice(0, i), ...bodyLines.slice(i + 1)];
          break;
        }
      }
    }
  }

  const questionStartRe = /^(?:(?:savol|question|вопрос)\s*(\d{1,4})\s*[).:\-]|№\s*(\d{1,4})\s*[).:\-]?\s*|(\d{1,4})\s*[).])\s*(.+)$/i;
  const answerLineRe = /^(?:to['‘’`]?g['‘’`]?ri\s+javob|javob|answer|ответ)\s*[:=\-]\s*(.+)$/i;
  const explanationRe = /^(?:izoh|tushuntirish|explanation|комментарий)\s*[:=\-]\s*(.+)$/i;
  const imageRe = /^(?:rasm|image|img|изображение)\s*[:=\-]\s*(.+)$/i;
  const pointsRe = /^(?:ball|points?|score)\s*[:=\-]\s*(\d+(?:[.,]\d+)?)/i;

  const parsedQuestions = [];
  let current = null;
  let inCodeFence = false;
  let codeLines = [];

  const finalizeCurrent = () => {
    if (!current) return;
    if (codeLines.length > 0 && !current.code_snippet) {
      current.code_snippet = codeLines.join('\n').trim();
    }
    codeLines = [];
    inCodeFence = false;

    if (current.question_text.trim() || current.options.length > 0) {
      parsedQuestions.push(current);
    }
    current = null;
  };

  for (const line of bodyLines) {
    // Handle fenced code blocks inside text DSL
    if (line.startsWith('```')) {
      if (inCodeFence) {
        inCodeFence = false;
        if (current) {
          current.code_snippet = [current.code_snippet, codeLines.join('\n')]
            .filter(Boolean)
            .join('\n')
            .trim();
        }
        codeLines = [];
      } else {
        inCodeFence = true;
      }
      continue;
    }

    if (inCodeFence) {
      codeLines.push(line);
      continue;
    }

    // Per-question answer line
    const ansMatch = line.match(answerLineRe);
    if (ansMatch && current) {
      const rawAns = ansMatch[1].trim();
      const letterMatch = rawAns.match(/^([A-Ha-hА-Еа-е])(?:[).:\s]|$)/);
      if (letterMatch) {
        const targetLabel = normalizeLabel(letterMatch[1]);
        current._explicitAnswerLabel = targetLabel;
      } else {
        current._explicitAnswerText = rawAns.toLowerCase();
      }
      continue;
    }

    // Image URL line
    const imgMatch = line.match(imageRe);
    if (imgMatch && current) {
      current.image_url = imgMatch[1].trim();
      continue;
    }

    // Explanation line
    const expMatch = line.match(explanationRe);
    if (expMatch && current) {
      current.explanation = current.explanation
        ? `${current.explanation} ${expMatch[1].trim()}`
        : expMatch[1].trim();
      continue;
    }

    // Points line
    const ptsMatch = line.match(pointsRe);
    if (ptsMatch && current) {
      const val = Number(ptsMatch[1].replace(',', '.'));
      if (Number.isFinite(val) && val > 0) {
        current.points = val;
      }
      continue;
    }

    // New numbered question
    const qMatch = line.match(questionStartRe);
    if (qMatch) {
      // Avoid mistaking "1. ..." if it looks like an answer key line
      const qNum = Number(qMatch[1] || qMatch[2] || qMatch[3]);
      const qText = (qMatch[4] || '').trim();
      finalizeCurrent();
      current = {
        _num: qNum,
        question_text: qText,
        code_snippet: '',
        image_url: '',
        explanation: '',
        points: 1,
        options: [],
        _explicitAnswerLabel: null,
        _explicitAnswerText: null
      };
      continue;
    }

    // Try option lines (supporting multiple inline options separated by 2+ spaces)
    const segments = splitInlineOptions(line);
    const matchedOptions = segments.map((seg) => matchOptionLine(seg));
    if (matchedOptions.every((m) => m !== null) && matchedOptions.length > 0) {
      if (!current) {
        // Skip stray option-like headers before any question
        continue;
      }
      for (const opt of matchedOptions) {
        current.options.push(opt);
      }
      continue;
    }

    // Single option check
    const singleOpt = matchOptionLine(line);
    if (singleOpt && current) {
      current.options.push(singleOpt);
      continue;
    }

    // Continuation line
    if (current) {
      if (current.options.length > 0) {
        // Append to last option text
        const lastOpt = current.options[current.options.length - 1];
        const { cleaned, isCorrect } = stripCorrectMarkers(line);
        lastOpt.option_text = `${lastOpt.option_text} ${cleaned}`.trim();
        if (isCorrect) lastOpt.is_correct = true;
      } else {
        current.question_text = `${current.question_text}\n${line}`.trim();
      }
    }
  }

  finalizeCurrent();

  // Apply explicit answers and answer key map
  const result = parsedQuestions.map((q, idx) => {
    const qNumber = q._num || idx + 1;
    const options = q.options.map((o, optIdx) => ({
      label: o.label || LABELS[optIdx] || String(optIdx + 1),
      option_text: o.option_text.trim(),
      is_correct: Boolean(o.is_correct)
    }));

    const targetLabel = q._explicitAnswerLabel || answerKeyMap.get(qNumber) || answerKeyMap.get(idx + 1);
    if (targetLabel) {
      const found = options.find((o) => o.label === targetLabel);
      if (found) {
        options.forEach((o) => {
          o.is_correct = o.label === targetLabel;
        });
      }
    } else if (q._explicitAnswerText) {
      const found = options.find((o) => o.option_text.toLowerCase() === q._explicitAnswerText);
      if (found) {
        options.forEach((o) => {
          o.is_correct = o === found;
        });
      }
    }

    const hasCorrect = options.some((o) => o.is_correct);
    const needsAnswerReview = !hasCorrect || options.length < 2;

    if (options.length < 2) {
      warnings.push(`${idx + 1}-savolda variantlar soni 2 tadan kam (${options.length} ta).`);
    } else if (!hasCorrect) {
      warnings.push(`${idx + 1}-savol uchun to'g'ri javob aniqlanmadi — qo'lda belgilang.`);
    }

    return {
      question_text: q.question_text.trim(),
      code_snippet: q.code_snippet.trim(),
      image_url: (q.image_url || '').trim(),
      explanation: q.explanation.trim(),
      points: Number.isFinite(q.points) && q.points > 0 ? q.points : 1,
      options,
      needsAnswerReview
    };
  });

  if (result.length === 0) {
    warnings.push(
      'Savollar topilmadi. Formatni tekshiring: "1. Savol matni", "A) Variant", "B) Variant", "Javob: A".'
    );
  }

  return { questions: result, warnings };
}
