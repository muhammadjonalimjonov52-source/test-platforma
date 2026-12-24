import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { analyzeProctorFrame } from '../services/proctorService.js';

const router = express.Router();
router.use(authenticate);

// Lightweight per-user cooldown so rapid frames never exhaust Gemini quota
const lastCallByUser = new Map();
const MIN_INTERVAL_MS = 2500;

router.post('/analyze', async (req, res) => {
  const imageBase64 = String(req.body.image_base64 || '');
  if (!imageBase64) {
    return res.status(400).json({ error: 'Kamera kadri yuborilmadi' });
  }

  const userId = Number(req.user.id);
  const now = Date.now();
  const last = lastCallByUser.get(userId) || 0;
  if (now - last < MIN_INTERVAL_MS) {
    return res.json({
      checked: false,
      violation: false,
      violation_type: 'none',
      people_count: 1,
      second_phone_detected: false,
      camera_covered: false,
      reason_uz: ''
    });
  }
  lastCallByUser.set(userId, now);

  try {
    const result = await analyzeProctorFrame({
      db: getDb(),
      imageBase64
    });
    return res.json(result);
  } catch {
    return res.json({
      checked: false,
      violation: false,
      violation_type: 'none',
      people_count: 1,
      second_phone_detected: false,
      camera_covered: false,
      reason_uz: ''
    });
  }
});

export default router;
