import express from 'express';
import { getDb, runInTransaction } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { getAiConfig } from '../services/aiService.js';

const router = express.Router();
router.use(authenticate);

function normalizeUzbekText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc\u02bb`]/g, "'")
    .replace(/[«»“”„‟]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripPunctSpaces(str) {
  return normalizeUzbekText(str).replace(/\s+/g, '');
}

function normalizeFormulaText(str) {
  return normalizeUzbekText(str)
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/[×·]/g, '*')
    .replace(/\s+x\s+/g, '*')
    .replace(/→|->|↔/g, '=')
    .replace(/π/g, 'pi')
    .replace(/√\(([^)]+)\)/g, 'sqrt($1)')
    .replace(/√(\d+)/g, 'sqrt($1)')
    .replace(/[°$]/g, '')
    .replace(/\s+/g, '');
}

function gradeShortAnswer(userAnswer, acceptedSpec, usedPairs) {
  const norm = normalizeUzbekText(userAnswer);
  if (!norm) return { isCorrect: false };

  const spec = acceptedSpec || {};
  const pairGroup = spec.pairGroup || null;

  if (Array.isArray(spec.exact) && spec.exact.length > 0) {
    const compactUser = stripPunctSpaces(userAnswer);
    const formulaUser = normalizeFormulaText(userAnswer);
    for (const candidate of spec.exact) {
      const normCand = normalizeUzbekText(candidate);
      const formulaCand = normalizeFormulaText(candidate);
      if (
        norm === normCand ||
        compactUser === stripPunctSpaces(candidate) ||
        (formulaUser && formulaUser === formulaCand)
      ) {
        if (pairGroup) {
          const canonical = normCand.includes('talm')
            ? 'talmeh'
            : normCand.includes('tashb') || normCand.includes('xshat')
              ? 'tashbeh'
              : normCand;
          if (!usedPairs.has(pairGroup)) usedPairs.set(pairGroup, new Set());
          if (usedPairs.get(pairGroup).has(canonical)) {
            return { isCorrect: false };
          }
          usedPairs.get(pairGroup).add(canonical);
        }
        return { isCorrect: true };
      }
    }
  }

  if (Array.isArray(spec.punctOnly) && spec.punctOnly.length > 0) {
    const userPunct = normalizeUzbekText(userAnswer).replace(/[^"':,.;!?—\-()]/g, '');
    for (const p of spec.punctOnly) {
      if (userPunct && userPunct === p.replace(/\s+/g, '')) {
        return { isCorrect: true };
      }
    }
  }

  if (Array.isArray(spec.keywords) && spec.keywords.length > 0) {
    for (const kw of spec.keywords) {
      if (norm.includes(normalizeUzbekText(kw))) {
        return { isCorrect: true };
      }
    }
  }

  return { isCorrect: false };
}

async function gradeEssayWithGemini(db, promptText, rubricText, essayText, maxPoints = 24) {
  const trimmed = String(essayText || '').trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const paragraphs = trimmed
    ? trimmed
        .split(/\n+/)
        .map((p) => p.trim())
        .filter((p) => p.length > 20)
    : [];

  if (words.length === 0) {
    return {
      score: 0,
      feedback_uz: "Esse yozilmagan. Kamida 120–180 so'zdan iborat kirish, asosiy qism (3+ xatboshi) va xulosa yozing."
    };
  }
  if (words.length < 25) {
    return {
      score: Math.min(3, maxPoints),
      feedback_uz: `Esse juda qisqa (${words.length} so'z). Milliy sertifikat talabiga ko'ra kirish, kamida 3 xatboshili asosiy qism (hayotiy misollar bilan) va xulosa yozish kerak.`
    };
  }

  const cfg = getAiConfig(db);
  if (cfg.effectiveProvider === 'gemini' && cfg.apiKey) {
    const candidates = [...new Set([
      cfg.model,
      'gemini-3-flash-preview',
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite'
    ].filter(Boolean))];

    const graderPrompt = [
      `Siz O'zbekiston Milliy sertifikat (Ona tili va adabiyot) rasmiy esse baholovchisisiz.`,
      `Quyidagi esse matnini 0 dan ${maxPoints} ballgacha qat'iy, xolis baholang va faqat JSON qaytaring:`,
      '{ "score": <number 0 to ' + maxPoints + '>, "feedback_uz": "<aniq, tuzilgan o\'zbekcha tahlil: kirish, asosiy qism, xulosa, uslub, imlo, yaxshilash tavsiyalari>" }',
      '',
      '--- TOPSHIRIQ ---',
      promptText,
      '',
      '--- BAHOLASH MEZONLARI ---',
      rubricText,
      '',
      `--- O'QUVCHI ESSESI (${words.length} so'z, ${paragraphs.length} xatboshi) ---`,
      trimmed
    ].join('\n');

    for (const model of candidates) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': cfg.apiKey
          },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: graderPrompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
              maxOutputTokens: 700
            }
          }),
          signal: AbortSignal.timeout(20000)
        });
        if (!res.ok) {
          if (res.status === 404 || res.status === 429 || res.status === 503) continue;
          break;
        }
        const data = await res.json();
        const text = (data?.candidates?.[0]?.content?.parts || [])
          .map((p) => p.text || '')
          .join('')
          .trim()
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/i, '');
        const parsed = JSON.parse(text);
        const score = Math.max(
          0,
          Math.min(maxPoints, Math.round(Number(parsed.score || 0) * 10) / 10)
        );
        const feedback = String(parsed.feedback_uz || '').trim();
        if (feedback) {
          return { score, feedback_uz: feedback };
        }
      } catch {
        continue;
      }
    }
  }

  // Fallback heuristic when AI API is temporarily unavailable
  let heuristic = 4;
  if (words.length >= 60) heuristic += 4;
  if (words.length >= 120) heuristic += 4;
  if (words.length >= 180) heuristic += 3;
  if (paragraphs.length >= 3) heuristic += 3;
  if (paragraphs.length >= 5) heuristic += 2;
  const finalScore = Math.min(maxPoints, heuristic);

  return {
    score: finalScore,
    feedback_uz: `Dastlabki avtomatik baholash (${words.length} so'z, ${paragraphs.length} xatboshi). AI tekshiruvi vaqtincha band bo'lgani uchun ball tuzilma va hajm asosida hisoblandi — o'qituvchi qayta ko'rib chiqishi mumkin.`
  };
}

