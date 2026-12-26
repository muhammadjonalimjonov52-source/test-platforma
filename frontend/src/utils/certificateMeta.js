import QRCode from 'qrcode';

export function computeMilliyScore(percentage) {
  const pct = Math.max(0, Math.min(100, Number(percentage || 0)));
  return Number(((pct / 100) * 65).toFixed(2));
}

export function getCertificateGrade(percentage) {
  const milliyScore = computeMilliyScore(percentage);
  if (milliyScore >= 64.35) return { grade: 'A+', label: "A'lo (eng yuqori)", milliyScore };
  if (milliyScore >= 62.4) return { grade: 'A', label: "A'lo", milliyScore };
  if (milliyScore >= 60.0) return { grade: 'B+', label: 'Yaxshi (yuqori)', milliyScore };
  if (milliyScore >= 55.0) return { grade: 'B', label: 'Yaxshi', milliyScore };
  if (milliyScore >= 50.0) return { grade: 'C+', label: 'Qoniqarli (yuqori)', milliyScore };
  return { grade: 'C', label: 'Qoniqarli', milliyScore };
}

export function splitRecipientName(fullName) {
  const cleaned = String(fullName || 'Ishtirokchi').trim().replace(/\s+/g, ' ');
  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return {
      surname: parts[0].toLocaleUpperCase('uz-UZ'),
      firstName: parts.slice(1).join(' ').toLocaleUpperCase('uz-UZ')
    };
  }
  return {
    surname: '—',
    firstName: (parts[0] || 'ISHTIROKCHI').toLocaleUpperCase('uz-UZ')
  };
}

export function cleanSubjectName(category, testTitle) {
  let raw = String(category || '').trim();
  if (!raw || raw.toLowerCase() === 'umumiy') {
    raw = String(testTitle || 'Umumiy fan').trim();
  }
  raw = raw
    .replace(/\s*[—–-]\s*milliy\s+sertifikat.*$/i, '')
    .replace(/\s*\(\s*\d+\s*talik\s+baza\s*\)\s*/gi, '')
    .replace(/\s*\(\s*namunaviy\s+test[^)]*\)\s*/gi, '')
    .replace(/\s*\(\s*yopiq\s+test[^)]*\)\s*/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!raw) raw = 'Umumta’lim fani';

  const shortMap = [
    [/ona\s+tili/i, 'ONA TILI'],
    [/tarix/i, 'TARIX'],
    [/matemat/i, 'MATEMATIKA'],
    [/biolog/i, 'BIOLOGIYA'],
    [/kimyo/i, 'KIMYO'],
    [/fizika/i, 'FIZIKA'],
    [/ingliz/i, 'INGLIZ TILI'],
    [/rus\s+tili/i, 'RUS TILI'],
    [/geograf/i, 'GEOGRAFIYA'],
    [/informatik|dasturlash/i, 'IT / KOD']
  ];
  let medallionSubject = '';
  for (const [pattern, label] of shortMap) {
    if (pattern.test(raw) || pattern.test(String(testTitle || ''))) {
      medallionSubject = label;
      break;
    }
  }
  if (!medallionSubject) {
    const upper = raw.toLocaleUpperCase('uz-UZ');
    medallionSubject = upper.length > 14 ? `${upper.slice(0, 12).trim()}…` : upper;
  }

  return { subjectName: raw, medallionSubject };
}

export function computePersonalCode(cert) {
  const seed = `${cert?.user_id || 0}:${cert?.id || 0}:${cert?.certificate_code || ''}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = 10000 + (Math.abs(hash) % 90000);
  return String(num);
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parseIssuedDate(dateStr) {
  if (!dateStr) return new Date();
  const s = String(dateStr).trim();
  const normalized = s.includes('T') ? s : `${s.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date(s);
    return Number.isNaN(fallback.getTime()) ? new Date() : fallback;
  }
  return d;
}

export function formatCertDates(issuedAt) {
  const issued = parseIssuedDate(issuedAt);
  const expiry = new Date(issued.getTime());
  expiry.setFullYear(expiry.getFullYear() + 3);
  expiry.setDate(expiry.getDate() - 1);

  return {
    issuedDate: `${pad2(issued.getDate())}.${pad2(issued.getMonth() + 1)}.${issued.getFullYear()}`,
    expiryDate: `${pad2(expiry.getDate())}.${pad2(expiry.getMonth() + 1)}.${expiry.getFullYear()}`
  };
}

export function getVerifyUrl(certCode) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://muhammadjon1131.up.railway.app';
  return `${origin}/verify/${encodeURIComponent(String(certCode || '').trim())}`;
}

export function buildQrMatrix(text) {
  const qr = QRCode.create(String(text || ''), { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const cells = new Array(size * size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      cells[r * size + c] = Boolean(qr.modules.get(r, c));
    }
  }
  return {
    size,
    cells,
    modules: qr.modules
  };
}

export function getCertificateMeta(cert) {
  const c = cert || {};
  const pctNum = Math.max(0, Math.min(100, Number(c.percentage || 0)));
  const { grade, label: gradeLabel, milliyScore } = getCertificateGrade(pctNum);
  const { surname, firstName } = splitRecipientName(c.recipient_name);
  const { subjectName, medallionSubject } = cleanSubjectName(c.category, c.test_title);
  const personalCode = computePersonalCode(c);
  const { issuedDate, expiryDate } = formatCertDates(c.issued_at);
  const verifyUrl = getVerifyUrl(c.certificate_code);

  return {
    orgTop: 'TEST PLATFORMA HUZURIDAGI',
    orgSub: 'BILIM VA MALAKALARNI BAHOLASH MARKAZI',
    titleLine1: 'UMUMTA’LIM FANINI BILISH DARAJASI',
    titleLine2: 'TO‘G‘RISIDA SERTIFIKAT',
    directorTitle: 'Direktor',
    directorName: 'M.ALIMJONOV',
    footerNote:
      'Test Platforma ichki sinov natijasi · davlat sertifikati o‘rnini bosmaydi · haqiqiyligini QR orqali tekshiring',
    certificateCode: String(c.certificate_code || 'CERT-2026-00000000'),
    personalCode,
    surname,
    firstName,
    subjectName,
    medallionSubject,
    grade,
    gradeLabel,
    milliyScore,
    scoreText: milliyScore.toFixed(2),
    rawScoreText: `${Number(c.score || 0)} / ${Number(c.total_points || 0)}`,
    percentageText: `${pctNum.toFixed(2)} %`,
    issuedDate,
    expiryDate,
    verifyUrl
  };
}
