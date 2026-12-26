import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { getDb, runInTransaction } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { parsePdfBuffer } from '../services/pdfParser.js';
import { parseCodeInput } from '../services/codeParser.js';
import { getAiConfig } from '../services/aiService.js';

const router = express.Router();
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

const questionImagesDir = path.join(config.uploadsDir, 'questions');
fs.mkdirSync(questionImagesDir, { recursive: true });

const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(questionImagesDir, { recursive: true });
      cb(null, questionImagesDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ALLOWED_IMAGE_EXTS.has(ext) ? ext : '.png';
      cb(null, `${Date.now()}-${crypto.randomUUID()}${safeExt}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isImage = file.mimetype.startsWith('image/') && (!ext || ALLOWED_IMAGE_EXTS.has(ext));
    if (!isImage) {
      cb(new Error('Faqat rasm fayllari (.png, .jpg, .jpeg, .webp, .gif) ruxsat etiladi'));
      return;
    }
    cb(null, true);
  }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      cb(new Error('Faqat PDF (.pdf) fayllarini yuklash mumkin'));
      return;
    }
    cb(null, true);
  }
});

function validateAndNormalizeQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    return { error: 'Testda kamida bitta savol bo\'lishi kerak' };
  }

  const normalized = [];
  for (let i = 0; i < rawQuestions.length; i++) {
    const q = rawQuestions[i] || {};
    const questionText = String(q.question_text || '').trim();
    const codeSnippet = String(q.code_snippet || '').trim();
    const imageUrl = String(q.image_url || '').trim();
    const explanation = String(q.explanation || '').trim();
    const points = Number(q.points ?? 1);

    if (!questionText) {
      return { error: `${i + 1}-savol matni bo'sh bo'lmasligi kerak` };
    }
    if (!Number.isFinite(points) || points <= 0) {
      return { error: `${i + 1}-savol ball qiymati musbat son bo'lishi kerak` };
    }

    const rawOptions = Array.isArray(q.options) ? q.options : [];
    const options = rawOptions
      .map((opt, idx) => ({
        label: String(opt?.label || LABELS[idx] || String(idx + 1)).trim().toUpperCase(),
        option_text: String(opt?.option_text || '').trim(),
        is_correct: Boolean(opt?.is_correct)
      }))
      .filter((opt) => opt.option_text.length > 0);

    if (options.length < 2) {
      return { error: `${i + 1}-savolda kamida 2 ta bo'sh bo'lmagan variant bo'lishi kerak` };
    }
    if (!options.some((o) => o.is_correct)) {
      return { error: `${i + 1}-savol uchun to'g'ri javobni belgilang` };
    }

    normalized.push({
      question_text: questionText,
      code_snippet: codeSnippet,
      image_url: imageUrl,
      explanation,
      points,
      options
    });
  }

  return { questions: normalized };
}

function getTestWithQuestions(db, testId, includeAnswers) {
  const test = db
    .prepare(
      `SELECT t.*, u.full_name AS creator_name
       FROM tests t
       LEFT JOIN users u ON u.id = t.created_by
       WHERE t.id = ?`
    )
    .get(testId);

  if (!test) return null;

  const questions = db
    .prepare('SELECT * FROM questions WHERE test_id = ? ORDER BY order_index ASC, id ASC')
    .all(testId);

  const optionStmt = includeAnswers
    ? db.prepare('SELECT id, question_id, label, option_text, is_correct FROM options WHERE question_id = ? ORDER BY id ASC')
    : db.prepare('SELECT id, question_id, label, option_text FROM options WHERE question_id = ? ORDER BY id ASC');

  const mappedQuestions = questions.map((q) => {
    const options = optionStmt.all(q.id).map((o) =>
      includeAnswers
        ? { id: o.id, label: o.label, option_text: o.option_text, is_correct: Number(o.is_correct) === 1 }
        : { id: o.id, label: o.label, option_text: o.option_text }
    );

    const base = {
      id: q.id,
      order_index: q.order_index,
      question_text: q.question_text,
      code_snippet: q.code_snippet,
      image_url: q.image_url || '',
      points: Number(q.points),
      options
    };
    if (includeAnswers) {
      base.explanation = q.explanation;
    }
    return base;
  });

  return {
    id: test.id,
    title: test.title,
    description: test.description,
    category: test.category,
    time_limit_minutes: Number(test.time_limit_minutes),
    pass_percentage: Number(test.pass_percentage),
    is_published: Number(test.is_published) === 1,
    prevent_copy: Number(test.prevent_copy ?? 1) === 1,
    screenshot_protection: Number(test.screenshot_protection ?? 1) === 1,
    camera_proctoring: Number(test.camera_proctoring ?? 1) === 1,
    max_tab_switches: Number(test.max_tab_switches ?? 3),
    source_type: test.source_type,
    created_by: test.created_by,
    creator_name: test.creator_name || 'Noma\'lum',
    created_at: test.created_at,
    updated_at: test.updated_at,
    questions: mappedQuestions
  };
}

