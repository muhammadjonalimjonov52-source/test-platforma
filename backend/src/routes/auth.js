import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    username: user.username,
    email: user.email,
    role: user.role,
    is_active: Number(user.is_active) === 1,
    created_at: user.created_at
  };
}

function issueToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
}

router.post('/register', (req, res) => {
  const fullName = String(req.body.full_name || '').trim();
  const username = String(req.body.username || '').trim().toLowerCase();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!fullName || fullName.length < 2) {
    return res.status(400).json({ error: 'To\'liq ism kamida 2 ta belgidan iborat bo\'lishi kerak' });
  }
  if (!username || !/^[a-z0-9_.-]{3,32}$/.test(username)) {
    return res.status(400).json({
      error: 'Username 3-32 ta belgi (lotin harflari, raqamlar, _, ., -) dan iborat bo\'lishi kerak'
    });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Email manzil noto\'g\'ri kiritilgan' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak' });
  }

  const db = getDb();
  const existing = db
    .prepare('SELECT id, username, email FROM users WHERE lower(username) = ? OR lower(email) = ?')
    .get(username, email);

  if (existing) {
    if (existing.username.toLowerCase() === username) {
      return res.status(409).json({ error: 'Bu username allaqachon band' });
    }
    return res.status(409).json({ error: 'Bu email allaqachon ro\'yxatdan o\'tgan' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare(
      `INSERT INTO users (full_name, username, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 'student', 1)`
    )
    .run(fullName, username, email, passwordHash);

  const user = db
    .prepare('SELECT id, full_name, username, email, role, is_active, created_at FROM users WHERE id = ?')
    .get(Number(info.lastInsertRowid));

  const token = issueToken(user);
  return res.status(201).json({ token, user: sanitizeUser(user) });
});

router.post('/login', (req, res) => {
  const identifier = String(req.body.identifier || req.body.email || req.body.username || '')
    .trim()
    .toLowerCase();
  const password = String(req.body.password || '');

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Login (username/email) va parolni kiriting' });
  }

  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, full_name, username, email, password_hash, role, is_active, created_at
       FROM users
       WHERE lower(username) = ? OR lower(email) = ?
       LIMIT 1`
    )
    .get(identifier, identifier);

  if (!user) {
    return res.status(401).json({ error: 'Login yoki parol noto\'g\'ri' });
  }

  const matches = bcrypt.compareSync(password, user.password_hash);
  if (!matches) {
    return res.status(401).json({ error: 'Login yoki parol noto\'g\'ri' });
  }

  if (Number(user.is_active) !== 1) {
    return res.status(403).json({ error: 'Hisobingiz bloklangan. Superadmin bilan bog\'laning' });
  }

  const token = issueToken(user);
  return res.json({ token, user: sanitizeUser(user) });
});

router.post('/admin-login', (req, res) => {
  const identifier = String(req.body.identifier || req.body.email || req.body.username || '')
    .trim()
    .toLowerCase();
  const password = String(req.body.password || '');

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Login (username/email) va parolni kiriting' });
  }

  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, full_name, username, email, password_hash, role, is_active, created_at
       FROM users
       WHERE lower(username) = ? OR lower(email) = ?
       LIMIT 1`
    )
    .get(identifier, identifier);

  if (!user) {
    return res.status(401).json({ error: 'Login yoki parol noto\'g\'ri' });
  }

  const matches = bcrypt.compareSync(password, user.password_hash);
  if (!matches) {
    return res.status(401).json({ error: 'Login yoki parol noto\'g\'ri' });
  }

  if (Number(user.is_active) !== 1) {
    return res.status(403).json({ error: 'Hisobingiz bloklangan. Superadmin bilan bog\'laning' });
  }

  if (user.role !== 'superadmin' && user.role !== 'admin') {
    return res.status(403).json({ error: 'Bu kirish oynasi faqat Admin va Superadminlar uchun' });
  }

  const token = issueToken(user);
  return res.json({ token, user: sanitizeUser(user) });
});

router.get('/me', authenticate, (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

export default router;
