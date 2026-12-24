import express from 'express';
import { getDb, runInTransaction } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate, requireRole('superadmin', 'admin'));

function buildSecurityPayload(db) {
  const rows = db
    .prepare(
      `SELECT key, value FROM settings
       WHERE key IN ('default_prevent_copy', 'default_screenshot_protection', 'default_camera_proctoring', 'default_max_tab_switches')`
    )
    .all();
  const map = new Map(rows.map((r) => [r.key, r.value]));

  const globalSettings = {
    prevent_copy: map.get('default_prevent_copy') !== '0',
    screenshot_protection: map.get('default_screenshot_protection') !== '0',
    camera_proctoring: map.get('default_camera_proctoring') !== '0',
    max_tab_switches:
      map.has('default_max_tab_switches') ? Number(map.get('default_max_tab_switches')) : 3
  };

  const tests = db
    .prepare(
      `SELECT t.id, t.title, t.category, t.is_published,
              t.prevent_copy, t.screenshot_protection, t.camera_proctoring, t.max_tab_switches,
              (SELECT COUNT(*) FROM questions q WHERE q.test_id = t.id) AS question_count
       FROM tests t
       ORDER BY t.created_at DESC, t.id DESC`
    )
    .all()
    .map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      is_published: Number(t.is_published) === 1,
      question_count: Number(t.question_count || 0),
      prevent_copy: Number(t.prevent_copy ?? 1) === 1,
      screenshot_protection: Number(t.screenshot_protection ?? 1) === 1,
      camera_proctoring: Number(t.camera_proctoring ?? 1) === 1,
      max_tab_switches: Number(t.max_tab_switches ?? 3)
    }));

  const statsRow = db
    .prepare(
      `SELECT
         SUM(CASE WHEN tab_switches > 0 OR camera_violations > 0 THEN 1 ELSE 0 END) AS total_flagged,
         SUM(CASE WHEN cheating_status = 'warned' THEN 1 ELSE 0 END) AS warned_count,
         SUM(CASE WHEN cheating_status = 'penalized' THEN 1 ELSE 0 END) AS penalized_count,
         SUM(CASE WHEN cheating_status = 'disqualified' THEN 1 ELSE 0 END) AS disqualified_count
       FROM attempts`
    )
    .get();

  const recentViolations = db
    .prepare(
      `SELECT a.id, a.test_id, t.title AS test_title,
              u.full_name AS user_name, u.username AS user_username,
              a.tab_switches, a.camera_violations, a.cheating_status, a.original_percentage,
              a.percentage, a.violation_note, a.submitted_at
       FROM attempts a
       JOIN tests t ON t.id = a.test_id
       JOIN users u ON u.id = a.user_id
       WHERE a.tab_switches > 0 OR a.camera_violations > 0
       ORDER BY a.submitted_at DESC, a.id DESC
       LIMIT 15`
    )
    .all()
    .map((r) => ({
      ...r,
      tab_switches: Number(r.tab_switches || 0),
      camera_violations: Number(r.camera_violations || 0),
      original_percentage: Number(r.original_percentage ?? r.percentage),
      percentage: Number(r.percentage)
    }));

  return {
    global: globalSettings,
    tests,
    stats: {
      total_flagged: Number(statsRow?.total_flagged || 0),
      warned_count: Number(statsRow?.warned_count || 0),
      penalized_count: Number(statsRow?.penalized_count || 0),
      disqualified_count: Number(statsRow?.disqualified_count || 0)
    },
    recent_violations: recentViolations
  };
}

router.get('/security', (_req, res) => {
  const db = getDb();
  return res.json(buildSecurityPayload(db));
});

router.put('/security', (req, res) => {
  const preventCopy = req.body.prevent_copy === false ? 0 : 1;
  const screenshotProtection = req.body.screenshot_protection === false ? 0 : 1;
  const cameraProctoring = req.body.camera_proctoring === false ? 0 : 1;
  const rawMax =
    req.body.max_tab_switches === undefined ? 3 : Number(req.body.max_tab_switches);
  const maxTabSwitches = Number.isFinite(rawMax)
    ? Math.max(0, Math.min(10, Math.floor(rawMax)))
    : 3;
  const applyToAll = Boolean(req.body.apply_to_all_tests);

  runInTransaction((tx) => {
    const upsert = tx.prepare(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
    );
    upsert.run('default_prevent_copy', String(preventCopy));
    upsert.run('default_screenshot_protection', String(screenshotProtection));
    upsert.run('default_camera_proctoring', String(cameraProctoring));
    upsert.run('default_max_tab_switches', String(maxTabSwitches));

    if (applyToAll) {
      tx.prepare(
        `UPDATE tests
         SET prevent_copy = ?, screenshot_protection = ?, camera_proctoring = ?,
             max_tab_switches = ?, updated_at = datetime('now')`
      ).run(preventCopy, screenshotProtection, cameraProctoring, maxTabSwitches);
    }
  });

  return res.json(buildSecurityPayload(getDb()));
});

export default router;
