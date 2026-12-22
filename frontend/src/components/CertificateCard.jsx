import { Award, ShieldCheck } from 'lucide-react';

function formatCertDate(dateStr) {
  if (!dateStr) return new Date().toLocaleDateString('uz-UZ');
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export default function CertificateCard({ certificate }) {
  if (!certificate) return null;

  return (
    <div className="cert-sheet">
      <div className="cert-corner cert-corner-tl" />
      <div className="cert-corner cert-corner-br" />

      <div className="cert-inner-border">
        <div className="cert-emblem">
          <Award size={30} />
        </div>

        <div className="cert-brand">TEST PLATFORMA</div>
        <h1 className="cert-title">SERTIFIKAT</h1>
        <div className="cert-divider">
          <span />
          <i />
          <span />
        </div>

        <p className="cert-subtitle">
          Ushbu sertifikat quyidagi ishtirokchiga taqdim etiladi:
        </p>

        <div className="cert-recipient">{certificate.recipient_name}</div>
        <div className="cert-recipient-line" />

        <p className="cert-description">
          <strong>"{certificate.test_title}"</strong> test sinovini muvaffaqiyatli yakunlagani uchun
        </p>

        <div className="cert-score-pill">
          <span>
            Natija: <strong>{certificate.percentage}%</strong>
          </span>
          <span className="cert-dot">•</span>
          <span>
            Ball:{' '}
            <strong>
              {certificate.score} / {certificate.total_points}
            </strong>
          </span>
          <span className="cert-dot">•</span>
          <span>
            Fan: <strong>{certificate.category}</strong>
          </span>
        </div>

        <div className="cert-footer">
          <div className="cert-meta-col cert-meta-left">
            <span className="cert-meta-label">Berilgan sana</span>
            <strong className="cert-meta-value">{formatCertDate(certificate.issued_at)}</strong>
          </div>

          <div className="cert-seal">
            <ShieldCheck size={20} />
            <strong>RASMIY</strong>
            <span>TASDIQLANGAN</span>
          </div>

          <div className="cert-meta-col cert-meta-right">
            <span className="cert-meta-label">Tasdiqlovchi</span>
            <strong className="cert-signature">Test Platforma</strong>
            <small>Ma'muriyat</small>
          </div>
        </div>

        <div className="cert-code-bar">Sertifikat ID: {certificate.certificate_code}</div>
      </div>
    </div>
  );
}
