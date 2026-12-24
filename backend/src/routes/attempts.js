import express from 'express';
import { getDb, runInTransaction } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { issueCertificateForAttempt, mapCertificateRow } from '../services/certificateService.js';

const router = express.Router();

function buildAttemptDetail(db, attemptId) {
  const attempt = db
    .prepare(
      `SELECT a.*, t.title AS test_title, t.category AS test_category, t.pass_percentage,
              u.full_name AS user_name, u.username AS user_username, u.email AS user_email
       FROM attempts a
       JOIN tests t ON t.id = a.test_id
       JOIN users u ON u.id = a.user_id
       WHERE a.id = ?`
    )
    .get(attemptId);

  if (!attempt) return null;

  const answers = db
    .prepare(
      'SELECT id, question_id, selected_option_id, is_correct FROM attempt_answers WHERE attempt_id = ? ORDER BY id ASC'
    )
    .all(attemptId);
  const answerMap = new Map(answers.map((a) => [Number(a.question_id), a]));

  const allQuestions = db
    .prepare('SELECT * FROM questions WHERE test_id = ? ORDER BY order_index ASC, id ASC')
    .all(attempt.test_id);
  const questionById = new Map(allQuestions.map((q) => [Number(q.id), q]));

  // When attempt used a subset (e.g. 20/25/30 random), show ONLY those questions in attempt order
  const questions =
    answers.length > 0
      ? answers.map((a) => questionById.get(Number(a.question_id))).filter(Boolean)
      : allQuestions;

  const optStmt = db.prepare(
    'SELECT id, label, option_text, is_correct FROM options WHERE question_id = ? ORDER BY id ASC'
  );

  const items = questions.map((q) => {
    const options = optStmt.all(q.id).map((o) => ({
      id: o.id,
      label: o.label,
      option_text: o.option_text,
      is_correct: Number(o.is_correct) === 1
    }));
    const saved = answerMap.get(Number(q.id));
    const correctOption = options.find((o) => o.is_correct);
    return {
      question_id: q.id,
      order_index: q.order_index,
      question_text: q.question_text,
      code_snippet: q.code_snippet,
      image_url: q.image_url || '',
      explanation: q.explanation,
      points: Number(q.points),
      selected_option_id: saved?.selected_option_id ?? null,
      correct_option_id: correctOption?.id ?? null,
      is_correct: saved ? Number(saved.is_correct) === 1 : false,
      options
    };
  });

  const certRow = db
    .prepare(
      `SELECT c.*, u.username AS user_username
       FROM certificates c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE c.attempt_id = ?
       LIMIT 1`
    )
    .get(attemptId);

  return {
    id: attempt.id,
    test_id: attempt.test_id,
    test_title: attempt.test_title,
    test_category: attempt.test_category,
    pass_percentage: Number(attempt.pass_percentage),
    user_id: attempt.user_id,
    user_name: attempt.user_name,
    user_username: attempt.user_username,
    user_email: attempt.user_email,
    score: Number(attempt.score),
    total_points: Number(attempt.total_points),
    correct_count: Number(attempt.correct_count),
    total_questions: Number(attempt.total_questions),
    percentage: Number(attempt.percentage),
    original_percentage: Number(attempt.original_percentage ?? attempt.percentage),
    passed: Number(attempt.passed) === 1,
    tab_switches: Number(attempt.tab_switches || 0),
    camera_violations: Number(attempt.camera_violations || 0),
    cheating_status: attempt.cheating_status || 'clean',
    violation_note: attempt.violation_note || '',
    started_at: attempt.started_at,
    submitted_at: attempt.submitted_at,
    certificate: certRow ? mapCertificateRow(certRow) : null,
    items
  };
}

