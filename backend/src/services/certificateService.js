import crypto from 'node:crypto';

export function generateCertificateCode() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `CERT-${year}-${suffix}`;
}

export function mapCertificateRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    certificate_code: row.certificate_code,
    attempt_id: row.attempt_id,
    test_id: row.test_id,
    user_id: row.user_id,
    recipient_name: row.recipient_name,
    user_username: row.user_username || '',
    test_title: row.test_title,
    category: row.category,
    percentage: Number(row.percentage),
    score: Number(row.score),
    total_points: Number(row.total_points),
    issued_at: row.issued_at
  };
}

export function issueCertificateForAttempt(db, attemptId) {
  const existing = db
    .prepare(
      `SELECT c.*, u.username AS user_username
       FROM certificates c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE c.attempt_id = ?
       LIMIT 1`
    )
    .get(attemptId);

  if (existing) {
    return mapCertificateRow(existing);
  }

  const attempt = db
    .prepare(
      `SELECT a.*, u.full_name AS recipient_name, u.username AS user_username,
              t.title AS test_title, t.category AS test_category
       FROM attempts a
       JOIN users u ON u.id = a.user_id
       JOIN tests t ON t.id = a.test_id
       WHERE a.id = ?
       LIMIT 1`
    )
    .get(attemptId);

  if (!attempt || Number(attempt.passed) !== 1) {
    return null;
  }

  let code = generateCertificateCode();
  for (let i = 0; i < 5; i++) {
    const clash = db
      .prepare('SELECT id FROM certificates WHERE certificate_code = ?')
      .get(code);
    if (!clash) break;
    code = generateCertificateCode();
  }

  const info = db
    .prepare(
      `INSERT INTO certificates
         (certificate_code, attempt_id, test_id, user_id, recipient_name, test_title, category, percentage, score, total_points, issued_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
    .run(
      code,
      attempt.id,
      attempt.test_id,
      attempt.user_id,
      attempt.recipient_name,
      attempt.test_title,
      attempt.test_category,
      Number(attempt.percentage),
      Number(attempt.score),
      Number(attempt.total_points)
    );

  const created = db
    .prepare(
      `SELECT c.*, u.username AS user_username
       FROM certificates c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE c.id = ?`
    )
    .get(Number(info.lastInsertRowid));

  return mapCertificateRow(created);
}