// List tests
router.get('/', authenticate, (req, res) => {
  const db = getDb();
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();

  const conditions = [];
  const params = [];

  if (!isManager) {
    conditions.push('t.is_published = 1');
  }
  if (search) {
    conditions.push('(lower(t.title) LIKE ? OR lower(t.description) LIKE ? OR lower(t.category) LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (category && category !== 'all') {
    conditions.push('lower(t.category) = lower(?)');
    params.push(category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT t.*,
              u.full_name AS creator_name,
              (SELECT COUNT(*) FROM questions q WHERE q.test_id = t.id) AS question_count,
              (SELECT COUNT(*) FROM attempts a WHERE a.test_id = t.id) AS attempt_count,
              (SELECT COUNT(*) FROM attempts a WHERE a.test_id = t.id AND a.user_id = ?) AS my_attempt_count
       FROM tests t
       LEFT JOIN users u ON u.id = t.created_by
       ${whereClause}
       ORDER BY t.created_at DESC`
    )
    .all(req.user.id, ...params);

  const categories = db
    .prepare(
      isManager
        ? 'SELECT DISTINCT category FROM tests ORDER BY category ASC'
        : 'SELECT DISTINCT category FROM tests WHERE is_published = 1 ORDER BY category ASC'
    )
    .all()
    .map((r) => r.category);

  return res.json({
    tests: rows.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      category: t.category,
      time_limit_minutes: Number(t.time_limit_minutes),
      pass_percentage: Number(t.pass_percentage),
      is_published: Number(t.is_published) === 1,
      prevent_copy: Number(t.prevent_copy ?? 1) === 1,
      screenshot_protection: Number(t.screenshot_protection ?? 1) === 1,
      camera_proctoring: Number(t.camera_proctoring ?? 1) === 1,
      max_tab_switches: Number(t.max_tab_switches ?? 3),
      source_type: t.source_type,
      created_by: t.created_by,
      creator_name: t.creator_name || 'Noma\'lum',
      created_at: t.created_at,
      updated_at: t.updated_at,
      question_count: Number(t.question_count || 0),
      attempt_count: Number(t.attempt_count || 0),
      my_attempt_count: Number(t.my_attempt_count || 0)
    })),
    categories
  });
});

// Parse PDF upload -> preview questions
router.post(
  '/parse-pdf',
  authenticate,
  requireRole('superadmin', 'admin'),
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file || !req.file.buffer) {
        return res.status(400).json({ error: 'PDF fayl tanlanmagan' });
      }
      const result = await parsePdfBuffer(req.file.buffer);
      return res.json(result);
    } catch (err) {
      return next(new Error(`PDF faylni o'qishda xatolik: ${err.message}`));
    }
  }
);

// Parse code / JSON / text template -> preview questions
router.post('/parse-code', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  try {
    const code = String(req.body.code || '');
    const format = String(req.body.format || 'auto');
    const result = parseCodeInput(code, format);
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// Auto-solve missing correct answers for imported questions via Gemini AI
router.post('/ai-solve-missing', authenticate, requireRole('superadmin', 'admin'), async (req, res) => {
  const db = getDb();
  const cfg = getAiConfig(db);
  if (!cfg.enabled || !cfg.apiKey || cfg.effectiveProvider !== 'gemini') {
    return res.status(400).json({
      error: "AI javob aniqlash uchun Google Gemini API kaliti ulangan bo'lishi kerak"
    });
  }

  const subject = String(req.body.subject || 'Umumiy fan').trim().slice(0, 100);
  const rawList = Array.isArray(req.body.questions) ? req.body.questions.slice(0, 60) : [];
  const validItems = rawList
    .filter((q) => q && String(q.question_text || '').trim() && Array.isArray(q.options) && q.options.length >= 2)
    .map((q) => ({
      index: Number(q.index),
      question_text: String(q.question_text || '').trim().slice(0, 700),
      options: q.options.slice(0, 8).map((o, i) => ({
        label: String(o?.label || LABELS[i] || String(i + 1)).toUpperCase(),
        option_text: String(o?.option_text || '').trim().slice(0, 260)
      }))
    }));

  if (validItems.length === 0) {
    return res.json({ answers: [], provider_used: 'none' });
  }

  const models = [
    ...new Set([cfg.model, 'gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-latest'].filter(Boolean))
  ];

  async function callBatch(batch) {
    const prompt = [
      `Siz ${subject} fani bo'yicha ekspert o'qituvchisiz.`,
      `Quyidagi test savollarining har biri uchun yagona TO'G'RI variant harfini (A/B/C/D...) va 1 qisqa izoh bering.`,
      `Faqat sof JSON massiv qaytaring: [{"index": 0, "answer": "C", "explanation": "..."}]`,
      '',
      JSON.stringify(batch)
    ].join('\n');

    for (const model of models) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent`;
      try {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.apiKey },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.15,
              maxOutputTokens: 3200,
              responseMimeType: 'application/json',
              ...(model.includes('gemini-3') ? { thinkingConfig: { thinkingBudget: 0 } } : {})
            }
          }),
          signal: AbortSignal.timeout(35000)
        });
        if (!resp.ok) continue;
        const data = await resp.json();
        const text = (data?.candidates?.[0]?.content?.parts || [])
          .filter((p) => !p.thought && typeof p.text === 'string')
          .map((p) => p.text)
          .join('')
          .trim()
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/i, '');
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          return { parsed, model };
        }
      } catch {
        continue;
      }
    }
    return { parsed: [], model: '' };
  }

  const allAnswers = [];
  let modelUsed = '';
  for (let i = 0; i < validItems.length; i += 10) {
    const batch = validItems.slice(i, i + 10);
    const { parsed, model } = await callBatch(batch);
    if (model) modelUsed = model;
    for (const item of parsed) {
      const idx = Number(item?.index);
      const ans = String(item?.answer || '').trim().toUpperCase().slice(0, 1);
      if (Number.isInteger(idx) && LABELS.includes(ans)) {
        allAnswers.push({
          index: idx,
          answer: ans,
          explanation: String(item?.explanation || '').trim().slice(0, 320)
        });
      }
    }
  }

  return res.json({ answers: allAnswers, provider_used: modelUsed || 'gemini' });
});

// Upload question image
router.post(
  '/upload-image',
  authenticate,
  requireRole('superadmin', 'admin'),
  imageUpload.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'Rasm fayli tanlanmagan' });
    }
    return res.status(201).json({
      image_url: `/uploads/questions/${req.file.filename}`,
      filename: req.file.filename
    });
  }
);

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Get lightweight test info for pre-test setup screen (20/25/30/All picker)
router.get('/:id/info', authenticate, (req, res) => {
  const testId = Number(req.params.id);
  if (!Number.isInteger(testId) || testId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri test ID' });
  }

  const db = getDb();
  const t = db
    .prepare(
      `SELECT t.id, t.title, t.description, t.category, t.time_limit_minutes, t.pass_percentage,
              t.is_published, t.prevent_copy, t.screenshot_protection, t.camera_proctoring, t.max_tab_switches,
              (SELECT COUNT(*) FROM questions q WHERE q.test_id = t.id) AS question_count
       FROM tests t
       WHERE t.id = ?`
    )
    .get(testId);

  if (!t) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(t.is_published) !== 1 && !isManager) {
    return res.status(403).json({ error: 'Bu test hozircha nashr etilmagan' });
  }

  return res.json({
    test: {
      id: t.id,
      title: t.title,
      description: t.description,
      category: t.category,
      time_limit_minutes: Number(t.time_limit_minutes),
      pass_percentage: Number(t.pass_percentage),
      is_published: Number(t.is_published) === 1,
      prevent_copy: Number(t.prevent_copy ?? 1) === 1,
      screenshot_protection: Number(t.screenshot_protection ?? 1) === 1,
      camera_proctoring: Number(t.camera_proctoring ?? 1) === 1,
      max_tab_switches: Number(t.max_tab_switches ?? 3),
      question_count: Number(t.question_count || 0)
    }
  });
});

// Get test for taking (NO is_correct / NO explanation leaked!)
// Supports ?count=20|25|30&shuffle=1|0
router.get('/:id/take', authenticate, (req, res) => {
  const testId = Number(req.params.id);
  if (!Number.isInteger(testId) || testId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri test ID' });
  }

  const db = getDb();
  const test = getTestWithQuestions(db, testId, false);
  if (!test) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (!test.is_published && !isManager) {
    return res.status(403).json({ error: 'Bu test hozircha nashr etilmagan' });
  }

  const totalBankQuestions = test.questions.length;
  const shuffleParam = String(req.query.shuffle ?? '1').toLowerCase();
  const shouldShuffle = shuffleParam !== '0' && shuffleParam !== 'false';
  const rawCount = req.query.count !== undefined ? Number(req.query.count) : 0;
  const requestedCount =
    Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;

  let selectedQuestions = shouldShuffle ? shuffleArray(test.questions) : [...test.questions];

  if (requestedCount > 0 && requestedCount < selectedQuestions.length) {
    selectedQuestions = selectedQuestions.slice(0, requestedCount);
  }

  if (shouldShuffle) {
    selectedQuestions = selectedQuestions.map((q) => ({
      ...q,
      options: shuffleArray(q.options).map((opt, idx) => ({
        ...opt,
        label: LABELS[idx] || String(idx + 1)
      }))
    }));
  }

  const effectiveTimeLimitMinutes =
    selectedQuestions.length < totalBankQuestions
      ? Math.max(15, Math.min(test.time_limit_minutes, Math.ceil(selectedQuestions.length * 1.5)))
      : test.time_limit_minutes;

  return res.json({
    test: {
      ...test,
      total_bank_questions: totalBankQuestions,
      selected_count: selectedQuestions.length,
      effective_time_limit_minutes: effectiveTimeLimitMinutes,
      shuffled: shouldShuffle,
      questions: selectedQuestions
    }
  });
});

// Get test for editing/management (includes answers & explanations)
router.get('/:id/manage', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const testId = Number(req.params.id);
  if (!Number.isInteger(testId) || testId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri test ID' });
  }

  const db = getDb();
  const test = getTestWithQuestions(db, testId, true);
  if (!test) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  return res.json({ test });
});

// Create test
router.post('/', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const title = String(req.body.title || '').trim();
  const description = String(req.body.description || '').trim();
  const category = String(req.body.category || 'Umumiy').trim() || 'Umumiy';
  const timeLimitMinutes = Math.max(1, Math.min(300, Number(req.body.time_limit_minutes || 30)));
  const passPercentage = Math.max(1, Math.min(100, Number(req.body.pass_percentage || 60)));
  const isPublished = req.body.is_published === false ? 0 : 1;
  const preventCopy = req.body.prevent_copy === false ? 0 : 1;
  const screenshotProtection = req.body.screenshot_protection === false ? 0 : 1;
  const defaultCamRow = getDb()
    .prepare("SELECT value FROM settings WHERE key = 'default_camera_proctoring'")
    .get();
  const cameraProctoring =
    req.body.camera_proctoring !== undefined
      ? req.body.camera_proctoring
        ? 1
        : 0
      : defaultCamRow?.value === '0'
        ? 0
        : 1;
  const rawMaxTab =
    req.body.max_tab_switches === undefined ? 3 : Number(req.body.max_tab_switches);
  const maxTabSwitches = Number.isFinite(rawMaxTab)
    ? Math.max(0, Math.min(10, Math.floor(rawMaxTab)))
    : 3;
  const sourceType = ['manual', 'pdf', 'code'].includes(req.body.source_type)
    ? req.body.source_type
    : 'manual';

  if (!title || title.length < 3) {
    return res.status(400).json({ error: 'Test nomi kamida 3 ta belgidan iborat bo\'lishi kerak' });
  }

  const validated = validateAndNormalizeQuestions(req.body.questions);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }

  const createdId = runInTransaction((db) => {
    const testRes = db
      .prepare(
        `INSERT INTO tests
           (title, description, category, time_limit_minutes, pass_percentage, is_published,
            prevent_copy, screenshot_protection, camera_proctoring, max_tab_switches, source_type, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        description,
        category,
        timeLimitMinutes,
        passPercentage,
        isPublished,
        preventCopy,
        screenshotProtection,
        cameraProctoring,
        maxTabSwitches,
        sourceType,
        req.user.id
      );

    const testId = Number(testRes.lastInsertRowid);
    const insertQ = db.prepare(
      `INSERT INTO questions (test_id, order_index, question_text, code_snippet, image_url, explanation, points)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insertOpt = db.prepare(
      `INSERT INTO options (question_id, label, option_text, is_correct)
       VALUES (?, ?, ?, ?)`
    );

    validated.questions.forEach((q, idx) => {
      const qRes = insertQ.run(
        testId,
        idx,
        q.question_text,
        q.code_snippet,
        q.image_url,
        q.explanation,
        q.points
      );
      const qId = Number(qRes.lastInsertRowid);
      for (const opt of q.options) {
        insertOpt.run(qId, opt.label, opt.option_text, opt.is_correct ? 1 : 0);
      }
    });

    return testId;
  });

  const test = getTestWithQuestions(getDb(), createdId, true);
  return res.status(201).json({ test });
});

// Update test
router.put('/:id', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const testId = Number(req.params.id);
  if (!Number.isInteger(testId) || testId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri test ID' });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id, source_type FROM tests WHERE id = ?').get(testId);
  if (!existing) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  const title = String(req.body.title || '').trim();
  const description = String(req.body.description || '').trim();
  const category = String(req.body.category || 'Umumiy').trim() || 'Umumiy';
  const timeLimitMinutes = Math.max(1, Math.min(300, Number(req.body.time_limit_minutes || 30)));
  const passPercentage = Math.max(1, Math.min(100, Number(req.body.pass_percentage || 60)));
  const isPublished = req.body.is_published === false ? 0 : 1;
  const preventCopy = req.body.prevent_copy === false ? 0 : 1;
  const screenshotProtection = req.body.screenshot_protection === false ? 0 : 1;
  const cameraProctoring =
    req.body.camera_proctoring !== undefined
      ? req.body.camera_proctoring
        ? 1
        : 0
      : 1;
  const rawMaxTab =
    req.body.max_tab_switches === undefined ? 3 : Number(req.body.max_tab_switches);
  const maxTabSwitches = Number.isFinite(rawMaxTab)
    ? Math.max(0, Math.min(10, Math.floor(rawMaxTab)))
    : 3;
  const sourceType = ['manual', 'pdf', 'code'].includes(req.body.source_type)
    ? req.body.source_type
    : existing.source_type;

  if (!title || title.length < 3) {
    return res.status(400).json({ error: 'Test nomi kamida 3 ta belgidan iborat bo\'lishi kerak' });
  }

  const validated = validateAndNormalizeQuestions(req.body.questions);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }

  runInTransaction((tx) => {
    tx.prepare(
      `UPDATE tests
       SET title = ?, description = ?, category = ?, time_limit_minutes = ?,
           pass_percentage = ?, is_published = ?, prevent_copy = ?,
           screenshot_protection = ?, camera_proctoring = ?, max_tab_switches = ?, source_type = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      title,
      description,
      category,
      timeLimitMinutes,
      passPercentage,
      isPublished,
      preventCopy,
      screenshotProtection,
      cameraProctoring,
      maxTabSwitches,
      sourceType,
      testId
    );

    tx.prepare('DELETE FROM questions WHERE test_id = ?').run(testId);

    const insertQ = tx.prepare(
      `INSERT INTO questions (test_id, order_index, question_text, code_snippet, image_url, explanation, points)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insertOpt = tx.prepare(
      `INSERT INTO options (question_id, label, option_text, is_correct)
       VALUES (?, ?, ?, ?)`
    );

    validated.questions.forEach((q, idx) => {
      const qRes = insertQ.run(
        testId,
        idx,
        q.question_text,
        q.code_snippet,
        q.image_url,
        q.explanation,
        q.points
      );
      const qId = Number(qRes.lastInsertRowid);
      for (const opt of q.options) {
        insertOpt.run(qId, opt.label, opt.option_text, opt.is_correct ? 1 : 0);
      }
    });
  });

  const test = getTestWithQuestions(db, testId, true);
  return res.json({ test });
});

// Update anti-cheat security settings for a single test
router.patch('/:id/security', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const testId = Number(req.params.id);
  if (!Number.isInteger(testId) || testId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri test ID' });
  }

  const db = getDb();
  const existing = db
    .prepare(
      'SELECT id, prevent_copy, screenshot_protection, camera_proctoring, max_tab_switches FROM tests WHERE id = ?'
    )
    .get(testId);
  if (!existing) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  const nextPreventCopy =
    req.body.prevent_copy !== undefined
      ? req.body.prevent_copy
        ? 1
        : 0
      : Number(existing.prevent_copy ?? 1);
  const nextScreenshot =
    req.body.screenshot_protection !== undefined
      ? req.body.screenshot_protection
        ? 1
        : 0
      : Number(existing.screenshot_protection ?? 1);
  const nextCamera =
    req.body.camera_proctoring !== undefined
      ? req.body.camera_proctoring
        ? 1
        : 0
      : Number(existing.camera_proctoring ?? 1);
  const rawMax =
    req.body.max_tab_switches !== undefined
      ? Number(req.body.max_tab_switches)
      : Number(existing.max_tab_switches ?? 3);
  const nextMaxTab = Number.isFinite(rawMax)
    ? Math.max(0, Math.min(10, Math.floor(rawMax)))
    : 3;

  db.prepare(
    `UPDATE tests
     SET prevent_copy = ?, screenshot_protection = ?, camera_proctoring = ?, max_tab_switches = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(nextPreventCopy, nextScreenshot, nextCamera, nextMaxTab, testId);

  return res.json({
    id: testId,
    prevent_copy: nextPreventCopy === 1,
    screenshot_protection: nextScreenshot === 1,
    camera_proctoring: nextCamera === 1,
    max_tab_switches: nextMaxTab
  });
});

// Toggle publish status
router.patch('/:id/publish', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const testId = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id, is_published FROM tests WHERE id = ?').get(testId);
  if (!existing) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  const nextState =
    req.body.is_published !== undefined
      ? req.body.is_published
        ? 1
        : 0
      : Number(existing.is_published) === 1
        ? 0
        : 1;

  db.prepare("UPDATE tests SET is_published = ?, updated_at = datetime('now') WHERE id = ?").run(
    nextState,
    testId
  );

  return res.json({ id: testId, is_published: nextState === 1 });
});

// Delete test
router.delete('/:id', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const testId = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM tests WHERE id = ?').get(testId);
  if (!existing) {
    return res.status(404).json({ error: 'Test topilmadi' });
  }

  db.prepare('DELETE FROM tests WHERE id = ?').run(testId);
  return res.json({ success: true });
});

export default router;
