import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Printer, Link2, Check, FileDown } from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';
import CertificateCard from '../components/CertificateCard.jsx';
import { downloadCertificatePng, downloadCertificatePdf } from '../utils/certificateCanvas.js';

export default function CertificateViewPage({ inAdmin = false }) {
  const { id } = useParams();
  const { notify } = useToast();

  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/api/certificates/${id}`)
      .then((res) => setCertificate(res.certificate))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCopyVerifyLink = async () => {
    if (!certificate) return;
    const url = `${window.location.origin}/verify/${certificate.certificate_code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify('Tekshirish havolasi nusxalandi!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify(url, 'info');
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Sertifikat yuklanmoqda...</span>
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div className="card">
        <div className="alert alert-error">{error || 'Sertifikat topilmadi'}</div>
        <Link to={inAdmin ? '/admin/certificates' : '/certificates'} className="btn btn-secondary">
          <ArrowLeft size={16} /> Sertifikatlarga qaytish
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header no-print">
        <div>
          <Link
            to={inAdmin ? '/admin/certificates' : '/certificates'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13.5,
              color: '#4f46e5',
              fontWeight: 600,
              marginBottom: 8
            }}
          >
            <ArrowLeft size={15} /> Sertifikatlar ro'yxatiga qaytish
          </Link>
          <h1>Sertifikat</h1>
          <p>
            ID: <strong>{certificate.certificate_code}</strong> · {certificate.recipient_name}
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCopyVerifyLink}
          >
            {copied ? <Check size={16} /> : <Link2 size={16} />}
            <span>{copied ? 'Nusxalandi' : 'Tekshirish havolasi'}</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} />
            <span>Chop etish</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => downloadCertificatePng(certificate)}
          >
            <Download size={16} />
            <span>PNG yuklab olish</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => downloadCertificatePdf(certificate)}
          >
            <FileDown size={16} />
            <span>PDF yuklab olish</span>
          </button>
        </div>
      </div>

      <div className="cert-stage">
        <CertificateCard certificate={certificate} />
      </div>
    </div>
  );
}
