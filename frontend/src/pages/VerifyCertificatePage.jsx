import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  Download,
  FileDown,
  Printer,
  ArrowLeft
} from 'lucide-react';
import { api } from '../api/client.js';
import CertificateCard from '../components/CertificateCard.jsx';
import { downloadCertificatePng, downloadCertificatePdf } from '../utils/certificateCanvas.js';

export default function VerifyCertificatePage() {
  const { code: routeCode } = useParams();
  const navigate = useNavigate();

  const [inputCode, setInputCode] = useState(routeCode || '');
  const [loading, setLoading] = useState(Boolean(routeCode));
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const verify = useCallback(async (rawCode) => {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await api.get(`/api/certificates/verify/${encodeURIComponent(clean)}`);
      setResult(data.certificate);
    } catch (err) {
      setError(err.message || 'Sertifikat topilmadi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeCode) {
      setInputCode(routeCode);
      verify(routeCode);
    }
  }, [routeCode, verify]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = inputCode.trim().toUpperCase();
    if (!clean) return;
    navigate(`/verify/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="verify-page">
      <div className="verify-container">
        <div className="verify-topbar no-print">
          <Link to="/login" className="btn btn-secondary btn-sm">
            <ArrowLeft size={15} />
            <span>Platformaga qaytish</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#1e1b4b' }}>
            <ShieldCheck size={20} color="#4f46e5" />
            <span>Sertifikat tekshiruvi</span>
          </div>
        </div>

        <div className="card no-print" style={{ marginBottom: 22, textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 8px', fontSize: 24 }}>Sertifikat haqiqiyligini tekshirish</h1>
          <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: 14 }}>
            Sertifikat pastidagi noyob kodni kiriting (masalan: <code>CERT-2026-A1B2C3D4</code>)
          </p>

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              gap: 10,
              maxWidth: 520,
              margin: '0 auto',
              flexWrap: 'wrap'
            }}
          >
            <div className="input-with-icon" style={{ flex: 1, minWidth: 220 }}>
              <Search size={17} />
              <input
                type="text"
                className="input"
                placeholder="CERT-2026-XXXXXXXX"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner spinner-sm" /> : <ShieldCheck size={17} />}
              <span>Tekshirish</span>
            </button>
          </form>
        </div>

        {loading && (
          <div className="page-loader">
            <div className="spinner" />
            <span>Tekshirilmoqda...</span>
          </div>
        )}

        {!loading && error && (
          <div className="alert alert-error no-print" style={{ justifyContent: 'center' }}>
            <XCircle size={18} />
            <span>
              <strong>{error}.</strong> Kodni to'g'ri kiritganingizni tekshiring.
            </span>
          </div>
        )}

        {!loading && result && (
          <div>
            <div
              className="alert alert-success no-print"
              style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={20} />
                <span>
                  <strong>Sertifikat haqiqiy!</strong> Egasi: <strong>{result.recipient_name}</strong>{' '}
                  ({result.percentage}%)
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => window.print()}
                >
                  <Printer size={14} /> Chop etish
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => downloadCertificatePng(result)}
                >
                  <Download size={14} /> PNG yuklab olish
                </button>
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  onClick={() => downloadCertificatePdf(result)}
                >
                  <FileDown size={14} /> PDF yuklab olish
                </button>
              </div>
            </div>

            <div className="cert-stage">
              <CertificateCard certificate={result} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
