import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { getDb, runInTransaction } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  getPublicAiStatus,
  getAdminAiSettings,
  generateAiReply
} from '../services/aiService.js';

const router = express.Router();
router.use(authenticate);

const aiUploadsDir = path.join(config.uploadsDir, 'ai');
fs.mkdirSync(aiUploadsDir, { recursive: true });
const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const aiImageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(aiUploadsDir, { recursive: true });
      cb(null, aiUploadsDir);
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

function mapMessage(row) {
  let sources = [];
  try {
    const parsed = JSON.parse(row.sources_json || '[]');
    if (Array.isArray(parsed)) sources = parsed;
  } catch {
    sources = [];
  }
  return {
    id: row.id,
    session_id: row.session_id,
    role: row.role,
    content: row.content,
    image_url: row.image_url || '',
    sources,
    provider_used: row.provider_used || '',
    created_at: row.created_at
  };
}

function buildSessionTitle(text, questionContext) {
  if (questionContext?.question_text) {
    const cleaned = String(questionContext.question_text).replace(/\s+/g, ' ').trim();
    const short = cleaned.length > 62 ? `${cleaned.slice(0, 62)}...` : cleaned;
    return `Bahsli: ${short}`.slice(0, 70);
  }
  const cleaned = String(text || 'Yangi suhbat').replace(/\s+/g, ' ').trim();
  return cleaned.length > 70 ? `${cleaned.slice(0, 67)}...` : cleaned;
}

function resolveQuestionContext(db, attemptId, questionId, user) {
  const isManager = user.role === 'superadmin' || user.role === 'admin';
  const attempt = db
    .prepare(
      `SELECT a.id, a.user_id, a.test_id, t.title AS test_title
       FROM attempts a
       JOIN tests t ON t.id = a.test_id
       WHERE a.id = ?`
    )
    .get(attemptId);

  if (!attempt) {
    return { error: 'Test natijasi topilmadi', status: 404 };
  }
  if (Number(attempt.user_id) !== Number(user.id) && !isManager) {
    return { error: "Bu test natijasiga kirish huquqingiz yo'q", status: 403 };
  }

  const question = db
    .prepare(
      `SELECT id, question_text, code_snippet, image_url, explanation
       FROM questions
       WHERE id = ? AND test_id = ?`
    )
    .get(questionId, attempt.test_id);

  if (!question) {
    return { error: 'Savol topilmadi', status: 404 };
  }

  const options = db
    .prepare(
      'SELECT id, label, option_text, is_correct FROM options WHERE question_id = ? ORDER BY id ASC'
    )
    .all(question.id)
    .map((o) => ({
      id: o.id,
      label: o.label,
      option_text: o.option_text,
      is_correct: Number(o.is_correct) === 1
    }));

  const answerRow = db
    .prepare(
      'SELECT selected_option_id FROM attempt_answers WHERE attempt_id = ? AND question_id = ? LIMIT 1'
    )
    .get(attempt.id, question.id);

  return {
    context: {
      attempt_id: attempt.id,
      question_id: question.id,
      test_id: attempt.test_id,
      test_title: attempt.test_title,
      question_text: question.question_text,
      code_snippet: question.code_snippet || '',
      image_url: question.image_url || '',
      explanation: question.explanation || '',
      options,
      selected_option_id: answerRow?.selected_option_id ?? null
    }
  };
}

router.get('/status', (_req, res) => {
  const db = getDb();
  return res.json(getPublicAiStatus(db));
});

router.post('/upload-image', (req, res, next) => {
  const status = getPublicAiStatus(getDb());
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (!status.enabled && !isManager) {
    return res.status(403).json({
      error: "AI yordamchi hozircha administrator tomonidan o'chirilgan"
    });
  }
  return aiImageUpload.single('image')(req, res, (err) => {
    if (err) return next(err);
    if (!req.file) {
      return res.status(400).json({ error: 'Rasm fayli tanlanmadi' });
    }
    return res.json({ image_url: `/uploads/ai/${req.file.filename}` });
  });
});

