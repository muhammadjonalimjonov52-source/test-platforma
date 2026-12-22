import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();
const VALID_ROLES = new Set(['student', 'admin', 'superadmin']);

router.use(authenticate, requireRole('superadmin'));

function mapUser(u) {
  return {
    id: u.id,
    full_name: u.full_name,
    username: u.username,
    email: u.email,
    role: u.role,
    is_active: Number(u.is_active) === 1,
    created_at: u.created_at,
    attempt_count: Number(u.attempt_count || 0),
    created_tests_count: Number(u.created_tests_count || 0)
  };
}

function countActiveSuperadmins(db) {
  const row = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'superadmin' AND is_active = 1")
    .get();
  return Number(row.count);
}

router.get('/', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const role = String(req.query.role || '').trim().toLowerCase();

  const conditions = [];
  const params = [];

  if (q) {
    conditions.push('(lower(u.full_name) LIKE ? OR lower(u.username) LIKE ? OR lower(u.email) LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  if (role && VALID_ROLES.has(role)) {
    conditions.push('u.role = ?');
    params.push(role);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT u.id, u.full_name, u.username, u.email, u.role, u.is_active, u.created_at,
              (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id) AS attempt_count,
              (SELECT COUNT(*) FROM tests t WHERE t.created_by = u.id) AS created_tests_count
       FROM users u
       ${whereClause}
       ORDER BY
         CASE u.role WHEN 'superadmin' THEN 1 WHEN 'admin' THEN 2 ELSE 3 END,
         u.created_at DESC`
    )
    .all(...params);

  return res.json({ users: rows.map(mapUser) });
});

router.post('/', (req, res) => {
  const fullName = String(req.body.full_name || '').trim();
  const username = String(req.body.username || '').trim().toLowerCase();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = String(req.body.role || 'student').trim().toLowerCase();
  const isActive = req.body.is_active === false ? 0 : 1;

  if (!fullName || fullName.length < 2) {
    return res.status(400).json({ error: 'To\'liq ism kamida 2 ta belgi bo\'lishi kerak' });
  }
  if (!username || !/^[a-z0-9_.-]{3,32}$/.test(username)) {
    return res.status(400).json({ error: 'Username noto\'g\'ri formatda' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Email manzil noto\'g\'ri' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Parol kamida 6 ta belgi bo\'lishi kerak' });
  }
  if (!VALID_ROLES.has(role)) {
    return res.status(400).json({ error: 'Noto\'g\'ri rol tanlandi' });
  }

  const db = getDb();
  const existing = db
    .prepare('SELECT id FROM users WHERE lower(username) = ? OR lower(email) = ?')
    .get(username, email);

  if (existing) {
    return res.status(409).json({ error: 'Bunday username yoki email allaqachon mavjud' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare(
      `INSERT INTO users (full_name, username, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(fullName, username, email, passwordHash, role, isActive);

  const created = db
    .prepare(
      `SELECT u.id, u.full_name, u.username, u.email, u.role, u.is_active, u.created_at,
              0 AS attempt_count, 0 AS created_tests_count
       FROM users u WHERE u.id = ?`
    )
    .get(Number(info.lastInsertRowid));

  return res.status(201).json({ user: mapUser(created) });
});

router.patch('/:id', (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri foydalanuvchi ID' });
  }

  const db = getDb();
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!target) {
    return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
  }

  const nextFullName =
    req.body.full_name !== undefined ? String(req.body.full_name).trim() : target.full_name;
  const nextRole =
    req.body.role !== undefined ? String(req.body.role).trim().toLowerCase() : target.role;
  const nextIsActive =
    req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : Number(target.is_active);
  const newPassword =
    req.body.password !== undefined && String(req.body.password).length > 0
      ? String(req.body.password)
      : null;

  if (!nextFullName || nextFullName.length < 2) {
    return res.status(400).json({ error: 'To\'liq ism kamida 2 ta belgi bo\'lishi kerak' });
  }
  if (!VALID_ROLES.has(nextRole)) {
    return res.status(400).json({ error: 'Noto\'g\'ri rol tanlandi' });
  }
  if (newPassword && newPassword.length < 6) {
    return res.status(400).json({ error: 'Yangi parol kamida 6 ta belgi bo\'lishi kerak' });
  }

  // Self-protection
  if (userId === req.user.id) {
    if (nextIsActive === 0) {
      return res.status(400).json({ error: 'O\'zingizni bloklay olmaysiz' });
    }
    if (nextRole !== 'superadmin') {
      return res.status(400).json({ error: 'O\'zingizning superadmin rolingizni tushira olmaysiz' });
    }
  }

  // Protect last active superadmin
  if (target.role === 'superadmin' && Number(target.is_active) === 1) {
    const losingSuperadmin = nextRole !== 'superadmin' || nextIsActive === 0;
    if (losingSuperadmin && countActiveSuperadmins(db) <= 1) {
      return res
        .status(400)
        .json({ error: 'Tizimda kamida bitta faol superadmin bo\'lishi shart' });
    }
  }

  if (newPassword) {
    const hash = bcrypt.hashSync(newPassword, 10);
    db.prepare(
      'UPDATE users SET full_name = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?'
    ).run(nextFullName, nextRole, nextIsActive, hash, userId);
  } else {
    db.prepare('UPDATE users SET full_name = ?, role = ?, is_active = ? WHERE id = ?').run(
      nextFullName,
      nextRole,
      nextIsActive,
      userId
    );
  }

  const updated = db
    .prepare(
      `SELECT u.id, u.full_name, u.username, u.email, u.role, u.is_active, u.created_at,
              (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id) AS attempt_count,
              (SELECT COUNT(*) FROM tests t WHERE t.created_by = u.id) AS created_tests_count
       FROM users u WHERE u.id = ?`
    )
    .get(userId);

  return res.json({ user: mapUser(updated) });
});

router.delete('/:id', (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri foydalanuvchi ID' });
  }

  if (userId === req.user.id) {
    return res.status(400).json({ error: 'O\'zingizni o\'chira olmaysiz' });
  }

  const db = getDb();
  const target = db.prepare('SELECT id, role, is_active FROM users WHERE id = ?').get(userId);
  if (!target) {
    return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
  }

  if (target.role === 'superadmin' && Number(target.is_active) === 1 && countActiveSuperadmins(db) <= 1) {
    return res.status(400).json({ error: 'Oxirgi faol superadminni o\'chirib bo\'lmaydi' });
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(userId);
  return res.json({ success: true });
});

export default router;
