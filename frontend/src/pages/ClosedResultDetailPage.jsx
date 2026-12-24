import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Award,
  AlertCircle,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';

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

export default function ClosedResultDetailPage({ inAdmin = false }) {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/api/closed-tests/attempts/${attemptId}`)
      .then((res) => setAttempt(res.attempt))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [attemptId]);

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
        <Link to={inAdmin ? '/admin/closed-tests' : '/closed-tests'} className="btn btn-secondary">
          <ArrowLeft size={16} /> Orqaga qaytish
        </Link>
      </div>
    );
  }

  const ringColor = attempt.passed ? '#059669' : '#dc2626';
  const pct = Math.max(0, Math.min(100, attempt.percentage));

  return (
    <div>
      <div className="page-header">
        <div>
          <Link
            to={inAdmin ? '/admin/closed-tests' : '/closed-tests'}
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
            <ArrowLeft size={15} /> Yopiq testlar to'plamiga qaytish
          </Link>
          <h1>{attempt.test_title}</h1>
          <p>
            Topshirdi: <strong>{attempt.user_name}</strong> (@{attempt.user_username})
          </p>
        </div>
        <div className="header-actions">
          <Link to={`/closed-tests/${attempt.closed_test_id}/take`} className="btn btn-secondary">
            <RotateCcw size={16} />
            <span>Qayta yechish</span>
          </Link>
        </div>
      </div>

      <div className="card result-hero">
        <div
          className="score-ring"
          style={{ background: `conic-gradient(${ringColor} ${pct * 3.6}deg, #e2e8f0 0deg)` }}
        >
          <div className="score-ring-inner">
            <strong style={{ color: ringColor }}>{attempt.percentage}%</strong>
            <span>natija</span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ marginBottom: 10 }}>
            {attempt.passed ? (
              <span className="badge badge-green" style={{ fontSize: 14, padding: '6px 14px' }}>
                <Award size={16} /> Yopiq testlardan muvaffaqiyatli o'tdingiz!
              </span>
            ) : (
              <span className="badge badge-red" style={{ fontSize: 14, padding: '6px 14px' }}>
                <AlertCircle size={16} /> O'tish baliga yetilmadi (talab: {attempt.pass_percentage}%)
              </span>
            )}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 10 }}>
            {attempt.score} / {attempt.total_points} ball
          </div>
        </div>
      </div>

      <h2 style={{ margin: '0 0 14px', fontSize: 19 }}>Har bir topshiriq tahlili</h2>

      {(attempt.items || []).map((item) => (
        <div key={item.question_id} className="card closed-question-card">
          <div className="closed-question-head">
            <strong>{item.question_code}-topshiriq</strong>
            {item.question_type === 'essay' ? (
              <span className="badge badge-purple">
                <Sparkles size={13} /> AI Esse bahosi: {item.awarded_points} / {item.points} ball
              </span>
            ) : item.is_correct ? (
              <span className="badge badge-green">
                <CheckCircle2 size={13} /> To'g'ri (+{item.awarded_points})
              </span>
            ) : (
              <span className="badge badge-red">
                <XCircle size={13} /> 0 / {item.points} ball
              </span>
            )}
          </div>

          <div className="closed-prompt">{renderFormattedPrompt(item.prompt_text)}</div>

          {item.image_url && (
            <div className="question-image-box">
              <img src={resolveAssetUrl(item.image_url)} alt={`${item.question_code}-chizma`} />
            </div>
          )}

          <div
            className={`closed-answer-box ${
              item.question_type === 'essay'
                ? 'neutral'
                : item.is_correct
                  ? 'correct'
                  : 'wrong'
            }`}
            style={{ marginTop: 10, whiteSpace: 'pre-wrap' }}
          >
            <strong>Sizning javobingiz:</strong>{' '}
            {item.user_answer ? item.user_answer : <em>Javob kiritilmagan</em>}
          </div>

          {item.question_type === 'essay' ? (
            item.ai_feedback && (
              <div className="alert alert-info" style={{ marginTop: 10, marginBottom: 0 }}>
                <Sparkles size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ whiteSpace: 'pre-wrap' }}>
                  <strong>AI Gemini baholashi va tahlili:</strong>
                  <div style={{ marginTop: 4 }}>{item.ai_feedback}</div>
                </div>
              </div>
            )
          ) : (
            <>
              {!item.is_correct && (
                <div className="closed-answer-box correct" style={{ marginTop: 8 }}>
                  <strong>To'g'ri javob:</strong> {item.display_answer}
                </div>
              )}
              {item.explanation && (
                <div className="alert alert-info" style={{ marginTop: 10, marginBottom: 0 }}>
                  <span>
                    <strong>Izoh:</strong> {item.explanation}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
