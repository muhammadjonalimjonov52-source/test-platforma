import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';
import { ensureTarixMilliySertifikatSeeded } from './seedTarixMilliySertifikat.js';
import {
  ensureOnaTiliSeeded,
  ensureOnaTiliClosedTestSeeded
} from './seedOnaTiliMilliySertifikat.js';
import {
  ensureMatematikaSeeded,
  ensureMatematikaClosedTestSeeded
} from './seedMatematikaMilliySertifikat.js';
import {
  ensureBiologiyaSeeded,
  ensureBiologiyaClosedTestSeeded
} from './seedBiologiyaMilliySertifikat.js';
import {
  ensureKimyoSeeded,
  ensureKimyoClosedTestSeeded
} from './seedKimyoMilliySertifikat.js';
import { ensureNewsSeeded } from './seedNews.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbInstance = null;

export function getDb() {
  if (!dbInstance) {
    throw new Error('Database hali ishga tushirilmagan (initDatabase chaqirilmagan)');
  }
  return dbInstance;
}

export function runInTransaction(fn) {
  const db = getDb();
  db.exec('BEGIN');
  try {
    const result = fn(db);
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback errors if transaction already ended
    }
    throw err;
  }
}

export function initDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
  const db = new DatabaseSync(config.dbPath);

  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schemaSql);

  // Idempotent migration: add image_url column if upgrading an older DB
  const questionCols = db.prepare('PRAGMA table_info(questions)').all();
  if (!questionCols.some((c) => c.name === 'image_url')) {
    db.exec("ALTER TABLE questions ADD COLUMN image_url TEXT NOT NULL DEFAULT ''");
  }

  // Idempotent migrations: anti-cheat settings on tests
  const testCols = db.prepare('PRAGMA table_info(tests)').all();
  if (!testCols.some((c) => c.name === 'prevent_copy')) {
    db.exec('ALTER TABLE tests ADD COLUMN prevent_copy INTEGER NOT NULL DEFAULT 1');
  }
  if (!testCols.some((c) => c.name === 'screenshot_protection')) {
    db.exec('ALTER TABLE tests ADD COLUMN screenshot_protection INTEGER NOT NULL DEFAULT 1');
  }
  if (!testCols.some((c) => c.name === 'max_tab_switches')) {
    db.exec('ALTER TABLE tests ADD COLUMN max_tab_switches INTEGER NOT NULL DEFAULT 3');
  }
  if (!testCols.some((c) => c.name === 'camera_proctoring')) {
    db.exec('ALTER TABLE tests ADD COLUMN camera_proctoring INTEGER NOT NULL DEFAULT 1');
  }

  // Idempotent migrations: anti-cheat tracking on attempts
  const attemptCols = db.prepare('PRAGMA table_info(attempts)').all();
  if (!attemptCols.some((c) => c.name === 'tab_switches')) {
    db.exec('ALTER TABLE attempts ADD COLUMN tab_switches INTEGER NOT NULL DEFAULT 0');
  }
  if (!attemptCols.some((c) => c.name === 'cheating_status')) {
    db.exec("ALTER TABLE attempts ADD COLUMN cheating_status TEXT NOT NULL DEFAULT 'clean'");
  }
  if (!attemptCols.some((c) => c.name === 'original_percentage')) {
    db.exec('ALTER TABLE attempts ADD COLUMN original_percentage REAL NOT NULL DEFAULT 0');
  }
  if (!attemptCols.some((c) => c.name === 'violation_note')) {
    db.exec("ALTER TABLE attempts ADD COLUMN violation_note TEXT NOT NULL DEFAULT ''");
  }
  if (!attemptCols.some((c) => c.name === 'camera_violations')) {
    db.exec('ALTER TABLE attempts ADD COLUMN camera_violations INTEGER NOT NULL DEFAULT 0');
  }

  // Idempotent migration: image_url on AI chat messages
  const aiMsgCols = db.prepare('PRAGMA table_info(ai_chat_messages)').all();
  if (!aiMsgCols.some((c) => c.name === 'image_url')) {
    db.exec("ALTER TABLE ai_chat_messages ADD COLUMN image_url TEXT NOT NULL DEFAULT ''");
  }

  // Ensure default global security settings exist
  const ensureSetting = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  );
  ensureSetting.run('default_prevent_copy', '1');
  ensureSetting.run('default_screenshot_protection', '1');
  ensureSetting.run('default_camera_proctoring', '1');
  ensureSetting.run('default_max_tab_switches', '3');

  // Ensure default AI assistant settings exist
  ensureSetting.run('ai_enabled', '1');
  ensureSetting.run('ai_provider', 'auto');
  ensureSetting.run('ai_api_key', '');
  ensureSetting.run('ai_model', '');
  ensureSetting.run('ai_base_url', '');
  ensureSetting.run('ai_web_search', '1');

  // Ensure default Contact / Author profile settings exist
  ensureSetting.run('contact_name', 'Muhammadjon');
  ensureSetting.run('contact_role', 'Test Platforma muallifi · Videographer');
  ensureSetting.run('contact_location', 'Andijon • Namangan');
  ensureSetting.run(
    'contact_bio',
    'Oddiy lahzalar — unutilmas kadrlarda. Platforma bo‘yicha savol, taklif va hamkorlik uchun quyidagi rasmiy sahifalarim orqali bog‘lanishingiz mumkin.'
  );
  ensureSetting.run('contact_telegram_label', 'Muhammadjon');
  ensureSetting.run('contact_telegram_username', 'mukhammed_121');
  ensureSetting.run('contact_telegram_url', 'https://t.me/mukhammed_121');
  ensureSetting.run('contact_instagram_username', 'mukhammed_official');
  ensureSetting.run('contact_instagram_url', 'https://instagram.com/mukhammed_official');
  ensureSetting.run('contact_phone', '');

  // One-time safe migration if Telegram contact still holds previous placeholder handle
  db.prepare(
    `UPDATE settings SET value = 'mukhammed_121', updated_at = datetime('now')
     WHERE key = 'contact_telegram_username' AND value = 'mukhammed_official'`
  ).run();
  db.prepare(
    `UPDATE settings SET value = 'https://t.me/mukhammed_121', updated_at = datetime('now')
     WHERE key = 'contact_telegram_url' AND value = 'https://t.me/mukhammed_official'`
  ).run();

  dbInstance = db;

  seedSuperadminAndDemoTest(db);

  return db;
}