router.get('/sessions', (req, res) => {
  const db = getDb();
  const sessions = db
    .prepare(
      `SELECT s.id, s.title, s.context_type, s.question_id, s.attempt_id,
              s.created_at, s.updated_at,
              (SELECT COUNT(*) FROM ai_chat_messages m WHERE m.session_id = s.id) AS message_count
       FROM ai_chat_sessions s
       WHERE s.user_id = ?
       ORDER BY s.updated_at DESC, s.id DESC
       LIMIT 40`
    )
    .all(req.user.id)
    .map((s) => ({
      ...s,
      message_count: Number(s.message_count || 0)
    }));

  return res.json({ sessions });
});

router.get('/sessions/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const session = db
    .prepare('SELECT * FROM ai_chat_sessions WHERE id = ? AND user_id = ?')
    .get(id, req.user.id);

  if (!session) {
    return res.status(404).json({ error: 'Suhbat topilmadi' });
  }

  const messages = db
    .prepare('SELECT * FROM ai_chat_messages WHERE session_id = ? ORDER BY id ASC')
    .all(id)
    .map(mapMessage);

  let questionContext = null;
  if (session.attempt_id && session.question_id) {
    const resolved = resolveQuestionContext(db, session.attempt_id, session.question_id, req.user);
    if (resolved.context) {
      questionContext = resolved.context;
    }
  }

  return res.json({ session, messages, question_context: questionContext });
});

router.delete('/sessions/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const session = db
    .prepare('SELECT id FROM ai_chat_sessions WHERE id = ? AND user_id = ?')
    .get(id, req.user.id);

  if (!session) {
    return res.status(404).json({ error: 'Suhbat topilmadi' });
  }

  db.prepare('DELETE FROM ai_chat_sessions WHERE id = ?').run(id);
  return res.json({ deleted: true });
});