// List closed test collections
router.get('/', (req, res) => {
  const db = getDb();
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  const where = isManager ? '' : 'WHERE ct.is_published = 1';

  const rows = db
    .prepare(
      `SELECT ct.*,
              (SELECT COUNT(*) FROM closed_questions q WHERE q.closed_test_id = ct.id) AS total_items,
              (SELECT COUNT(*) FROM closed_questions q WHERE q.closed_test_id = ct.id AND q.question_type = 'short_text') AS short_count,
              (SELECT COUNT(*) FROM closed_questions q WHERE q.closed_test_id = ct.id AND q.question_type = 'essay') AS essay_count,
              (SELECT COALESCE(SUM(q.points), 0) FROM closed_questions q WHERE q.closed_test_id = ct.id) AS total_points
       FROM closed_tests ct
       ${where}
       ORDER BY ct.id DESC`
    )
    .all();

  return res.json({
    closed_tests: rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      time_limit_minutes: Number(r.time_limit_minutes),
      pass_percentage: Number(r.pass_percentage),
      is_published: Number(r.is_published) === 1,
      total_items: Number(r.total_items || 0),
      short_count: Number(r.short_count || 0),
      essay_count: Number(r.essay_count || 0),
      total_points: Math.round(Number(r.total_points || 0) * 10) / 10,
      created_at: r.created_at
    }))
  });
});

// Current user's closed attempts
router.get('/attempts/my', (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.*, ct.title AS test_title, ct.category AS test_category, ct.pass_percentage
       FROM closed_attempts a
       JOIN closed_tests ct ON ct.id = a.closed_test_id
       WHERE a.user_id = ?
       ORDER BY a.submitted_at DESC, a.id DESC`
    )
    .all(req.user.id);

  return res.json({
    attempts: rows.map((r) => ({
      ...r,
      score: Number(r.score),
      total_points: Number(r.total_points),
      percentage: Number(r.percentage),
      passed: Number(r.passed) === 1
    }))
  });
});

// All closed attempts (Admin / Superadmin)
router.get('/attempts', requireRole('superadmin', 'admin'), (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.*, ct.title AS test_title, ct.category AS test_category, ct.pass_percentage,
              u.full_name AS user_name, u.username AS user_username
       FROM closed_attempts a
       JOIN closed_tests ct ON ct.id = a.closed_test_id
       JOIN users u ON u.id = a.user_id
       ORDER BY a.submitted_at DESC, a.id DESC`
    )
    .all();

  return res.json({
    attempts: rows.map((r) => ({
      ...r,
      score: Number(r.score),
      total_points: Number(r.total_points),
      percentage: Number(r.percentage),
      passed: Number(r.passed) === 1
    }))
  });
});

