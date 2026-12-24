import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileEdit,
  Play,
  Clock,
  Award,
  KeyRound,
  X,
  BookOpen,
  Sparkles,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime())
    ? dateStr
    : d.toLocaleString('uz-UZ', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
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

export default function ClosedTestsPage({ inAdmin = false }) {
  const { notify } = useToast();
  const [tab, setTab] = useState('list'); // 'list' | 'results'
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [answerKeyModal, setAnswerKeyModal] = useState(null);
  const [loadingKey, setLoadingKey] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [ctRes, attRes] = await Promise.all([
        api.get('/api/closed-tests'),
        api.get(inAdmin ? '/api/closed-tests/attempts' : '/api/closed-tests/attempts/my')
      ]);
      setTests(ctRes.closed_tests || []);
      setAttempts(attRes.attempts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [inAdmin]);

  const handleOpenAnswerKey = async (id) => {
    setLoadingKey(true);
    setAnswerKeyModal({ loading: true, closed_test: null });
    try {
      const res = await api.get(`/api/closed-tests/${id}?include_answers=1`);
      setAnswerKeyModal({ loading: false, closed_test: res.closed_test });
    } catch (err) {
      notify(err.message, 'error');
      setAnswerKeyModal(null);
    } finally {
      setLoadingKey(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`"${title}" to'plamini o'chirishni xohlaysizmi?`)) return;
    try {
      await api.delete(`/api/closed-tests/${id}`);
      notify("To'plam o'chirildi", 'success');
      loadAll();
    } catch (err) {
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileEdit size={26} color="#4f46e5" />
            <span>Yopiq testlar to'plami</span>
          </h1>
          <p>
            Yozma javobli topshiriqlar (avtomatik tekshiruv) va Esse (Google Gemini AI baholashi)
            uchun alohida oyna
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs" style={{ maxWidth: 420 }}>
        <button
          type="button"
          className={`tab-btn ${tab === 'list' ? 'active' : ''}`}
          onClick={() => setTab('list')}
        >
          <BookOpen size={16} />
          <span>To'plamlar ({tests.length})</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'results' ? 'active' : ''}`}
          onClick={() => setTab('results')}
        >
          <Award size={16} />
          <span>Natijalar ({attempts.length})</span>
        </button>
      </div>

      {tab === 'list' ? (
        tests.length === 0 ? (
          <div className="card empty-state">
            <FileEdit size={42} />
            <h3>Hozircha yopiq testlar mavjud emas</h3>
            <p>Tez orada yangi yozma va esse topshiriqlari qo'shiladi.</p>
          </div>
        ) : (
          <div className="tests-grid">
            {tests.map((ct) => (
              <div key={ct.id} className="test-card">
                <div className="test-card-badges">
                  <span className="badge badge-indigo">{ct.category}</span>
                  <span className="badge badge-purple">Yopiq + Esse</span>
                  {!ct.is_published && <span className="badge badge-amber">Qoralama</span>}
                </div>

                <h3>{ct.title}</h3>
                <p className="test-card-desc">{ct.description}</p>

                <div className="test-meta">
                  <span>
                    <FileEdit size={14} /> {ct.short_count} yozma + {ct.essay_count} esse
                  </span>
                  <span>
                    <Clock size={14} /> {ct.time_limit_minutes} daq
                  </span>
                  <span>
                    <Award size={14} /> {ct.total_points} ball
                  </span>
                </div>

                <div className="test-card-actions">
                  <Link
                    to={`/closed-tests/${ct.id}/take`}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                  >
                    <Play size={14} />
                    <span>Yechishni boshlash</span>
                  </Link>
                  {inAdmin && (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Javob kalitlarini ko'rish"
                        onClick={() => handleOpenAnswerKey(ct.id)}
                      >
                        <KeyRound size={14} />
                        <span>Kalitlar</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        title="O'chirish"
                        onClick={() => handleDelete(ct.id, ct.title)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="card">
          {attempts.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 16px' }}>
              <Award size={38} />
              <h3>Hozircha topshirilgan yopiq testlar yo'q</h3>
              <p>Yopiq testlar to'plamidan birini tanlab yechib ko'ring!</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    {inAdmin && <th>O'quvchi</th>}
                    <th>To'plam nomi</th>
                    <th>Ball</th>
                    <th>Foiz</th>
                    <th>Holat</th>
                    <th>Sana</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a.id}>
                      {inAdmin && (
                        <td>
                          <strong>{a.user_name}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>@{a.user_username}</div>
                        </td>
                      )}
                      <td>{a.test_title}</td>
                      <td>
                        <strong>{a.score}</strong> / {a.total_points}
                      </td>
                      <td>
                        <strong>{a.percentage}%</strong>
                      </td>
                      <td>
                        {a.passed ? (
                          <span className="badge badge-green">
                            <CheckCircle2 size={12} /> O'tdi
                          </span>
                        ) : (
                          <span className="badge badge-red">
                            <XCircle size={12} /> O'tmadi
                          </span>
                        )}
                      </td>
                      <td style={{ fontSize: 13, color: '#64748b', whiteSpace: 'nowrap' }}>
                        {formatDate(a.submitted_at)}
                      </td>
                      <td>
                        <Link
                          to={
                            inAdmin
                              ? `/admin/closed-tests/results/${a.id}`
                              : `/closed-tests/results/${a.id}`
                          }
                          className="btn btn-secondary btn-sm"
                        >
                          <Eye size={14} /> Ko'rish
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {answerKeyModal && (
        <div className="modal-overlay" onClick={() => setAnswerKeyModal(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: 780, maxHeight: '86vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <KeyRound size={18} color="#4f46e5" />
                <span>Javob kalitlari — {answerKeyModal.closed_test?.title || '...'}</span>
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setAnswerKeyModal(null)}
                aria-label="Yopish"
              >
                <X size={20} />
              </button>
            </div>

            {loadingKey || !answerKeyModal.closed_test ? (
              <div style={{ padding: '24px 0', textAlign: 'center' }}>Yuklanmoqda...</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {answerKeyModal.closed_test.questions.map((q) => (
                  <div key={q.id} className="closed-key-item">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        marginBottom: 6
                      }}
                    >
                      <strong>
                        {q.question_code}-topshiriq{' '}
                        {q.question_type === 'essay' && (
                          <span className="badge badge-purple" style={{ marginLeft: 6 }}>
                            <Sparkles size={11} /> AI Esse
                          </span>
                        )}
                      </strong>
                      <span className="badge badge-indigo">{q.points} ball</span>
                    </div>
                    <div style={{ fontSize: 13.5, whiteSpace: 'pre-wrap', marginBottom: 8 }}>
                      {renderFormattedPrompt(q.prompt_text)}
                    </div>
                    {q.image_url && (
                      <div style={{ marginBottom: 8 }}>
                        <img
                          src={resolveAssetUrl(q.image_url)}
                          alt={`${q.question_code}-chizma`}
                          style={{ maxHeight: 160, borderRadius: 8, border: '1px solid #e2e8f0' }}
                        />
                      </div>
                    )}
                    <div className="closed-answer-box correct">
                      <strong>To'g'ri javob:</strong> {q.display_answer}
                    </div>
                    {q.explanation && (
                      <div style={{ fontSize: 12.5, color: '#475569', marginTop: 6 }}>
                        <strong>Izoh:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
