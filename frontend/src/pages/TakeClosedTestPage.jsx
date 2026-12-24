import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Send, Sparkles, Loader2, FileEdit } from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';

function formatTimer(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function renderFormattedPrompt(text) {
  const parts = String(text || '').split(/(__[^_]+__)/g);
  return parts.map((p, idx) =>
    p.startsWith('__') && p.endsWith('__') ? (
      <u key={idx} className="closed-underline-word">
        {p.slice(2, -2)}
      </u>
    ) : (
      <span key={idx}>{p}</span>
    )
  );
}

export default function TakeClosedTestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [closedTest, setClosedTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);

  const startedAtRef = useRef(new Date().toISOString());

  useEffect(() => {
    setLoading(true);
    api
      .get(`/api/closed-tests/${id}`)
      .then((res) => {
        setClosedTest(res.closed_test);
        setSecondsLeft((res.closed_test.time_limit_minutes || 90) * 60);
        startedAtRef.current = new Date().toISOString();
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (secondsLeft === null || submitting) return undefined;
    if (secondsLeft <= 0) return undefined;
    const t = setInterval(() => setSecondsLeft((s) => (s !== null ? s - 1 : s)), 1000);
    return () => clearInterval(t);
  }, [secondsLeft, submitting]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!closedTest || submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        started_at: startedAtRef.current,
        answers: closedTest.questions.map((q) => ({
          question_id: q.id,
          user_answer: answers[q.id] || ''
        }))
      };
      const res = await api.post(`/api/closed-tests/${closedTest.id}/submit`, payload);
      notify('Yopiq test baholandi!', 'success');
      navigate(`/closed-tests/results/${res.attempt.id}`, { replace: true });
    } catch (err) {
      setSubmitting(false);
      notify(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Yopiq testlar yuklanmoqda...</span>
      </div>
    );
  }

  if (error || !closedTest) {
    return (
      <div className="card">
        <div className="alert alert-error">{error || "To'plam topilmadi"}</div>
        <Link to="/closed-tests" className="btn btn-secondary">
          <ArrowLeft size={16} /> Orqaga qaytish
        </Link>
      </div>
    );
  }

  const questions = closedTest.questions || [];
  const filledCount = questions.filter((q) => String(answers[q.id] || '').trim().length > 0).length;
  const progressPct = questions.length > 0 ? Math.round((filledCount / questions.length) * 100) : 0;

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'center' }}>
        <div>
          <Link
            to="/closed-tests"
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
            <ArrowLeft size={15} /> Yopiq testlar ro'yxatiga qaytish
          </Link>
          <h1>{closedTest.title}</h1>
          <p>
            To'ldirilgan: <strong>{filledCount}</strong> / {questions.length} · Jami:{' '}
            <strong>{closedTest.total_points} ball</strong>
          </p>
        </div>
        <div className={`timer-pill ${secondsLeft !== null && secondsLeft <= 120 ? 'danger' : ''}`}>
          <Clock size={18} />
          <span>{formatTimer(secondsLeft ?? 0)}</span>
        </div>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <form onSubmit={handleSubmit}>
        {questions.map((q) => {
          const val = answers[q.id] || '';
          const isEssay = q.question_type === 'essay';
          const wordCount = val.trim() ? val.trim().split(/\s+/).filter(Boolean).length : 0;
          const paraCount = val.trim()
            ? val.split(/\n+/).map((p) => p.trim()).filter((p) => p.length > 10).length
            : 0;

          return (
            <div key={q.id} className="card closed-question-card">
              <div className="closed-question-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="closed-code-badge">
                    <FileEdit size={13} /> {q.question_code}-topshiriq
                  </span>
                  {isEssay && (
                    <span className="badge badge-purple">
                      <Sparkles size={12} /> AI Gemini baholaydi
                    </span>
                  )}
                </div>
                <span className="badge badge-indigo">{q.points} ball</span>
              </div>

              <div className="closed-prompt">{renderFormattedPrompt(q.prompt_text)}</div>

              {q.image_url && (
                <div
                  className="question-image-box"
                  onClick={() => setZoomImage(resolveAssetUrl(q.image_url))}
                  title="Kattalashtirish uchun bosing"
                >
                  <img
                    src={resolveAssetUrl(q.image_url)}
                    alt={`${q.question_code}-topshiriq chizmasi`}
                  />
                </div>
              )}

              {isEssay ? (
                <div>
                  {q.rubric_text && (
                    <div className="alert alert-info" style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 12.5, whiteSpace: 'pre-wrap' }}>
                        <strong>Baholash mezonlari:</strong>
                        {'\n'}
                        {q.rubric_text}
                      </div>
                    </div>
                  )}
                  <textarea
                    className="textarea essay-textarea"
                    placeholder="Essengizni shu yerga yozing (Kirish, kamida 3 xatboshili Asosiy qism va Xulosa)..."
                    value={val}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  />
                  <div className="essay-meta-bar">
                    <span>
                      So'zlar soni: <strong>{wordCount}</strong>
                    </span>
                    <span>
                      Xatboshilar: <strong>{paraCount}</strong>
                    </span>
                    <span style={{ color: '#64748b' }}>Tavsiya: kamida 150–250 so'z</span>
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 12 }}>
                  <label
                    htmlFor={`cq-${q.id}`}
                    style={{ display: 'block', fontSize: 12.5, color: '#64748b', marginBottom: 6 }}
                  >
                    Javobingizni yozing:
                  </label>
                  <input
                    id={`cq-${q.id}`}
                    type="text"
                    className="input closed-input"
                    placeholder="Qisqa javobni kiriting..."
                    value={val}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  />
                </div>
              )}
            </div>
          );
        })}

        <div className="sticky-save-bar">
          <div>
            <strong>
              {filledCount} / {questions.length} ta topshiriq yozildi
            </strong>
            <div style={{ fontSize: 12.5, color: '#cbd5e1' }}>
              Yozma savollar avtomatik, Esse esa Google Gemini AI orqali baholanadi
            </div>
          </div>
          <button type="submit" className="btn btn-success btn-lg" disabled={submitting}>
            {submitting ? <Loader2 size={18} className="spin" /> : <Send size={17} />}
            <span>
              {submitting ? 'Javoblar va Esse AI tomonidan baholanmoqda...' : 'Yakunlash va baholash'}
            </span>
          </button>
        </div>
      </form>

      {zoomImage && (
        <div className="image-lightbox" onClick={() => setZoomImage(null)}>
          <img src={zoomImage} alt="Kattalashtirilgan chizma" />
        </div>
      )}
    </div>
  );
}
