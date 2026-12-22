import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Eye, FileText } from 'lucide-react';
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

export default function MyResultsPage() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/attempts/my')
      .then((res) => setAttempts(res.attempts || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Mening natijalarim</h1>
          <p>Topshirgan barcha testlaringiz tarixi va batafsil tahlil</p>
        </div>
        <Link to="/tests" className="btn btn-primary">
          <FileText size={16} />
          <span>Testlar ro'yxati</span>
        </Link>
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
            <Award size={44} />
            <h3>Hozircha natijalar yo'q</h3>
            <p>Birinchi testni topshirib, bilimingizni tekshirib ko'ring.</p>
            <Link to="/tests" className="btn btn-primary">
              Test boshlash
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Test nomi</th>
                  <th>Kategoriya</th>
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
                      <strong>{a.test_title}</strong>
                    </td>
                    <td>
                      <span className="badge badge-indigo">{a.test_category}</span>
                    </td>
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
                        <Link to={`/results/${a.id}`} className="btn btn-secondary btn-sm">
                          <Eye size={14} /> Ko'rish
                        </Link>
                        {a.certificate_id && (
                          <Link
                            to={`/certificates/${a.certificate_id}`}
                            className="btn btn-primary btn-sm"
                            title="Sertifikat"
                          >
                            <Award size={14} /> Sertifikat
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