// Detailed closed attempt review
router.get('/attempts/:attemptId', (req, res) => {
  const attemptId = Number(req.params.attemptId);
  const db = getDb();
  const attempt = db
    .prepare(
      `SELECT a.*, ct.title AS test_title, ct.category AS test_category, ct.pass_percentage,
              u.full_name AS user_name, u.username AS user_username
       FROM closed_attempts a
       JOIN closed_tests ct ON ct.id = a.closed_test_id
       JOIN users u ON u.id = a.user_id
       WHERE a.id = ?`
    )
    .get(attemptId);

  if (!attempt) {
    return res.status(404).json({ error: 'Yopiq test natijasi topilmadi' });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(attempt.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: "Bu natijani ko'rish huquqingiz yo'q" });
  }

  const items = db
    .prepare(
      `SELECT q.id AS question_id, q.question_code, q.question_type, q.prompt_text,
              q.image_url, q.display_answer, q.explanation, q.points, q.rubric_text,
              aa.user_answer, aa.awarded_points, aa.is_correct, aa.ai_feedback
       FROM closed_questions q
       LEFT JOIN closed_attempt_answers aa
         ON aa.closed_question_id = q.id AND aa.closed_attempt_id = ?
       WHERE q.closed_test_id = ?
       ORDER BY q.order_index ASC, q.id ASC`
    )
    .all(attemptId, attempt.closed_test_id)
    .map((r) => ({
      ...r,
      points: Number(r.points),
      awarded_points: Number(r.awarded_points || 0),
      is_correct: Number(r.is_correct) === 1,
      user_answer: r.user_answer || '',
      ai_feedback: r.ai_feedback || ''
    }));

  return res.json({
    attempt: {
      ...attempt,
      score: Number(attempt.score),
      total_points: Number(attempt.total_points),
      percentage: Number(attempt.percentage),
      passed: Number(attempt.passed) === 1,
      items
    }
  });
});

// Get single closed test + questions
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const ct = db.prepare('SELECT * FROM closed_tests WHERE id = ?').get(id);
  if (!ct) {
    return res.status(404).json({ error: "Yopiq test to'plami topilmadi" });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(ct.is_published) !== 1 && !isManager) {
    return res.status(403).json({ error: 'Bu test hozircha nashr etilmagan' });
  }

  const includeAnswers = isManager && req.query.include_answers === '1';
  const questions = db
    .prepare(
      'SELECT * FROM closed_questions WHERE closed_test_id = ? ORDER BY order_index ASC, id ASC'
    )
    .all(id)
    .map((q) => {
      const base = {
        id: q.id,
        question_code: q.question_code,
        question_type: q.question_type,
        prompt_text: q.prompt_text,
        image_url: q.image_url || '',
        points: Number(q.points),
        rubric_text: q.rubric_text || ''
      };
      if (includeAnswers) {
        base.display_answer = q.display_answer || '';
        base.explanation = q.explanation || '';
      }
      return base;
    });

  const totalPoints = Math.round(questions.reduce((s, q) => s + q.points, 0) * 10) / 10;

  return res.json({
    closed_test: {
      id: ct.id,
      title: ct.title,
      description: ct.description,
      category: ct.category,
      time_limit_minutes: Number(ct.time_limit_minutes),
      pass_percentage: Number(ct.pass_percentage),
      is_published: Number(ct.is_published) === 1,
      total_points: totalPoints,
      questions
    }
  });
});