// Submit attempt & grade strictly on server
router.post('/submit', authenticate, (req, res) => {
  const testId = Number(req.body.test_id);
  const startedAt = req.body.started_at ? String(req.body.started_at) : new Date().toISOString();
  const submittedAnswers = Array.isArray(req.body.answers) ? req.body.answers : [];

  if (!Number.isInteger(testId) || testId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri test ID' });
  }

  const db = getDb();
  const test = db.prepare('SELECT * FROM tests WHERE id = ?').get(testId);
  if (!test) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(test.is_published) !== 1 && !isManager) {
    return res.status(403).json({ error: 'Bu test hozircha nashr etilmagan' });
  }

  const allQuestions = db
    .prepare('SELECT * FROM questions WHERE test_id = ? ORDER BY order_index ASC, id ASC')
    .all(testId);

  if (allQuestions.length === 0) {
    return res.status(400).json({ error: 'Bu testda savollar mavjud emas' });
  }

  const questionById = new Map(allQuestions.map((q) => [Number(q.id), q]));

  // Support subset attempts (e.g. 20 / 25 / 30 random questions)
  const rawQuestionIds =
    Array.isArray(req.body.question_ids) && req.body.question_ids.length > 0
      ? req.body.question_ids
      : submittedAnswers.map((a) => a?.question_id);

  const seenIds = new Set();
  const targetQuestions = [];
  for (const rawId of rawQuestionIds) {
    const qId = Number(rawId);
    if (Number.isInteger(qId) && qId > 0 && !seenIds.has(qId) && questionById.has(qId)) {
      seenIds.add(qId);
      targetQuestions.push(questionById.get(qId));
    }
  }
  const selectedQuestions = targetQuestions.length > 0 ? targetQuestions : allQuestions;

  const userSelections = new Map();
  for (const ans of submittedAnswers) {
    const qId = Number(ans?.question_id);
    const optId = ans?.selected_option_id ? Number(ans.selected_option_id) : null;
    if (Number.isInteger(qId) && qId > 0) {
      userSelections.set(qId, optId);
    }
  }

  const optStmt = db.prepare('SELECT id, is_correct FROM options WHERE question_id = ?');
  let totalPoints = 0;
  let score = 0;
  let correctCount = 0;

  const gradedAnswers = selectedQuestions.map((q) => {
    const qPoints = Number(q.points) || 1;
    totalPoints += qPoints;

    const options = optStmt.all(q.id);
    const selectedId = userSelections.get(Number(q.id)) ?? null;
    const selectedOpt = selectedId
      ? options.find((o) => Number(o.id) === selectedId)
      : null;

    const isCorrect = selectedOpt ? Number(selectedOpt.is_correct) === 1 : false;
    if (isCorrect) {
      correctCount += 1;
      score += qPoints;
    }

    return {
      question_id: Number(q.id),
      selected_option_id: selectedOpt ? Number(selectedOpt.id) : null,
      is_correct: isCorrect ? 1 : 0
    };
  });

  const rawPercentage =
    totalPoints > 0 ? Math.round((score / totalPoints) * 10000) / 100 : 0;

  // Server-side enforcement of 3-strike tab/window switch & AI camera proctoring policy
  const tabSwitches = Math.max(0, Math.min(100, Math.floor(Number(req.body.tab_switches) || 0)));
  const cameraViolations = Math.max(
    0,
    Math.min(100, Math.floor(Number(req.body.camera_violations) || 0))
  );
  const cameraReason = String(req.body.camera_violation_reason || '').trim().slice(0, 220);
  const maxSwitches = Number(test.max_tab_switches ?? 3);
  const passPct = Number(test.pass_percentage);

  let cheatingStatus = 'clean';
  let finalPercentage = rawPercentage;
  let finalScore = score;
  let passed = rawPercentage >= passPct ? 1 : 0;
  const violationNotes = [];

  if (maxSwitches > 0 && tabSwitches > 0) {
    if (tabSwitches === 1) {
      cheatingStatus = 'warned';
      violationNotes.push(
        "1-marta boshqa oyna/tabga o'tilgan (ogohlantirish berildi, ball kamaytirilmadi)"
      );
    } else if (tabSwitches < maxSwitches) {
      cheatingStatus = 'penalized';
      const maxPenalizedPct = Math.max(0, passPct - 15);
      finalPercentage = Math.min(Math.round(rawPercentage * 0.4 * 100) / 100, maxPenalizedPct);
      finalScore = Math.round(((finalPercentage / 100) * totalPoints) * 100) / 100;
      passed = 0;
      violationNotes.push(
        `${tabSwitches}-marta boshqa oyna/tab ochilgani uchun natija past ko'rsatkichga tushirildi`
      );
    } else {
      cheatingStatus = 'disqualified';
      finalPercentage = Math.min(Math.round(rawPercentage * 0.2 * 100) / 100, 20);
      finalScore = Math.round(((finalPercentage / 100) * totalPoints) * 100) / 100;
      passed = 0;
      violationNotes.push(
        `${tabSwitches}-marta boshqa oyna/tab ochilgani sababli test qoidabuzarlik (past ko'rsatkich) bilan yakunlandi`
      );
    }
  }

  if (cameraViolations > 0) {
    const camDetail = cameraReason ? ` (${cameraReason})` : '';
    if (cameraViolations === 1) {
      if (cheatingStatus === 'clean') cheatingStatus = 'warned';
      violationNotes.push(
        `Kamera nazorati: 1-marta ogohlantirish — qo'shimcha odam/telefon/kamera yopilishi${camDetail}`
      );
    } else if (cameraViolations === 2) {
      if (cheatingStatus !== 'disqualified') {
        cheatingStatus = 'penalized';
        const maxPenalizedPct = Math.max(0, passPct - 15);
        finalPercentage = Math.min(
          finalPercentage,
          Math.round(rawPercentage * 0.4 * 100) / 100,
          maxPenalizedPct
        );
        finalScore = Math.round(((finalPercentage / 100) * totalPoints) * 100) / 100;
        passed = 0;
      }
      violationNotes.push(
        `Kamera nazorati: 2-marta qoidabuzarlik${camDetail} — natija past ko'rsatkichga tushirildi`
      );
    } else {
      cheatingStatus = 'disqualified';
      finalPercentage = Math.min(Math.round(rawPercentage * 0.2 * 100) / 100, 20);
      finalScore = Math.round(((finalPercentage / 100) * totalPoints) * 100) / 100;
      passed = 0;
      violationNotes.push(
        `Kamera nazorati: ${cameraViolations}-marta qoidabuzarlik${camDetail} sababli test avtomatik yakunlandi`
      );
    }
  }

  const violationNote = violationNotes.join(' · ');

  const attemptId = runInTransaction((tx) => {
    const resInsert = tx
      .prepare(
        `INSERT INTO attempts
           (test_id, user_id, score, total_points, correct_count, total_questions,
            percentage, original_percentage, passed, tab_switches, camera_violations,
            cheating_status, violation_note, started_at, submitted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
      )
      .run(
        testId,
        req.user.id,
        finalScore,
        totalPoints,
        correctCount,
        selectedQuestions.length,
        finalPercentage,
        rawPercentage,
        passed,
        tabSwitches,
        cameraViolations,
        cheatingStatus,
        violationNote,
        startedAt
      );
    const newId = Number(resInsert.lastInsertRowid);
    const ansStmt = tx.prepare(
      `INSERT INTO attempt_answers (attempt_id, question_id, selected_option_id, is_correct)
       VALUES (?, ?, ?, ?)`
    );
    for (const ga of gradedAnswers) {
      ansStmt.run(newId, ga.question_id, ga.selected_option_id, ga.is_correct);
    }
    if (passed === 1) {
      issueCertificateForAttempt(tx, newId);
    }
    return newId;
  });

  const detail = buildAttemptDetail(db, attemptId);
  return res.status(201).json({ attempt: detail });
});

// Current user's attempts
router.get('/my', authenticate, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.*, t.title AS test_title, t.category AS test_category, t.pass_percentage,
              c.id AS certificate_id, c.certificate_code
       FROM attempts a
       JOIN tests t ON t.id = a.test_id
       LEFT JOIN certificates c ON c.attempt_id = a.id
       WHERE a.user_id = ?
       ORDER BY a.submitted_at DESC, a.id DESC`
    )
    .all(req.user.id);

  return res.json({
    attempts: rows.map((r) => ({
      id: r.id,
      test_id: r.test_id,
      test_title: r.test_title,
      test_category: r.test_category,
      pass_percentage: Number(r.pass_percentage),
      score: Number(r.score),
      total_points: Number(r.total_points),
      correct_count: Number(r.correct_count),
      total_questions: Number(r.total_questions),
      percentage: Number(r.percentage),
      original_percentage: Number(r.original_percentage ?? r.percentage),
      passed: Number(r.passed) === 1,
      tab_switches: Number(r.tab_switches || 0),
      camera_violations: Number(r.camera_violations || 0),
      cheating_status: r.cheating_status || 'clean',
      violation_note: r.violation_note || '',
      certificate_id: r.certificate_id ?? null,
      certificate_code: r.certificate_code ?? null,
      started_at: r.started_at,
      submitted_at: r.submitted_at
    }))
  });
});

// All attempts (admin & superadmin)
router.get('/', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const db = getDb();
  const testId = req.query.test_id ? Number(req.query.test_id) : null;
  const q = String(req.query.q || '').trim().toLowerCase();

  const conditions = [];
  const params = [];

  if (testId && Number.isInteger(testId)) {
    conditions.push('a.test_id = ?');
    params.push(testId);
  }
  if (q) {
    conditions.push(
      '(lower(u.full_name) LIKE ? OR lower(u.username) LIKE ? OR lower(u.email) LIKE ? OR lower(t.title) LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT a.*, t.title AS test_title, t.category AS test_category, t.pass_percentage,
              u.full_name AS user_name, u.username AS user_username, u.email AS user_email,
              c.id AS certificate_id, c.certificate_code
       FROM attempts a
       JOIN tests t ON t.id = a.test_id
       JOIN users u ON u.id = a.user_id
       LEFT JOIN certificates c ON c.attempt_id = a.id
       ${whereClause}
       ORDER BY a.submitted_at DESC, a.id DESC`
    )
    .all(...params);

  return res.json({
    attempts: rows.map((r) => ({
      id: r.id,
      test_id: r.test_id,
      test_title: r.test_title,
      test_category: r.test_category,
      pass_percentage: Number(r.pass_percentage),
      user_id: r.user_id,
      user_name: r.user_name,
      user_username: r.user_username,
      user_email: r.user_email,
      score: Number(r.score),
      total_points: Number(r.total_points),
      correct_count: Number(r.correct_count),
      total_questions: Number(r.total_questions),
      percentage: Number(r.percentage),
      original_percentage: Number(r.original_percentage ?? r.percentage),
      passed: Number(r.passed) === 1,
      tab_switches: Number(r.tab_switches || 0),
      camera_violations: Number(r.camera_violations || 0),
      cheating_status: r.cheating_status || 'clean',
      violation_note: r.violation_note || '',
      certificate_id: r.certificate_id ?? null,
      certificate_code: r.certificate_code ?? null,
      started_at: r.started_at,
      submitted_at: r.submitted_at
    }))
  });
});

// Single attempt detail
router.get('/:id', authenticate, (req, res) => {
  const attemptId = Number(req.params.id);
  if (!Number.isInteger(attemptId) || attemptId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri urinish ID' });
  }

  const db = getDb();
  const detail = buildAttemptDetail(db, attemptId);
  if (!detail) {
    return res.status(404).json({ error: 'Natija topilmadi' });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(detail.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: 'Bu natijani ko\'rishga ruxsatingiz yo\'q' });
  }

  return res.json({ attempt: detail });
});

export default router;
