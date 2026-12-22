import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { getDb } from '../db/database.js';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Avtorizatsiya tokeni talab qilinadi' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Avtorizatsiya tokeni bo\'sh' });
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return res.status(401).json({ error: 'Token yaroqsiz yoki muddati tugagan' });
  }

  const db = getDb();
  const user = db
    .prepare('SELECT id, full_name, username, email, role, is_active, created_at FROM users WHERE id = ?')
    .get(payload.sub);

  if (!user) {
    return res.status(401).json({ error: 'Foydalanuvchi topilmadi' });
  }

  if (Number(user.is_active) !== 1) {
    return res.status(403).json({ error: 'Hisobingiz bloklangan. Superadmin bilan bog\'laning' });
  }

  req.user = user;
  return next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Avtorizatsiya talab qilinadi' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Bu amal uchun ruxsat yetarli emas' });
    }
    return next();
  };
}
