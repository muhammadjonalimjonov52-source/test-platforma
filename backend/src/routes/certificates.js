import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { issueCertificateForAttempt, mapCertificateRow } from '../services/certificateService.js';

const router = express.Router();

// PUBLIC verification endpoint (no authentication required)
router.get('/verify/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!code) {
    return res.status(400).json({ valid: false, error: 'Sertifikat kodi kiritilmagan' });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT c.*, u.username AS user_username
       FROM certificates c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE upper(c.certificate_code) = ?
       LIMIT 1`
    )
    .get(code);

  if (!row) {
    return res.status(404).json({ valid: false, error: 'Sertifikat topilmadi' });
  }

  return res.json({ valid: true, certificate: mapCertificateRow(row) });
});

// Current user's certificates
router.get('/my', authenticate, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.*, u.username AS user_username
       FROM certificates c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE c.user_id = ?
       ORDER BY c.issued_at DESC, c.id DESC`
    )
    .all(req.user.id);

  return res.json({ certificates: rows.map(mapCertificateRow) });
});

// All issued certificates (Admin / Superadmin)
router.get('/', authenticate, requireRole('superadmin', 'admin'), (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();

  let whereClause = '';
  const params = [];
  if (q) {
    whereClause = `WHERE (
      lower(c.recipient_name) LIKE ? OR
      lower(COALESCE(u.username, '')) LIKE ? OR
      lower(c.test_title) LIKE ? OR
      lower(c.certificate_code) LIKE ?
    )`;
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  const rows = db
    .prepare(
      `SELECT c.*, u.username AS user_username
       FROM certificates c
       LEFT JOIN users u ON u.id = c.user_id
       ${whereClause}
       ORDER BY c.issued_at DESC, c.id DESC`
    )
    .all(...params);

  return res.json({ certificates: rows.map(mapCertificateRow) });
});

// Issue (idempotently) a certificate for a passed attempt
router.post('/issue/:attemptId', authenticate, (req, res) => {
  const attemptId = Number(req.params.attemptId);
  if (!Number.isInteger(attemptId) || attemptId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri urinish ID' });
  }

  const db = getDb();
  const attempt = db.prepare('SELECT id, user_id, passed FROM attempts WHERE id = ?').get(attemptId);
  if (!attempt) {
    return res.status(404).json({ error: 'Urinish topilmadi' });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(attempt.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: 'Bu urinish uchun sertifikat olishga ruxsatingiz yo\'q' });
  }

  if (Number(attempt.passed) !== 1) {
    return res.status(400).json({ error: 'Sertifikat faqat testdan muvaffaqiyatli o\'tilganda beriladi' });
  }

  const certificate = issueCertificateForAttempt(db, attemptId);
  return res.status(201).json({ certificate });
});

// Get single certificate (owner or admin/superadmin)
router.get('/:id', authenticate, (req, res) => {
  const certId = Number(req.params.id);
  if (!Number.isInteger(certId) || certId <= 0) {
    return res.status(400).json({ error: 'Noto\'g\'ri sertifikat ID' });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT c.*, u.username AS user_username
       FROM certificates c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE c.id = ?`
    )
    .get(certId);

  if (!row) {
    return res.status(404).json({ error: 'Sertifikat topilmadi' });
  }

  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(row.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: 'Bu sertifikatni ko\'rishga ruxsatingiz yo\'q' });
  }

  return res.json({ certificate: mapCertificateRow(row) });
});

export default router;