router.post('/chat', async (req, res) => {
  const db = getDb();
  const status = getPublicAiStatus(db);
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';

  if (!status.enabled && !isManager) {
    return res.status(403).json({
      error: "AI yordamchi hozircha administrator tomonidan o'chirilgan"
    });
  }

  const rawSessionId = req.body.session_id ? Number(req.body.session_id) : null;
  const rawAttemptId = req.body.attempt_id ? Number(req.body.attempt_id) : null;
  const rawQuestionId = req.body.question_id ? Number(req.body.question_id) : null;
  const rawImageUrl = String(req.body.image_url || '').trim();
  const imageUrl = rawImageUrl && rawImageUrl.startsWith('/uploads/') ? rawImageUrl : '';
  let message = String(req.body.message || '').trim();

  if (message.length > 4000) {
    return res.status(400).json({ error: 'Xabar uzunligi 4000 belgidan oshmasligi kerak' });
  }

  let session = null;
  if (rawSessionId) {
    session = db
      .prepare('SELECT * FROM ai_chat_sessions WHERE id = ? AND user_id = ?')
      .get(rawSessionId, req.user.id);
    if (!session) {
      return res.status(404).json({ error: 'Suhbat topilmadi' });
    }
  }

  const effectiveAttemptId = rawAttemptId || session?.attempt_id || null;
  const effectiveQuestionId = rawQuestionId || session?.question_id || null;
  let questionContext = null;

  if (effectiveAttemptId && effectiveQuestionId) {
    const resolved = resolveQuestionContext(db, effectiveAttemptId, effectiveQuestionId, req.user);
    if (resolved.error) {
      return res.status(resolved.status).json({ error: resolved.error });
    }
    questionContext = resolved.context;
  }

  if (!message) {
    if (imageUrl) {
      message =
        "Ushbu rasmdagi savolni tahlil qilib, to'g'ri javobini batafsil tushuntirib bering.";
    } else if (questionContext) {
      message =
        "Ushbu test savoli menga bahsli tuyuldi. Onlayn manbalar asosida to'g'ri javob qaysi ekanini va nima uchun shundayligini batafsil tushuntirib bering.";
    } else {
      return res.status(400).json({ error: 'Savol yoki xabar matnini kiriting' });
    }
  }

  if (!session) {
    const contextType = questionContext ? 'dispute' : 'general';
    const title = buildSessionTitle(message, questionContext);
    const info = db
      .prepare(
        `INSERT INTO ai_chat_sessions (user_id, title, context_type, question_id, attempt_id)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        req.user.id,
        title,
        contextType,
        questionContext?.question_id ?? null,
        questionContext?.attempt_id ?? null
      );
    session = db.prepare('SELECT * FROM ai_chat_sessions WHERE id = ?').get(Number(info.lastInsertRowid));
  }

  const history = db
    .prepare(
      `SELECT role, content FROM ai_chat_messages
       WHERE session_id = ?
       ORDER BY id DESC
       LIMIT 10`
    )
    .all(session.id)
    .reverse();

  let aiResult;
  try {
    aiResult = await generateAiReply({
      db,
      userMessage: message,
      history,
      questionContext,
      imageUrl,
      isManager
    });
  } catch (err) {
    return res.status(502).json({
      error: err.message || 'AI javobini olishda xatolik yuz berdi'
    });
  }

  const saved = runInTransaction((tx) => {
    const userInfo = tx
      .prepare(
        `INSERT INTO ai_chat_messages (session_id, role, content, image_url, sources_json, provider_used)
         VALUES (?, 'user', ?, ?, '[]', '')`
      )
      .run(session.id, message, imageUrl);

    const assistantInfo = tx
      .prepare(
        `INSERT INTO ai_chat_messages (session_id, role, content, image_url, sources_json, provider_used)
         VALUES (?, 'assistant', ?, '', ?, ?)`
      )
      .run(
        session.id,
        aiResult.content,
        JSON.stringify(aiResult.sources || []),
        aiResult.provider_used || ''
      );

    tx.prepare("UPDATE ai_chat_sessions SET updated_at = datetime('now') WHERE id = ?").run(session.id);

    const updatedSession = tx.prepare('SELECT * FROM ai_chat_sessions WHERE id = ?').get(session.id);
    const userMsg = tx
      .prepare('SELECT * FROM ai_chat_messages WHERE id = ?')
      .get(Number(userInfo.lastInsertRowid));
    const assistantMsg = tx
      .prepare('SELECT * FROM ai_chat_messages WHERE id = ?')
      .get(Number(assistantInfo.lastInsertRowid));

    return {
      session: updatedSession,
      user_message: mapMessage(userMsg),
      assistant_message: mapMessage(assistantMsg),
      question_context: questionContext
    };
  });

  return res.json(saved);
});

// Admin-only AI configuration endpoints
router.get('/settings', requireRole('superadmin', 'admin'), (_req, res) => {
  return res.json(getAdminAiSettings(getDb()));
});

router.put('/settings', requireRole('superadmin', 'admin'), (req, res) => {
  const enabled = req.body.enabled === false ? '0' : '1';
  const webSearch = req.body.web_search === false ? '0' : '1';
  const rawProvider = String(req.body.provider || 'auto').trim().toLowerCase();
  const provider = ['auto', 'gemini', 'openai', 'online_search'].includes(rawProvider)
    ? rawProvider
    : 'auto';
  const model = String(req.body.model || '').trim().slice(0, 120);
  const baseUrl = String(req.body.base_url || '').trim().slice(0, 260);
  const newApiKey = typeof req.body.api_key === 'string' ? req.body.api_key.trim() : '';
  const clearApiKey = Boolean(req.body.clear_api_key);

  if (baseUrl && !/^https?:\/\//i.test(baseUrl)) {
    return res.status(400).json({ error: 'Base URL http:// yoki https:// bilan boshlanishi kerak' });
  }

  runInTransaction((tx) => {
    const upsert = tx.prepare(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
    );
    upsert.run('ai_enabled', enabled);
    upsert.run('ai_web_search', webSearch);
    upsert.run('ai_provider', provider);
    upsert.run('ai_model', model);
    upsert.run('ai_base_url', baseUrl);
    if (clearApiKey) {
      upsert.run('ai_api_key', '');
    } else if (newApiKey) {
      upsert.run('ai_api_key', newApiKey);
    }
  });

  return res.json(getAdminAiSettings(getDb()));
});

router.post('/settings/test', requireRole('superadmin', 'admin'), async (_req, res) => {
  try {
    const result = await generateAiReply({
      db: getDb(),
      userMessage: "O'zbekiston poytaxti qaysi shahar? 1 jumlada javob bering.",
      isManager: true
    });
    return res.json({
      ok: true,
      provider_used: result.provider_used,
      model_used: result.model_used || '',
      preview: result.content.slice(0, 260),
      sources_count: Array.isArray(result.sources) ? result.sources.length : 0
    });
  } catch (err) {
    return res.status(400).json({
      ok: false,
      error: err.message
    });
  }
});

export default router;
