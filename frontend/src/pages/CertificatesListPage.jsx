import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, Eye, FileDown, Search, ShieldCheck } from 'lucide-react';
import { api } from '../api/client.js';
import { downloadCertificatePng, downloadCertificatePdf } from '../utils/certificateCanvas.js';
import { getCertificateGrade } from '../utils/certificateMeta.js';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime())
    ? dateStr
    : d.toLocaleDateString('uz-UZ', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
}

export default function CertificatesListPage({ mode = 'student' }) {
  const isAdmin = mode === 'admin';
  const [certificates, setCertificates] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = isAdmin
        ? `/api/certificates${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`
        : '/api/certificates/my';
      const res = await api.get(endpoint);
      setCertificates(res.certificates || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, search]);

  useEffect(() => {
    const t = setTimeout(load, isAdmin ? 200 : 0);
    return () => clearTimeout(t);
  }, [load, isAdmin]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isAdmin ? 'Berilgan sertifikatlar' : 'Mening sertifikatlarim'}</h1>
          <p>
            {isAdmin
              ? 'Testlardan muvaffaqiyatli o\'tgan barcha foydalanuvchilarga berilgan sertifikatlar'
              : 'Muvaffaqiyatli topshirgan testlaringiz uchun berilgan rasmiy sertifikatlar'}
          </p>
        </div>
        <Link to="/verify" className="btn btn-secondary">
          <ShieldCheck size={16} />
          <span>Sertifikatni tekshirish</span>
        </Link>
      </div>

      {isAdmin && (
        <div className="toolbar">
          <div className="search-box input-with-icon">
            <Search size={17} />
            <input
              type="text"
              className="input"
              placeholder="F.I.O, username, test nomi yoki sertifikat ID bo'yicha qidirish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <span>Sertifikatlar yuklanmoqda...</span>
        </div>
      ) : certificates.length === 0 ? (
        <div className="card empty-state">
          <Award size={46} />
          <h3>Hozircha sertifikatlar yo'q</h3>
          <p>
            {isAdmin
              ? 'Hali hech qanday foydalanuvchi sertifikat olmagan.'
              : 'Testdan o\'tish balini to\'plaganingizda sertifikat avtomatik ravishda shu yerda paydo bo\'ladi.'}
          </p>
          {!isAdmin && (
            <Link to="/tests" className="btn btn-primary">
              Test topshirish
            </Link>
          )}
        </div>
      ) : (
        <div className="cert-grid">
          {certificates.map((cert) => (
            <div key={cert.id} className="cert-summary-card">
              <div className="cert-summary-top">
                <div className="cert-summary-icon">
                  <Award size={22} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <span className="cert-grade-badge">
                    Daraja: {getCertificateGrade(cert.percentage).grade}
                  </span>
                  <span className="badge badge-indigo">{cert.category}</span>
                </div>
              </div>

              <h3>{cert.test_title}</h3>
              {isAdmin && (
                <div className="cert-summary-user">
                  <strong>{cert.recipient_name}</strong>{' '}
                  <span style={{ color: '#64748b' }}>@{cert.user_username}</span>
                </div>
              )}

              <div className="cert-summary-meta">
                <span>
                  Natija: <strong>{cert.percentage}%</strong>
                </span>
                <span>
                  Ball:{' '}
                  <strong>
                    {cert.score}/{cert.total_points}
                  </strong>
                </span>
                <span>{formatDate(cert.issued_at)}</span>
              </div>

              <div className="cert-summary-code">{cert.certificate_code}</div>

              <div className="test-card-actions">
                <Link
                  to={isAdmin ? `/admin/certificates/${cert.id}` : `/certificates/${cert.id}`}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                >
                  <Eye size={14} />
                  <span>Ko'rish</span>
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => downloadCertificatePdf(cert)}
                  title="PDF yuklab olish"
                >
                  <FileDown size={14} />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => downloadCertificatePng(cert)}
                  title="PNG yuklab olish"
                >
                  <Download size={14} />
                  <span>PNG</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