function seedSuperadminAndDemoTest(db) {
  let superadmin = db
    .prepare("SELECT id FROM users WHERE role = 'superadmin' ORDER BY id ASC LIMIT 1")
    .get();

  if (!superadmin) {
    const existingByIdentity = db
      .prepare('SELECT id FROM users WHERE lower(email) = lower(?) OR lower(username) = lower(?) LIMIT 1')
      .get(config.superadmin.email, config.superadmin.username);

    if (existingByIdentity) {
      db.prepare("UPDATE users SET role = 'superadmin', is_active = 1 WHERE id = ?").run(
        existingByIdentity.id
      );
      superadmin = { id: existingByIdentity.id };
    } else {
      const passwordHash = bcrypt.hashSync(config.superadmin.password, 10);
      const res = db
        .prepare(
          `INSERT INTO users (full_name, username, email, password_hash, role, is_active)
           VALUES (?, ?, ?, ?, 'superadmin', 1)`
        )
        .run(
          config.superadmin.name,
          config.superadmin.username,
          config.superadmin.email,
          passwordHash
        );
      superadmin = { id: Number(res.lastInsertRowid) };
    }
  }

  const testCount = db.prepare('SELECT COUNT(*) AS count FROM tests').get().count;
  if (Number(testCount) === 0) {
    runInTransaction((tx) => {
      const testRes = tx
        .prepare(
          `INSERT INTO tests (title, description, category, time_limit_minutes, pass_percentage, is_published, source_type, created_by)
           VALUES (?, ?, ?, ?, ?, 1, 'manual', ?)`
        )
        .run(
          'Dasturlash va Web Asoslari — Namuna Test',
          'Platforma imkoniyatlari bilan tanishish uchun tayyorlangan 4 ta savolli namuna test (HTML, JavaScript, HTTP va SQL asoslari).',
          'Dasturlash',
          15,
          60,
          superadmin.id
        );
      const testId = Number(testRes.lastInsertRowid);

      const demoQuestions = [
        {
          question_text: 'JavaScript-da quyidagi kod natijasi nima bo\'ladi?',
          code_snippet: 'console.log(typeof null);',
          explanation: 'JavaScript tilining tarixiy xususiyati tufayli typeof null qiymati "object" qaytaradi.',
          points: 1,
          options: [
            { label: 'A', option_text: '"null"', is_correct: 0 },
            { label: 'B', option_text: '"object"', is_correct: 1 },
            { label: 'C', option_text: '"undefined"', is_correct: 0 },
            { label: 'D', option_text: '"boolean"', is_correct: 0 }
          ]
        },
        {
          question_text: 'REST API da yangi resurs yaratish uchun odatda qaysi HTTP metodi ishlatiladi?',
          code_snippet: '',
          explanation: 'POST metodi serverda yangi yozuv/resurs yaratish uchun ishlatiladi.',
          points: 1,
          options: [
            { label: 'A', option_text: 'GET', is_correct: 0 },
            { label: 'B', option_text: 'POST', is_correct: 1 },
            { label: 'C', option_text: 'DELETE', is_correct: 0 },
            { label: 'D', option_text: 'HEAD', is_correct: 0 }
          ]
        },
        {
          question_text: 'HTML hujjatida eng katta sarlavha tegi qaysi?',
          code_snippet: '',
          explanation: '<h1> tegi HTML sahifasidagi asosiy va eng katta sarlavhani bildiradi.',
          points: 1,
          options: [
            { label: 'A', option_text: '<head>', is_correct: 0 },
            { label: 'B', option_text: '<h6>', is_correct: 0 },
            { label: 'C', option_text: '<h1>', is_correct: 1 },
            { label: 'D', option_text: '<title>', is_correct: 0 }
          ]
        },
        {
          question_text: 'SQL da jadvaldan ma\'lumotlarni shart asosida filtrlash uchun qaysi kalit so\'z ishlatiladi?',
          code_snippet: "SELECT * FROM users ___ role = 'student';",
          explanation: 'WHERE operatori natija qatorlarini berilgan shart bo\'yicha filtrlaydi.',
          points: 1,
          options: [
            { label: 'A', option_text: 'GROUP BY', is_correct: 0 },
            { label: 'B', option_text: 'ORDER BY', is_correct: 0 },
            { label: 'C', option_text: 'WHERE', is_correct: 1 },
            { label: 'D', option_text: 'JOIN', is_correct: 0 }
          ]
        }
      ];

      const insertQuestion = tx.prepare(
        `INSERT INTO questions (test_id, order_index, question_text, code_snippet, explanation, points)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      const insertOption = tx.prepare(
        `INSERT INTO options (question_id, label, option_text, is_correct)
         VALUES (?, ?, ?, ?)`
      );

      demoQuestions.forEach((q, idx) => {
        const qRes = insertQuestion.run(
          testId,
          idx,
          q.question_text,
          q.code_snippet,
          q.explanation,
          q.points
        );
        const questionId = Number(qRes.lastInsertRowid);
        for (const opt of q.options) {
          insertOption.run(questionId, opt.label, opt.option_text, opt.is_correct);
        }
      });
    });
  }

  ensureTarixMilliySertifikatSeeded(db);
  ensureOnaTiliSeeded(db);
  ensureOnaTiliClosedTestSeeded(db);
  ensureMatematikaSeeded(db);
  ensureMatematikaClosedTestSeeded(db);
  ensureBiologiyaSeeded(db);
  ensureBiologiyaClosedTestSeeded(db);
  ensureKimyoSeeded(db);
  ensureKimyoClosedTestSeeded(db);
  ensureNewsSeeded(db);
}
