import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/overview', authenticate, (req, res) => {
  const db = getDb();
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';

  if (isManager) {
    const userCounts = db
      .prepare(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN role = 'superadmin' THEN 1 ELSE 0 END) AS superadmins,
           SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS admins,
           SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) AS students
         FROM users`
      )
      .get();

    const testCounts = db
      .prepare(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) AS published
         FROM tests`
      )
      .get();

    const attemptStats = db
      .prepare(
        `SELECT
           COUNT(*) AS total,
           AVG(percentage) AS avg_percentage,
           SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END) AS passed_count
         FROM attempts`
      )
      .get();

    const totalAttempts = Number(attemptStats.total || 0);
    const passRate =
      totalAttempts > 0
        ? Math.round((Number(attemptStats.passed_count || 0) / totalAttempts) * 100)
        : 0;

    const recentAttempts = db
      .prepare(
        `SELECT a.id, a.test_id, t.title AS test_title, u.full_name AS user_name,
                u.username AS user_username, a.percentage, a.passed, a.correct_count,
                a.total_questions, a.submitted_at
         FROM attempts a
         JOIN tests t ON t.id = a.test_id
         JOIN users u ON u.id = a.user_id
         ORDER BY a.submitted_at DESC, a.id DESC
         LIMIT 8`
      )
      .all()
      .map((r) => ({
        ...r,
        percentage: Number(r.percentage),
        passed: Number(r.passed) === 1
      }));

    return res.json({
      role: req.user.role,
      stats: {
        total_users: Number(userCounts.total || 0),
        superadmins: Number(userCounts.superadmins || 0),
        admins: Number(userCounts.admins || 0),
        students: Number(userCounts.students || 0),
        total_tests: Number(testCounts.total || 0),
        published_tests: Number(testCounts.published || 0),
        total_attempts: totalAttempts,
        avg_percentage: attemptStats.avg_percentage
          ? Math.round(Number(attemptStats.avg_percentage) * 10) / 10
          : 0,
        pass_rate: passRate
      },
      recent_attempts: recentAttempts
    });
  }

  // Student overview
  const availableTests = Number(
    db.prepare('SELECT COUNT(*) AS count FROM tests WHERE is_published = 1').get().count || 0
  );
  const myStats = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         AVG(percentage) AS avg_percentage,
         MAX(percentage) AS best_percentage,
         SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END) AS passed_count
       FROM attempts
       WHERE user_id = ?`
    )
    .get(req.user.id);

  const recentAttempts = db
    .prepare(
      `SELECT a.id, a.test_id, t.title AS test_title, a.percentage, a.passed,
              a.correct_count, a.total_questions, a.submitted_at
       FROM attempts a
       JOIN tests t ON t.id = a.test_id
       WHERE a.user_id = ?
       ORDER BY a.submitted_at DESC, a.id DESC
       LIMIT 8`
    )
    .all(req.user.id)
    .map((r) => ({
      ...r,
      percentage: Number(r.percentage),
      passed: Number(r.passed) === 1
    }));

  return res.json({
    role: req.user.role,
    stats: {
      available_tests: availableTests,
      total_attempts: Number(myStats.total || 0),
      passed_attempts: Number(myStats.passed_count || 0),
      avg_percentage: myStats.avg_percentage
        ? Math.round(Number(myStats.avg_percentage) * 10) / 10
        : 0,
      best_percentage: myStats.best_percentage
        ? Math.round(Number(myStats.best_percentage) * 10) / 10
        : 0
    },
    recent_attempts: recentAttempts
  });
});

export default router;
