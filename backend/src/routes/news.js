import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { config } from '../config/env.js';
import { getDb } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

const newsImagesDir = path.join(config.uploadsDir, 'news');
fs.mkdirSync(newsImagesDir, { recursive: true });

const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(newsImagesDir, { recursive: true });
      cb(null, newsImagesDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ALLOWED_IMAGE_EXTS.has(ext) ? ext : '.jpg';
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

function mapNewsRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    content: row.content,
    category: row.category,
    image_url: row.image_url,
    is_published: Number(row.is_published) === 1,
    is_pinned: Number(row.is_pinned) === 1,
    views: Number(row.views || 0),
    author_id: row.author_id,
    author_name: row.author_name || 'Ma’muriyat',
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

function makeSummary(summary, content) {
  const s = String(summary || '').trim();
  if (s) return s.slice(0, 320);
  const plain = String(content || '').replace(/\s+/g, ' ').trim();
  return plain.length > 180 ? `${plain.slice(0, 177).trim()}...` : plain;
}

// List news (students see only published; admins can pass ?all=1)
router.get('/', (req, res) => {
  const db = getDb();
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  const showAll = isManager && req.query.all === '1';
  const category = String(req.query.category || '').trim();
  const q = String(req.query.q || '').trim().toLowerCase();
  const rawLimit = Number(req.query.limit || 0);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(60, Math.floor(rawLimit)) : 50;

  const conditions = [];
  const params = [];

  if (!showAll) {
    conditions.push('n.is_published = 1');
  }
  if (category && category !== 'all') {
    conditions.push('lower(n.category) = lower(?)');
    params.push(category);
  }
  if (q) {
    conditions.push('(lower(n.title) LIKE ? OR lower(n.summary) LIKE ? OR lower(n.content) LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT n.*, u.full_name AS author_name
       FROM news n
       LEFT JOIN users u ON u.id = n.author_id
       ${where}
       ORDER BY n.is_pinned DESC, n.created_at DESC, n.id DESC
       LIMIT ?`
    )
    .all(...params, limit);

  const categories = db
    .prepare(
      showAll
        ? 'SELECT DISTINCT category FROM news ORDER BY category ASC'
        : 'SELECT DISTINCT category FROM news WHERE is_published = 1 ORDER BY category ASC'
    )
    .all()
    .map((r) => r.category);

  return res.json({
    news: rows.map(mapNewsRow),
    categories
  });
});

// Get single article (increments views)
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Noto‘g‘ri yangilik ID' });
  }
  const db = getDb();
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  const row = db
    .prepare(
      `SELECT n.*, u.full_name AS author_name
       FROM news n
       LEFT JOIN users u ON u.id = n.author_id
       WHERE n.id = ?`
    )
    .get(id);

  if (!row || (!isManager && Number(row.is_published) !== 1)) {
    return res.status(404).json({ error: 'Yangilik topilmadi' });
  }

  if (req.query.noview !== '1') {
    db.prepare('UPDATE news SET views = views + 1 WHERE id = ?').run(id);
    row.views = Number(row.views || 0) + 1;
  }

  return res.json({ article: mapNewsRow(row) });
});

// Upload news cover image (Admin / Superadmin)
router.post(
  '/upload-image',
  requireRole('superadmin', 'admin'),
  imageUpload.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'Rasm fayli tanlanmagan' });
    }
    return res.status(201).json({
      image_url: `/uploads/news/${req.file.filename}`,
      filename: req.file.filename
    });
  }
);

// Create news article (Admin / Superadmin)
router.post('/', requireRole('superadmin', 'admin'), (req, res) => {
  const title = String(req.body.title || '').trim().slice(0, 220);
  const content = String(req.body.content || '').trim().slice(0, 12000);
  const summary = makeSummary(req.body.summary, content);
  const category = String(req.body.category || "Ta'lim").trim().slice(0, 60) || "Ta'lim";
  const imageUrl = String(req.body.image_url || '').trim().slice(0, 500);
  const isPublished = req.body.is_published === false || req.body.is_published === 0 ? 0 : 1;
  const isPinned = req.body.is_pinned ? 1 : 0;

  if (title.length < 3) {
    return res.status(400).json({ error: 'Yangilik sarlavhasi kamida 3 ta belgi bo‘lishi kerak' });
  }
  if (content.length < 10) {
    return res.status(400).json({ error: 'Yangilik matni kamida 10 ta belgi bo‘lishi kerak' });
  }

  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO news (title, summary, content, category, image_url, is_published, is_pinned, author_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    )
    .run(title, summary, content, category, imageUrl, isPublished, isPinned, req.user.id);

  const created = db
    .prepare(
      `SELECT n.*, u.full_name AS author_name
       FROM news n
       LEFT JOIN users u ON u.id = n.author_id
       WHERE n.id = ?`
    )
    .get(Number(info.lastInsertRowid));

  return res.status(201).json({ article: mapNewsRow(created) });
});

// Update news article (Admin / Superadmin)
router.put('/:id', requireRole('superadmin', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM news WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Yangilik topilmadi' });
  }

  const title =
    req.body.title !== undefined ? String(req.body.title || '').trim().slice(0, 220) : existing.title;
  const content =
    req.body.content !== undefined
      ? String(req.body.content || '').trim().slice(0, 12000)
      : existing.content;
  const summary =
    req.body.summary !== undefined
      ? makeSummary(req.body.summary, content)
      : existing.summary;
  const category =
    req.body.category !== undefined
      ? String(req.body.category || "Ta'lim").trim().slice(0, 60) || "Ta'lim"
      : existing.category;
  const imageUrl =
    req.body.image_url !== undefined
      ? String(req.body.image_url || '').trim().slice(0, 500)
      : existing.image_url;
  const isPublished =
    req.body.is_published !== undefined
      ? req.body.is_published
        ? 1
        : 0
      : Number(existing.is_published);
  const isPinned =
    req.body.is_pinned !== undefined
      ? req.body.is_pinned
        ? 1
        : 0
      : Number(existing.is_pinned);

  if (title.length < 3) {
    return res.status(400).json({ error: 'Yangilik sarlavhasi kamida 3 ta belgi bo‘lishi kerak' });
  }
  if (content.length < 10) {
    return res.status(400).json({ error: 'Yangilik matni kamida 10 ta belgi bo‘lishi kerak' });
  }

  db.prepare(
    `UPDATE news
     SET title = ?, summary = ?, content = ?, category = ?, image_url = ?, is_published = ?, is_pinned = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(title, summary, content, category, imageUrl, isPublished, isPinned, id);

  const updated = db
    .prepare(
      `SELECT n.*, u.full_name AS author_name
       FROM news n
       LEFT JOIN users u ON u.id = n.author_id
       WHERE n.id = ?`
    )
    .get(id);

  return res.json({ article: mapNewsRow(updated) });
});

// Delete news article (Admin / Superadmin)
router.delete('/:id', requireRole('superadmin', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id FROM news WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Yangilik topilmadi' });
  }
  db.prepare('DELETE FROM news WHERE id = ?').run(id);
  return res.json({ success: true });
});

export default router;
