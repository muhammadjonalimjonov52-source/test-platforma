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

export function stripCorrectMarkers(text) {
  let isCorrect = false;
  let cleaned = String(text || '').trim();

  if (/^[*+✓✔☑#]\s*/.test(cleaned)) {
    isCorrect = true;
    cleaned = cleaned.replace(/^[*+✓✔☑#]\s*/, '');
  }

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

function isBannerNoiseLine(line) {
  const t = line.trim();
  if (!t) return true;
  if (/^(?:biologiya|kimyo|matematika|ona\s+tili(?:\s+va\s+adabiyot)?|tarix|fizika|ingliz\s+tili|geografiya|huquq|rus\s+tili)$/i.test(t)) {
    return true;
  }
  if (/fanidan\s+(?:namunaviy\s+)?test\s+topshiriqlari/i.test(t)) return true;
  if (/^milliy\s+sertifikat\b.*$/i.test(t) && t.length < 48) return true;
  if (/^(?:test\s+topshiriqlari\s+kitobi|varaq|bet|sahifa)\s*\d*$/i.test(t)) return true;
  if (/^[-–—_=*]{4,}$/.test(t)) return true;
  return false;
}

function extractBallTag(text) {
  let points = null;
  let cleaned = String(text || '');
  const re = /\[\s*(\d+(?:[.,]\d+)?)\s*ball?\s*\]|\(\s*(\d+(?:[.,]\d+)?)\s*ball?\s*\)/gi;
  cleaned = cleaned.replace(re, (_m, g1, g2) => {
    const val = Number(String(g1 || g2).replace(',', '.'));
    if (Number.isFinite(val) && val > 0 && val <= 100) {
      points = val;
    }
    return ' ';
  });
  return { points, cleaned: cleaned.replace(/\s{2,}/g, ' ').trim() };
}

function splitInlineOptions(line) {
  const trimmed = line.trim();
  // First try splitting on 2+ spaces before an option marker
  let parts = trimmed.split(
    /\s{2,}(?=(?:[*+✓✔☑#]\s*)?(?:\([A-HА-Е]\)|[A-HА-Е][).:])\s*)/
  );
  if (parts.length > 1) {
    return parts.map((p) => p.trim()).filter(Boolean);
  }

  // If line itself starts with an uppercase option marker like A) ... B) ... C) ... D) ...
  if (/^(?:[*+✓✔☑#]\s*)?(?:\([A-HА-Е]\)|[A-HА-Е][).:])/.test(trimmed)) {
    parts = trimmed.split(
      /\s+(?=(?:[*+✓✔☑#]\s*)?(?:\([A-HА-Е]\)|[A-HА-Е][).:])\s*)/
    );
    if (parts.length >= 2) {
      return parts.map((p) => p.trim()).filter(Boolean);
    }
  }

  return [trimmed];
}

function matchOptionLine(segment, allowLowercase = false) {
  const upperRe = /^(?:([*+✓✔☑#])\s*)?(?:\(([A-HА-Е])\)|([A-HА-Е])([).:]))\s*(.+)$/;
  const bothRe = /^(?:([*+✓✔☑#])\s*)?(?:\(([A-Ha-hА-Еа-е])\)|([A-Ha-hА-Еа-е])([).:]))\s*(.+)$/;
  const m = segment.match(allowLowercase ? bothRe : upperRe);
  if (!m) return null;

  const prefixMarker = Boolean(m[1]);
  const rawLabel = m[2] || m[3];
  const sep = m[4] || ')';
  const body = (m[5] || '').trim();
  if (!body) return null;

  // Guard against matching regular capitalized words ending with dot/colon or math like A:B
  if (sep === ':' && body.length <= 2 && /^[A-Z0-9]$/.test(body)) return null;

  const label = normalizeLabel(rawLabel);
  const { cleaned, isCorrect: suffixMarker } = stripCorrectMarkers(body);
  if (!cleaned) return null;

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

// 1) HEMIS format: blocks separated by ++++, options separated by ====, correct option prefixed with #
function tryParseHemisFormat(text) {
  if (!/^\s*={3,}\s*$/m.test(text) || !/^\s*\+{3,}\s*$/m.test(text)) {
    return null;
  }
  const blocks = text
    .split(/^\s*\+{3,}\s*$/m)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocks.length < 1) return null;

  const warnings = [];
  const questions = [];

  for (let i = 0; i < blocks.length; i++) {
    const parts = blocks[i]
      .split(/^\s*={3,}\s*$/m)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length < 2) continue;

    const qText = parts[0].replace(/^\d{1,4}[.)]\s*/, '').trim();
    const options = parts.slice(1).map((optRaw, idx) => {
      const { cleaned, isCorrect } = stripCorrectMarkers(optRaw);
      return {
        label: LABELS[idx] || String(idx + 1),
        option_text: cleaned,
        is_correct: isCorrect
      };
    });

    const hasCorrect = options.some((o) => o.is_correct);
    if (!hasCorrect) {
      warnings.push(`${questions.length + 1}-savol uchun # (to'g'ri javob) belgisi topilmadi.`);
    }
    questions.push({
      question_text: qText,
      code_snippet: '',
      image_url: '',
      explanation: '',
      points: 1,
      options,
      needsAnswerReview: !hasCorrect || options.length < 2
    });
  }

  return questions.length > 0 ? { questions, warnings } : null;
}

// 2) Quiz ? / + / - format
function tryParseQuizMarkerFormat(lines) {
  const qCount = lines.filter((l) => /^\?\s+/.test(l)).length;
  const optCount = lines.filter((l) => /^[+-]\s+/.test(l)).length;
  if (qCount < 1 || optCount < 2) return null;

  const questions = [];
  const warnings = [];
  let current = null;

  const pushCurrent = () => {
    if (!current) return;
    const hasCorrect = current.options.some((o) => o.is_correct);
    if (!hasCorrect) warnings.push(`${questions.length + 1}-savolda + (to'g'ri javob) topilmadi.`);
    questions.push({ ...current, needsAnswerReview: !hasCorrect || current.options.length < 2 });
    current = null;
  };

  for (const line of lines) {
    if (/^\?\s+/.test(line)) {
      pushCurrent();
      current = {
        question_text: line.replace(/^\?\s+/, '').trim(),
        code_snippet: '',
        image_url: '',
        explanation: '',
        points: 1,
        options: []
      };
    } else if (/^\+\s+/.test(line) && current) {
      current.options.push({
        label: LABELS[current.options.length] || String(current.options.length + 1),
        option_text: line.replace(/^\+\s+/, '').trim(),
        is_correct: true
      });
    } else if (/^-\s+/.test(line) && current) {
      current.options.push({
        label: LABELS[current.options.length] || String(current.options.length + 1),
        option_text: line.replace(/^-\s+/, '').trim(),
        is_correct: false
      });
    } else if (current) {
      if (current.options.length > 0) {
        current.options[current.options.length - 1].option_text += ` ${line}`;
      } else {
        current.question_text += `\n${line}`;
      }
    }
  }
  pushCurrent();
  return questions.length > 0 ? { questions, warnings } : null;
}

export function parseStructuredText(rawInput) {
  const warnings = [];
  const text = String(rawInput || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00a0/g, ' ');

  // Try HEMIS format first
  const hemis = tryParseHemisFormat(text);
  if (hemis) return hemis;

  const nonEmptyLines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !isBannerNoiseLine(l));

  if (nonEmptyLines.length === 0) {
    return {
      questions: [],
      warnings: ["Matn bo'sh yoki o'qib bo'lmadi"]
    };
  }

  // Try ? / + / - quiz format
  const quiz = tryParseQuizMarkerFormat(nonEmptyLines);
  if (quiz) return quiz;

  // Detect whether text uses uppercase option labels (A), B), C), D)) or lowercase (a), b), c), d))
  const upperOptCount = nonEmptyLines.filter((l) =>
    /^(?:[*+✓✔☑#]\s*)?(?:\([A-HА-Е]\)|[A-HА-Е][).:])/.test(l)
  ).length;
  const lowerOptCount = nonEmptyLines.filter((l) =>
    /^(?:[*+✓✔☑#]\s*)?(?:\([a-hа-е]\)|[a-hа-е][).:])/.test(l)
  ).length;
  const allowLowercaseOptions = upperOptCount === 0 && lowerOptCount >= 3;

  // Separate trailing answer key block if present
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

  const questionStartRe = /^(?:(savol|question|вопрос)\s*(\d{1,4})\s*[).:\-]|(№)\s*(\d{1,4})\s*[).:\-]?\s*|(\d{1,4})\s*[).])\s*(.*)$/i;
  const answerLineRe = /^(?:to['‘’`]?g['‘’`]?ri\s+javob|javob|answer|ответ)\s*[:=\-]\s*(.+)$/i;
  const explanationRe = /^(?:izoh|tushuntirish|explanation|комментарий)\s*[:=\-]\s*(.+)$/i;
  const imageRe = /^(?:rasm|image|img|изображение)\s*[:=\-]\s*(.+)$/i;
  const pointsRe = /^(?:ball|points?|score)\s*[:=\-]\s*(\d+(?:[.,]\d+)?)/i;
  const standaloneBallRe = /^\[\s*(\d+(?:[.,]\d+)?)\s*ball?\s*\]$|^\(\s*(\d+(?:[.,]\d+)?)\s*ball?\s*\)$/i;

  const parsedQuestions = [];
  let current = null;
  let lastQuestionNum = 0;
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

    // Standalone [2,2 ball] tag attaches to current question
    const sBall = line.match(standaloneBallRe);
    if (sBall && current) {
      const val = Number(String(sBall[1] || sBall[2]).replace(',', '.'));
      if (Number.isFinite(val) && val > 0) current.points = val;
      continue;
    }

    // Per-question answer line
    const ansMatch = line.match(answerLineRe);
    if (ansMatch && current) {
      const rawAns = ansMatch[1].trim();
      const letterMatch = rawAns.match(/^([A-Ha-hА-Еа-е])(?:[).:\s]|$)/);
      if (letterMatch) {
        current._explicitAnswerLabel = normalizeLabel(letterMatch[1]);
      } else {
        current._explicitAnswerText = rawAns.toLowerCase();
      }
      continue;
    }

    const imgMatch = line.match(imageRe);
    if (imgMatch && current) {
      current.image_url = imgMatch[1].trim();
      continue;
    }

    const expMatch = line.match(explanationRe);
    if (expMatch && current) {
      current.explanation = current.explanation
        ? `${current.explanation} ${expMatch[1].trim()}`
        : expMatch[1].trim();
      continue;
    }

    const ptsMatch = line.match(pointsRe);
    if (ptsMatch && current) {
      const val = Number(ptsMatch[1].replace(',', '.'));
      if (Number.isFinite(val) && val > 0) current.points = val;
      continue;
    }

    // Numbered question start candidate
    const qMatch = line.match(questionStartRe);
    if (qMatch) {
      const isExplicitKeyword = Boolean(qMatch[1] || qMatch[3]);
      const qNum = Number(qMatch[2] || qMatch[4] || qMatch[5]);
      const rawRest = (qMatch[6] || '').trim();
      const { points: tagPts, cleaned: cleanRest } = extractBallTag(rawRest);
      const hasBallTag = tagPts !== null;

      // Avoid breaking sub-statements inside a question (e.g., "1. xloroplast \n 2. mitoxondriya")
      const isLikelySubItem =
        current !== null &&
        current.options.length === 0 &&
        !isExplicitKeyword &&
        !hasBallTag &&
        qNum <= 10 &&
        (qNum <= lastQuestionNum ||
          (current.question_text.length > 0 && qNum !== lastQuestionNum + 1) ||
          (qNum === lastQuestionNum + 1 && !/\?\s*$/.test(current.question_text) && cleanRest.length < 48));

      // Also avoid splitting on stray years/numbers like "1991. ..." or huge numbers
      const isAbsurdNum = !isExplicitKeyword && !hasBallTag && qNum > 500;

      if (!isLikelySubItem && !isAbsurdNum) {
        finalizeCurrent();
        lastQuestionNum = qNum;
        current = {
          _num: qNum,
          question_text: cleanRest,
          code_snippet: '',
          image_url: '',
          explanation: '',
          points: tagPts || 1,
          options: [],
          _explicitAnswerLabel: null,
          _explicitAnswerText: null
        };
        continue;
      }
    }

    // Try option lines (including inline A) ... B) ... C) ... D) ...)
    const segments = splitInlineOptions(line);
    const matchedOptions = segments.map((seg) => matchOptionLine(seg, allowLowercaseOptions));
    if (matchedOptions.length > 0 && matchedOptions.every((m) => m !== null)) {
      if (!current) continue;
      for (const opt of matchedOptions) {
        current.options.push(opt);
      }
      continue;
    }

    // Single option fallback
    const singleOpt = matchOptionLine(line, allowLowercaseOptions);
    if (singleOpt && current) {
      current.options.push(singleOpt);
      continue;
    }

    // Continuation line
    if (current) {
      // Check if an inline [X,Y ball] tag sits in the continuation line
      const { points: extraPts, cleaned: lineWithoutBall } = extractBallTag(line);
      if (extraPts !== null && current.points === 1) {
        current.points = extraPts;
      }
      if (!lineWithoutBall) continue;

      if (current.options.length > 0) {
        // Ignore stray diagram labels or section headers after D)
        if (current.options.length >= 4 && /^\d{1,2}$/.test(lineWithoutBall)) continue;
        const lastOpt = current.options[current.options.length - 1];
        const { cleaned, isCorrect } = stripCorrectMarkers(lineWithoutBall);
        if (cleaned) {
          lastOpt.option_text = `${lastOpt.option_text} ${cleaned}`.trim();
        }
        if (isCorrect) lastOpt.is_correct = true;
      } else {
        current.question_text = current.question_text
          ? `${current.question_text}\n${lineWithoutBall}`.trim()
          : lineWithoutBall;
      }
    }
  }

  finalizeCurrent();

  // Deduplicate/sort options cleanly and apply answer key
  const result = parsedQuestions
    .filter((q) => q.question_text.trim().length > 0 || q.options.length >= 2)
    .map((q, idx) => {
      const qNumber = q._num || idx + 1;

      // Sort options A, B, C, D... if they were parsed out of order, preserving duplicates cleanly
      const seen = new Set();
      const cleanedOpts = [];
      for (const o of q.options) {
        const lbl = o.label || LABELS[cleanedOpts.length] || String(cleanedOpts.length + 1);
        if (seen.has(lbl)) continue;
        seen.add(lbl);
        cleanedOpts.push({
          label: lbl,
          option_text: o.option_text.trim(),
          is_correct: Boolean(o.is_correct)
        });
      }
      cleanedOpts.sort((a, b) => LABELS.indexOf(a.label) - LABELS.indexOf(b.label));

      const targetLabel =
        q._explicitAnswerLabel || answerKeyMap.get(qNumber) || answerKeyMap.get(idx + 1);
      if (targetLabel) {
        const found = cleanedOpts.find((o) => o.label === targetLabel);
        if (found) {
          cleanedOpts.forEach((o) => {
            o.is_correct = o.label === targetLabel;
          });
        }
      } else if (q._explicitAnswerText) {
        const found = cleanedOpts.find(
          (o) => o.option_text.toLowerCase() === q._explicitAnswerText
        );
        if (found) {
          cleanedOpts.forEach((o) => {
            o.is_correct = o === found;
          });
        }
      }

      const hasCorrect = cleanedOpts.some((o) => o.is_correct);
      const needsAnswerReview = !hasCorrect || cleanedOpts.length < 2;

      if (cleanedOpts.length < 2) {
        warnings.push(`${idx + 1}-savolda variantlar soni 2 tadan kam (${cleanedOpts.length} ta).`);
      } else if (!hasCorrect) {
        warnings.push(`${idx + 1}-savol uchun to'g'ri javob aniqlanmadi — qo'lda belgilang.`);
      }

      return {
        question_text: q.question_text.trim(),
        code_snippet: q.code_snippet.trim(),
        image_url: (q.image_url || '').trim(),
        explanation: q.explanation.trim(),
        points: Number.isFinite(q.points) && q.points > 0 ? q.points : 1,
        options: cleanedOpts,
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
