import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Download, Eye, BarChart3, Award } from 'lucide-react';
import { api } from '../api/client.js';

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

export default function AllResultsPage() {
  const [attempts, setAttempts] = useState([]);
  const [tests, setTests] = useState([]);
  const [testId, setTestId] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/tests')
      .then((res) => setTests(res.tests || []))
      .catch(() => {});
  }, []);

  const loadAttempts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (testId) params.set('test_id', testId);
      if (q.trim()) params.set('q', q.trim());
      const res = await api.get(`/api/attempts?${params.toString()}`);
      setAttempts(res.attempts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [testId, q]);

  useEffect(() => {
    const t = setTimeout(loadAttempts, 200);
    return () => clearTimeout(t);
  }, [loadAttempts]);

  const exportCsv = () => {
    const headers = [
      'ID',
      'Foydalanuvchi',
      'Username',
      'Email',
      'Test nomi',
      'To\'g\'ri javoblar',
      'Jami savollar',
      'Ball',
      'Foiz',
      'Asl foiz',
      'Holat',
      'Oyna almashtirish',
      'Nazorat holati',
      'Sana'
    ];
    const rows = attempts.map((a) => [
      a.id,
      a.user_name,
      a.user_username,
      a.user_email,
      a.test_title,
      a.correct_count,
      a.total_questions,
      `${a.score}/${a.total_points}`,
      `${a.percentage}%`,
      `${a.original_percentage ?? a.percentage}%`,
      a.passed ? 'Otdi' : 'Otmadi',
      a.tab_switches || 0,
      a.cheating_status || 'clean',
      a.submitted_at
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `test-natijalari-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Barcha natijalar</h1>
          <p>Foydalanuvchilar topshirgan barcha test urinishlari va CSV eksport</p>
        </div>
        <button
          className="btn btn-secondary"
          disabled={attempts.length === 0}
          onClick={exportCsv}
        >
          <Download size={16} />
          <span>CSV eksport</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box input-with-icon">
          <Search size={17} />
          <input
            type="text"
            className="input"
            placeholder="Foydalanuvchi yoki test nomi bo'yicha qidirish..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 220 }}
          value={testId}
          onChange={(e) => setTestId(e.target.value)}
        >
          <option value="">Barcha testlar</option>
          {tests.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Natijalar yuklanmoqda...</span>
          </div>
        ) : attempts.length === 0 ? (
          <div className="empty-state">
            <BarChart3 size={42} />
            <h3>Natijalar topilmadi</h3>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Foydalanuvchi</th>
                  <th>Test nomi</th>
                  <th>To'g'ri / Jami</th>
                  <th>Ball</th>
                  <th>Foiz</th>
                  <th>Holat</th>
                  <th>Nazorat</th>
                  <th>Sana</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.user_name}</strong>
                      <div style={{ fontSize: 12, color: '#64748b' }}>@{a.user_username}</div>
                    </td>
                    <td>{a.test_title}</td>
                    <td>
                      {a.correct_count} / {a.total_questions}
                    </td>
                    <td>
                      {a.score} / {a.total_points}
                    </td>
                    <td>
                      <strong>{a.percentage}%</strong>
                    </td>
                    <td>
                      {a.passed ? (
                        <span className="badge badge-green">O'tdi</span>
                      ) : (
                        <span className="badge badge-red">O'tmadi</span>
                      )}
                    </td>
                    <td>
                      {a.cheating_status === 'disqualified' ? (
                        <span className="badge badge-red">Chetlatildi ({a.tab_switches})</span>
                      ) : a.cheating_status === 'penalized' ? (
                        <span className="badge badge-red">Jarima ({a.tab_switches})</span>
                      ) : a.cheating_status === 'warned' ? (
                        <span className="badge badge-amber">Ogohlantirish ({a.tab_switches})</span>
                      ) : (
                        <span className="badge badge-slate">Toza</span>
                      )}
                    </td>
                    <td style={{ fontSize: 13, color: '#64748b', whiteSpace: 'nowrap' }}>
                      {formatDate(a.submitted_at)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/admin/results/${a.id}`} className="btn btn-secondary btn-sm">
                          <Eye size={14} /> Ko'rish
                        </Link>
                        {a.certificate_id && (
                          <Link
                            to={`/admin/certificates/${a.certificate_id}`}
                            className="btn btn-primary btn-sm"
                            title="Sertifikat"
                          >
                            <Award size={14} />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
