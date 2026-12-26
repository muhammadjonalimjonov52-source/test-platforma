import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  CheckCircle2,
  TrendingUp,
  Award,
  PlusSquare,
  FileUp,
  ArrowRight,
  Clock,
  ShieldAlert,
  Sparkles,
  FileEdit,
  Newspaper,
  Eye,
  Pin
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { NewsArticleModal } from './NewsPage.jsx';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('uz-UZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function DashboardPage({ mode = 'student' }) {
  const { user, isSuperadmin } = useAuth();
  const isAdminView = mode === 'admin';
  const [data, setData] = useState(null);
  const [latestNews, setLatestNews] = useState([]);
  const [activeArticle, setActiveArticle] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const reqs = [api.get('/api/stats/overview')];
    if (!isAdminView) {
      reqs.push(api.get('/api/news?limit=3').catch(() => ({ news: [] })));
    }
    Promise.all(reqs)
      .then(([statsRes, newsRes]) => {
        if (!active) return;
        setData(statsRes);
        if (newsRes?.news) setLatestNews(newsRes.news);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdminView]);

  const openArticle = async (item) => {
    setActiveArticle(item);
    setModalLoading(true);
    try {
      const res = await api.get(`/api/news/${item.id}`);
      setActiveArticle(res.article);
      setLatestNews((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, views: res.article.views } : n))
      );
    } catch {
      // keep preview
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Ma'lumotlar yuklanmoqda...</span>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recent = data?.recent_attempts || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Salom, {user?.full_name}!</h1>
          <p>
            {isAdminView
              ? isSuperadmin
                ? 'Superadmin boshqaruv paneli — tizim statistikasi va tezkor amallar'
                : 'Admin paneli — testlarni boshqarish va natijalarni kuzatish'
              : 'Shaxsiy kabinet — mavjud testlarni topshiring va o\'sishingizni kuzating'}
          </p>
        </div>
        <div className="header-actions">
          {isAdminView ? (
            <Link to="/admin/tests/new" className="btn btn-primary">
              <PlusSquare size={17} />
              <span>Yangi test yaratish</span>
            </Link>
          ) : (
            <Link to="/tests" className="btn btn-primary">
              <FileText size={17} />
              <span>Test topshirish</span>
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {isAdminView ? (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon indigo">
              <Users size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.total_users ?? 0}</div>
              <div className="stat-label">
                Foydalanuvchilar ({stats.students ?? 0} o'quvchi)
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <FileText size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.total_tests ?? 0}</div>
              <div className="stat-label">
                Testlar ({stats.published_tests ?? 0} ta nashr etilgan)
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon amber">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.total_attempts ?? 0}</div>
              <div className="stat-label">Jami urinishlar</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon slate">
              <TrendingUp size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.avg_percentage ?? 0}%</div>
              <div className="stat-label">
                O'rtacha natija ({stats.pass_rate ?? 0}% o'tgan)
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon indigo">
              <FileText size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.available_tests ?? 0}</div>
              <div className="stat-label">Ochiq testlar</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon amber">
              <Clock size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.total_attempts ?? 0}</div>
              <div className="stat-label">Topshirilgan testlar</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <TrendingUp size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.avg_percentage ?? 0}%</div>
              <div className="stat-label">O'rtacha natija</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon slate">
              <Award size={22} />
            </div>
            <div>
              <div className="stat-value">{stats.best_percentage ?? 0}%</div>
              <div className="stat-label">Eng yaxshi natija</div>
            </div>
          </div>
        </div>
      )}

      <div className="quick-grid">
        {isAdminView && (
          <Link to="/admin/tests/new" className="quick-card">
            <div className="stat-icon indigo">
              <FileUp size={20} />
            </div>
            <div>
              <strong>PDF / Kod / Rasm bilan test</strong>
              <span>Savollar, rasmlar va variantlarni yuklang</span>
            </div>
          </Link>
        )}

        {isAdminView && (
          <Link to="/admin/security" className="quick-card">
            <div className="stat-icon red">
              <ShieldAlert size={20} />
            </div>
            <div>
              <strong>Xavfsizlik nazorati</strong>
              <span>Skrinshot, nusxa olish va oyna nazorati</span>
            </div>
          </Link>
        )}

        <Link to={isAdminView ? '/admin/tests' : '/tests'} className="quick-card">
          <div className="stat-icon green">
            <FileText size={20} />
          </div>
          <div>
            <strong>Barcha testlarni ko'rish</strong>
            <span>{isAdminView ? 'Testlarni tahrirlash va boshqarish' : 'Mavjud testlarni qidirish va boshlash'}</span>
          </div>
        </Link>

        {isAdminView && isSuperadmin && (
          <Link to="/admin/users" className="quick-card">
            <div className="stat-icon amber">
              <Users size={20} />
            </div>
            <div>
              <strong>Foydalanuvchilarni boshqarish</strong>
              <span>Rollar, bloklash va yangi admin qo'shish</span>
            </div>
          </Link>
        )}

        <Link to={isAdminView ? '/admin/closed-tests' : '/closed-tests'} className="quick-card">
          <div className="stat-icon amber">
            <FileEdit size={20} />
          </div>
          <div>
            <strong>Yopiq testlar to'plami</strong>
            <span>Yozma javobli savollar (36–44) va AI Esse (45)</span>
          </div>
        </Link>

        <Link to={isAdminView ? '/admin/ai-chat' : '/ai-chat'} className="quick-card">
          <div className="stat-icon indigo">
            <Sparkles size={20} />
          </div>
          <div>
            <strong>AI Yordamchi</strong>
            <span>Bahsli savollarni tekshirish va AI bilan suhbat</span>
          </div>
        </Link>

        <Link to={isAdminView ? '/admin/results' : '/my-results'} className="quick-card">
          <div className="stat-icon slate">
            <Award size={20} />
          </div>
          <div>
            <strong>{isAdminView ? 'Barcha natijalar' : 'Mening natijalarim'}</strong>
            <span>Oxirgi urinishlar va xatolar tahlili</span>
          </div>
        </Link>

        <Link to={isAdminView ? '/admin/news' : '/news'} className="quick-card">
          <div className="stat-icon indigo">
            <Newspaper size={20} />
          </div>
          <div>
            <strong>{isAdminView ? 'Yangiliklar boshqaruvi' : 'Yangiliklar'}</strong>
            <span>{isAdminView ? 'Yangi e’lon va rasmli xabarlar joylash' : 'Ta’lim, fan va platforma yangiliklari'}</span>
          </div>
        </Link>
      </div>

      {!isAdminView && latestNews.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
              gap: 10
            }}
          >
            <h2 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Newspaper size={19} color="#4f46e5" />
              <span>So‘nggi yangiliklar</span>
            </h2>
            <Link to="/news" className="btn btn-secondary btn-sm">
              <span>Barchasi</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="news-grid news-grid-3">
            {latestNews.map((item) => (
              <article key={item.id} className="news-card" onClick={() => openArticle(item)}>
                <div className="news-card-media">
                  {item.image_url ? (
                    <img src={resolveAssetUrl(item.image_url)} alt={item.title} loading="lazy" />
                  ) : (
                    <div className="news-card-placeholder">
                      <Newspaper size={28} />
                    </div>
                  )}
                  {item.is_pinned && (
                    <span className="news-pin-pill">
                      <Pin size={11} /> Muhim
                    </span>
                  )}
                </div>
                <div className="news-card-body">
                  <div className="news-meta-row">
                    <span className="badge badge-indigo">{item.category}</span>
                    <span className="news-meta-item">
                      <Eye size={12} /> {item.views}
                    </span>
                  </div>
                  <h3 className="news-card-title">{item.title}</h3>
                  <p className="news-card-summary">{item.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            gap: 10
          }}
        >
          <h2 className="card-title" style={{ margin: 0 }}>
            So'nggi natijalar
          </h2>
          <Link
            to={isAdminView ? '/admin/results' : '/my-results'}
            className="btn btn-secondary btn-sm"
          >
            <span>Barchasi</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="empty-state" style={{ padding: '28px 16px' }}>
            <p style={{ margin: 0 }}>Hozircha topshirilgan testlar yo'q.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {isAdminView && <th>Foydalanuvchi</th>}
                  <th>Test nomi</th>
                  <th>Natija</th>
                  <th>Holat</th>
                  <th>Sana</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id}>
                    {isAdminView && (
                      <td>
                        <strong>{r.user_name}</strong>
                        <div style={{ fontSize: 12, color: '#64748b' }}>@{r.user_username}</div>
                      </td>
                    )}
                    <td>{r.test_title}</td>
                    <td>
                      <strong>{r.percentage}%</strong>{' '}
                      <span style={{ fontSize: 12.5, color: '#64748b' }}>
                        ({r.correct_count}/{r.total_questions})
                      </span>
                    </td>
                    <td>
                      {r.passed ? (
                        <span className="badge badge-green">O'tdi</span>
                      ) : (
                        <span className="badge badge-red">O'tmadi</span>
                      )}
                    </td>
                    <td style={{ fontSize: 13, color: '#64748b', whiteSpace: 'nowrap' }}>
                      {formatDate(r.submitted_at)}
                    </td>
                    <td>
                      <Link
                        to={isAdminView ? `/admin/results/${r.id}` : `/results/${r.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Ko'rish
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(activeArticle || modalLoading) && (
        <NewsArticleModal
          article={activeArticle}
          loading={modalLoading}
          onClose={() => {
            setActiveArticle(null);
            setModalLoading(false);
          }}
        />
      )}
    </div>
  );
}