// Submit closed test answers (auto-grade short_text + Gemini AI grade essay)
router.post('/:id/submit', async (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const ct = db.prepare('SELECT * FROM closed_tests WHERE id = ?').get(id);
  if (!ct) {
    return res.status(404).json({ error: "Yopiq test to'plami topilmadi" });
  }

  const questions = db
    .prepare(
      'SELECT * FROM closed_questions WHERE closed_test_id = ? ORDER BY order_index ASC, id ASC'
    )
    .all(id);

  if (questions.length === 0) {
    return res.status(400).json({ error: 'Bu testda savollar mavjud emas' });
  }

  const answerInput = Array.isArray(req.body.answers) ? req.body.answers : [];
  const answerMap = new Map(
    answerInput.map((a) => [Number(a.question_id), String(a.user_answer ?? '').trim()])
  );

  const startedAt = req.body.started_at ? String(req.body.started_at) : new Date().toISOString();
  const usedPairs = new Map();
  let totalPoints = 0;
  let score = 0;

  const graded = [];
  for (const q of questions) {
    const pts = Number(q.points) || 1;
    totalPoints += pts;
    const userAnswer = answerMap.get(Number(q.id)) || '';

    if (q.question_type === 'essay') {
      const essayResult = await gradeEssayWithGemini(
        db,
        q.prompt_text,
        q.rubric_text,
        userAnswer,
        pts
      );
      score += essayResult.score;
      graded.push({
        closed_question_id: q.id,
        user_answer: userAnswer,
        awarded_points: essayResult.score,
        is_correct: essayResult.score >= pts * 0.6 ? 1 : 0,
        ai_feedback: essayResult.feedback_uz
      });
    } else {
      let spec = {};
      try {
        spec = JSON.parse(q.accepted_answers_json || '{}');
      } catch {
        spec = {};
      }
      const resShort = gradeShortAnswer(userAnswer, spec, usedPairs);
      const awarded = resShort.isCorrect ? pts : 0;
      score += awarded;
      graded.push({
        closed_question_id: q.id,
        user_answer: userAnswer,
        awarded_points: awarded,
        is_correct: resShort.isCorrect ? 1 : 0,
        ai_feedback: ''
      });
    }
  }

  score = Math.round(score * 100) / 100;
  totalPoints = Math.round(totalPoints * 100) / 100;
  const percentage =
    totalPoints > 0 ? Math.round((score / totalPoints) * 10000) / 100 : 0;
  const passed = percentage >= Number(ct.pass_percentage) ? 1 : 0;

  const attemptId = runInTransaction((tx) => {
    const ins = tx
      .prepare(
        `INSERT INTO closed_attempts
           (closed_test_id, user_id, score, total_points, percentage, passed, started_at, submitted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`
      )
      .run(id, req.user.id, score, totalPoints, percentage, passed, startedAt);
    const newId = Number(ins.lastInsertRowid);

    const insAns = tx.prepare(
      `INSERT INTO closed_attempt_answers
         (closed_attempt_id, closed_question_id, user_answer, awarded_points, is_correct, ai_feedback)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const g of graded) {
      insAns.run(
        newId,
        g.closed_question_id,
        g.user_answer,
        g.awarded_points,
        g.is_correct,
        g.ai_feedback
      );
    }
    return newId;
  });

  return res.status(201).json({
    attempt: {
      id: attemptId,
      closed_test_id: id,
      score,
      total_points: totalPoints,
      percentage,
      passed: passed === 1
    }
  });
});

// Admin: Create new closed test collection
router.post('/', requireRole('superadmin', 'admin'), (req, res) => {
  const title = String(req.body.title || '').trim();
  const description = String(req.body.description || '').trim();
  const category = String(req.body.category || 'Umumiy').trim();
  const timeLimitMinutes = Math.max(5, Math.min(300, Number(req.body.time_limit_minutes || 60)));
  const passPercentage = Math.max(1, Math.min(100, Number(req.body.pass_percentage || 60)));
  const rawQs = Array.isArray(req.body.questions) ? req.body.questions : [];

  if (!title || title.length < 3) {
    return res.status(400).json({ error: "To'plam nomi kamida 3 ta belgidan iborat bo'lishi kerak" });
  }
  if (rawQs.length === 0) {
    return res.status(400).json({ error: "Kamida bitta yopiq savol qo'shing" });
  }

  const createdId = runInTransaction((tx) => {
    const info = tx
      .prepare(
        `INSERT INTO closed_tests
           (title, description, category, time_limit_minutes, pass_percentage, is_published, created_by)
         VALUES (?, ?, ?, ?, ?, 1, ?)`
      )
      .run(title, description, category, timeLimitMinutes, passPercentage, req.user.id);
    const ctId = Number(info.lastInsertRowid);

    const insertQ = tx.prepare(
      `INSERT INTO closed_questions
         (closed_test_id, order_index, question_code, question_type, prompt_text,
          image_url, accepted_answers_json, display_answer, explanation, points, rubric_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    rawQs.forEach((q, idx) => {
      const qType = q.question_type === 'essay' ? 'essay' : 'short_text';
      const display = String(q.display_answer || '').trim();
      const accepted =
        qType === 'short_text'
          ? { exact: display.split(',').map((s) => s.trim()).filter(Boolean) }
          : {};
      insertQ.run(
        ctId,
        idx,
        String(q.question_code || idx + 1).trim(),
        qType,
        String(q.prompt_text || '').trim(),
        String(q.image_url || '').trim(),
        JSON.stringify(accepted),
        display,
        String(q.explanation || '').trim(),
        Number(q.points || 1),
        String(q.rubric_text || '').trim()
      );
    });
    return ctId;
  });

  return res.status(201).json({ id: createdId });
});

// Admin: Delete closed test
router.delete('/:id', requireRole('superadmin', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM closed_tests WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: "Yopiq test to'plami topilmadi" });
  }
  db.prepare('DELETE FROM closed_tests WHERE id = ?').run(id);
  return res.json({ success: true });
});

export default router;
