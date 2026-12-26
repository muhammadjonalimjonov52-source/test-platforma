import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  RotateCcw,
  Award,
  AlertCircle,
  Download,
  ExternalLink,
  FileDown,
  ShieldAlert,
  Sparkles,
  Loader2,
  Send,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';
import { downloadCertificatePng, downloadCertificatePdf } from '../utils/certificateCanvas.js';
import { getCertificateMeta } from '../utils/certificateMeta.js';
import {
  AiMessageContent,
  AiSourcesList,
  formatProviderBadge
} from '../components/AiMessageContent.jsx';

export default function ResultDetailPage({ inAdmin = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [zoomImage, setZoomImage] = useState(null);
  const [issuingCert, setIssuingCert] = useState(false);
  const [aiChecks, setAiChecks] = useState({});
  const [aiFollowUps, setAiFollowUps] = useState({});

  const handleCheckWithAi = async (item) => {
    const qid = item.question_id;
    const existing = aiChecks[qid];
    if (existing?.message) {
      setAiChecks((prev) => ({
        ...prev,
        [qid]: { ...existing, open: !existing.open }
      }));
      return;
    }

    setAiChecks((prev) => ({
      ...prev,
      [qid]: { open: true, loading: true, error: '', sessionId: null, message: null }
    }));

    try {
      const res = await api.post('/api/ai/chat', {
        attempt_id: attempt.id,
        question_id: qid
      });
      setAiChecks((prev) => ({
        ...prev,
        [qid]: {
          open: true,
          loading: false,
          error: '',
          sessionId: res.session.id,
          message: res.assistant_message,
          followUps: []
        }
      }));
    } catch (err) {
      setAiChecks((prev) => ({
        ...prev,
        [qid]: { open: true, loading: false, error: err.message, sessionId: null, message: null }
      }));
    }
  };

  const handleInlineFollowUp = async (e, qid) => {
    e.preventDefault();
    const state = aiChecks[qid];
    const text = String(aiFollowUps[qid] || '').trim();
    if (!state?.sessionId || !text || state.followUpLoading) return;

    setAiFollowUps((prev) => ({ ...prev, [qid]: '' }));
    setAiChecks((prev) => ({
      ...prev,
      [qid]: { ...prev[qid], followUpLoading: true, error: '' }
    }));

    try {
      const res = await api.post('/api/ai/chat', {
        session_id: state.sessionId,
        attempt_id: attempt.id,
        question_id: qid,
        message: text
      });
      setAiChecks((prev) => ({
        ...prev,
        [qid]: {
          ...prev[qid],
          followUpLoading: false,
          followUps: [
            ...(prev[qid].followUps || []),
            res.user_message,
            res.assistant_message
          ]
        }
      }));
    } catch (err) {
      setAiFollowUps((prev) => ({ ...prev, [qid]: text }));
      setAiChecks((prev) => ({
        ...prev,
        [qid]: { ...prev[qid], followUpLoading: false, error: err.message }
      }));
    }
  };

  const ensureCertificate = async () => {
    if (attempt?.certificate) return attempt.certificate;
    setIssuingCert(true);
    try {
      const res = await api.post(`/api/certificates/issue/${attempt.id}`);
      setAttempt((prev) => ({ ...prev, certificate: res.certificate }));
      return res.certificate;
    } catch (err) {
      notify(err.message, 'error');
      return null;
    } finally {
      setIssuingCert(false);
    }
  };

  const handleViewCertificate = async () => {
    const cert = await ensureCertificate();
    if (!cert) return;
    navigate(inAdmin ? `/admin/certificates/${cert.id}` : `/certificates/${cert.id}`);
  };

  const handleDownloadCertificate = async () => {
    const cert = await ensureCertificate();
    if (!cert) return;
    await downloadCertificatePng(cert);
    notify('Sertifikat PNG sifatida yuklab olindi!', 'success');
  };

  const handleDownloadCertificatePdf = async () => {
    const cert = await ensureCertificate();
    if (!cert) return;
    await downloadCertificatePdf(cert);
    notify('Sertifikat PDF sifatida yuklab olindi!', 'success');
  };

  useEffect(() => {
    setLoading(true);
    api
      .get(`/api/attempts/${id}`)
      .then((res) => setAttempt(res.attempt))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Natija yuklanmoqda...</span>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="card">
        <div className="alert alert-error">{error || 'Natija topilmadi'}</div>
        <Link to="/dashboard" className="btn btn-secondary">
          <ArrowLeft size={16} /> Bosh sahifaga qaytish
        </Link>
      </div>
    );
  }

  const ringColor = attempt.passed ? '#059669' : '#dc2626';
  const pct = Math.max(0, Math.min(100, attempt.percentage));
  const ringStyle = {
    background: `conic-gradient(${ringColor} ${pct * 3.6}deg, #e2e8f0 0deg)`
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link
            to={inAdmin ? '/admin/results' : '/my-results'}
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
            <ArrowLeft size={15} /> Natijalar ro'yxatiga qaytish
          </Link>
          <h1>{attempt.test_title}</h1>
          <p>
            Topshirdi: <strong>{attempt.user_name}</strong> (@{attempt.user_username}) ·{' '}
            {attempt.test_category}
          </p>
        </div>
        <div className="header-actions">
          <Link to={`/tests/${attempt.test_id}/take`} className="btn btn-secondary">
            <RotateCcw size={16} />
            <span>Qayta topshirish</span>
          </Link>
        </div>
      </div>

      <div className="card result-hero">
        <div className="score-ring" style={ringStyle}>
          <div className="score-ring-inner">
            <strong style={{ color: ringColor }}>{attempt.percentage}%</strong>
            <span>natija</span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ marginBottom: 10 }}>
            {attempt.passed ? (
              <span className="badge badge-green" style={{ fontSize: 14, padding: '6px 14px' }}>
                <Award size={16} /> Tabriklaymiz! Testdan muvaffaqiyatli o'tdingiz
              </span>
            ) : (
              <span className="badge badge-red" style={{ fontSize: 14, padding: '6px 14px' }}>
                <AlertCircle size={16} /> O'tish baliga yetilmadi (talab: {attempt.pass_percentage}%)
              </span>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 14,
              marginTop: 14
            }}
          >
            <div>
              <div style={{ fontSize: 12.5, color: '#64748b' }}>To'g'ri javoblar</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>
                {attempt.correct_count} / {attempt.total_questions}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: '#64748b' }}>To'plangan ball</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>
                {attempt.score} / {attempt.total_points}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: '#64748b' }}>O'tish bali</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{attempt.pass_percentage}%</div>
            </div>
          </div>
        </div>
      </div>

      {(attempt.tab_switches > 0 || attempt.camera_violations > 0) && (
        <div
          className={`alert ${
            attempt.cheating_status === 'warned' ? 'alert-warning' : 'alert-error'
          }`}
          style={{ marginBottom: 20 }}
        >
          <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>
              {attempt.cheating_status === 'warned'
                ? 'Ogohlantirish qayd etilgan'
                : 'Qoidabuzarlik aniqlandi — Past ko\'rsatkich qo\'llanildi'}
            </strong>
            <div style={{ marginTop: 3, fontSize: 13.5 }}>
              {attempt.violation_note ||
                `Oyna almashtirish: ${attempt.tab_switches} marta · Kamera qoidabuzarligi: ${attempt.camera_violations || 0} marta.`}
              {attempt.original_percentage > attempt.percentage && (
                <>
                  {' '}
                  (Asl natija: <strong>{attempt.original_percentage}%</strong> → Jarimadan keyin:{' '}
                  <strong>{attempt.percentage}%</strong>)
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {attempt.passed && (
        <div className="cert-banner">
          <div className="cert-banner-info">
            <div className="cert-banner-icon">
              <Award size={26} />
            </div>
            <div>
              <strong>Sertifikatingiz tayyor!</strong>
              <p>
                {(() => {
                  const previewMeta = getCertificateMeta({
                    percentage: attempt.percentage,
                    score: attempt.score,
                    total_points: attempt.total_points
                  });
                  const gradeSummary = `Milliy ball: ${previewMeta.scoreText} / 65 · Daraja: ${previewMeta.grade}`;
                  return attempt.certificate
                    ? `${gradeSummary} · Kod: ${attempt.certificate.certificate_code}`
                    : `${gradeSummary} — PNG yoki PDF ko‘rinishida yuklab olishingiz mumkin.`;
                })()}
              </p>
            </div>
          </div>
          <div className="cert-banner-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={issuingCert}
              onClick={handleViewCertificate}
            >
              <ExternalLink size={15} />
              <span>Sertifikatni ko'rish</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={issuingCert}
              onClick={handleDownloadCertificatePdf}
            >
              <FileDown size={15} />
              <span>PDF yuklab olish</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={issuingCert}
              onClick={handleDownloadCertificate}
            >
              <Download size={15} />
              <span>PNG yuklab olish</span>
            </button>
          </div>
        </div>
      )}

      <h2 style={{ margin: '0 0 14px', fontSize: 19 }}>Savollar tahlili</h2>

      {attempt.items.map((item, idx) => (
        <div key={item.question_id} className="card" style={{ marginBottom: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 10
            }}
          >
            <strong style={{ fontSize: 14.5 }}>{idx + 1}-savol</strong>
            {item.is_correct ? (
              <span className="badge badge-green">
                <CheckCircle2 size={13} /> To'g'ri (+{item.points})
              </span>
            ) : (
              <span className="badge badge-red">
                <XCircle size={13} /> {item.selected_option_id ? 'Noto\'g\'ri' : 'Belgilanmagan'}
              </span>
            )}
          </div>

          <p style={{ margin: '0 0 10px', fontSize: 15.5, fontWeight: 600, whiteSpace: 'pre-wrap' }}>
            {item.question_text}
          </p>

          {item.image_url && (
            <div
              className="question-image-box"
              onClick={() => setZoomImage(resolveAssetUrl(item.image_url))}
              title="Kattalashtirish uchun bosing"
            >
              <img src={resolveAssetUrl(item.image_url)} alt={`${idx + 1}-savol rasmi`} />
            </div>
          )}

          {item.code_snippet && <pre className="code-block">{item.code_snippet}</pre>}

          <div style={{ marginTop: 12 }}>
            {item.options.map((opt) => {
              const isSelected = Number(opt.id) === Number(item.selected_option_id);
              const isCorrect = Boolean(opt.is_correct);
              let cls = 'review-option';
              if (isCorrect) cls += ' correct';
              else if (isSelected && !isCorrect) cls += ' wrong-selected';

              return (
                <div key={opt.id} className={cls}>
                  <div>
                    <strong>{opt.label})</strong> {opt.option_text}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {isCorrect && isSelected && 'To\'g\'ri tanlovingiz'}
                    {isCorrect && !isSelected && 'To\'g\'ri javob'}
                    {!isCorrect && isSelected && 'Sizning javobingiz'}
                  </div>
                </div>
              );
            })}
          </div>

          {item.explanation && (
            <div className="alert alert-info" style={{ marginTop: 10, marginBottom: 0 }}>
              <span>
                <strong>Izoh:</strong> {item.explanation}
              </span>
            </div>
          )}

          {(() => {
            const aiState = aiChecks[item.question_id];
            return (
              <div className="ai-review-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm ai-verify-btn"
                  onClick={() => handleCheckWithAi(item)}
                >
                  <Sparkles size={14} />
                  <span>
                    {aiState?.message
                      ? 'AI tahlilini ko\'rsatish'
                      : 'AI bilan tekshirish (Bahsli savol)'}
                  </span>
                  {aiState?.message &&
                    (aiState.open ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                </button>

                {aiState?.open && (
                  <div className="ai-inline-box">
                    <div className="ai-inline-header">
                      <span className="ai-inline-title">
                        <Sparkles size={15} />
                        <strong>AI Onlayn Tahlil</strong>
                        {aiState.message?.provider_used && (
                          <span className="ai-provider-pill">
                            {formatProviderBadge(aiState.message.provider_used)}
                          </span>
                        )}
                      </span>
                      {aiState.sessionId && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            navigate(inAdmin ? '/admin/ai-chat' : '/ai-chat', {
                              state: { sessionId: aiState.sessionId }
                            })
                          }
                        >
                          <span>To'liq AI Chatda davom ettirish</span>
                          <ExternalLink size={13} />
                        </button>
                      )}
                    </div>

                    {aiState.loading && (
                      <div className="ai-inline-loading">
                        <Loader2 size={16} className="spin" />
                        <span>Onlayn manbalar qidirilmoqda va savol tekshirilmoqda...</span>
                      </div>
                    )}

                    {aiState.error && (
                      <div className="alert alert-error" style={{ marginBottom: 0 }}>
                        {aiState.error}
                      </div>
                    )}

                    {aiState.message && (
                      <>
                        <AiMessageContent content={aiState.message.content} />
                        <AiSourcesList sources={aiState.message.sources} />

                        {(aiState.followUps || []).map((fm) => (
                          <div
                            key={fm.id}
                            className={`ai-inline-followup-msg ${
                              fm.role === 'user' ? 'user' : 'assistant'
                            }`}
                          >
                            {fm.role === 'user' ? (
                              <span>{fm.content}</span>
                            ) : (
                              <>
                                <AiMessageContent content={fm.content} />
                                <AiSourcesList sources={fm.sources} />
                              </>
                            )}
                          </div>
                        ))}

                        <form
                          className="ai-inline-form"
                          onSubmit={(e) => handleInlineFollowUp(e, item.question_id)}
                        >
                          <input
                            className="input"
                            type="text"
                            placeholder="Shu savol bo'yicha yana savolingiz bormi? Yozing..."
                            value={aiFollowUps[item.question_id] || ''}
                            onChange={(e) =>
                              setAiFollowUps((prev) => ({
                                ...prev,
                                [item.question_id]: e.target.value
                              }))
                            }
                            disabled={aiState.followUpLoading}
                          />
                          <button
                            type="submit"
                            className="btn btn-primary btn-sm"
                            disabled={
                              aiState.followUpLoading ||
                              !(aiFollowUps[item.question_id] || '').trim()
                            }
                          >
                            {aiState.followUpLoading ? (
                              <Loader2 size={14} className="spin" />
                            ) : (
                              <Send size={14} />
                            )}
                            <span>So'rash</span>
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      ))}

      {zoomImage && (
        <div className="image-lightbox" onClick={() => setZoomImage(null)}>
          <img src={zoomImage} alt="Kattalashtirilgan rasm" />
        </div>
      )}
    </div>
  );
}
