import { useEffect, useState, useCallback } from 'react';
import { Newspaper, Search, Eye, Calendar, Pin, X, ArrowRight, User } from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';

function formatNewsDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

export function NewsArticleModal({ article, loading, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!article && !loading) return null;

  return (
    <div className="news-modal-overlay" onClick={onClose}>
      <div className="news-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button type="button" className="news-modal-close" onClick={onClose} aria-label="Yopish">
          <X size={20} />
        </button>

        {loading && !article ? (
          <div className="page-loader" style={{ padding: 48 }}>
            <div className="spinner" />
            <span>Yangilik yuklanmoqda...</span>
          </div>
        ) : (
          <>
            {article.image_url && (
              <div className="news-modal-hero">
                <img src={resolveAssetUrl(article.image_url)} alt={article.title} />
                {article.is_pinned && (
                  <span className="news-pin-pill">
                    <Pin size={12} /> Muhim
                  </span>
                )}
              </div>
            )}

            <div className="news-modal-body">
              <div className="news-meta-row">
                <span className="badge badge-indigo">{article.category}</span>
                <span className="news-meta-item">
                  <Calendar size={14} /> {formatNewsDate(article.created_at)}
                </span>
                <span className="news-meta-item">
                  <Eye size={14} /> {article.views}
                </span>
                <span className="news-meta-item">
                  <User size={14} /> {article.author_name || 'Ma’muriyat'}
                </span>
              </div>

              <h2 className="news-modal-title">{article.title}</h2>
              {article.summary && <p className="news-modal-summary">{article.summary}</p>}

              <div className="news-modal-content">
                {String(article.content || '')
                  .split(/\n{2,}/)
                  .filter((p) => p.trim())
                  .map((para, i) => (
                    <p key={i}>{para.trim()}</p>
                  ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function NewsPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeArticle, setActiveArticle] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (activeCategory && activeCategory !== 'all') params.set('category', activeCategory);
      if (search.trim()) params.set('q', search.trim());
      const res = await api.get(`/api/news?${params.toString()}`);
      setItems(res.news || []);
      setCategories(res.categories || []);
    } catch (err) {
      setError(err.message || 'Yangiliklarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search]);

  useEffect(() => {
    const t = setTimeout(loadNews, 180);
    return () => clearTimeout(t);
  }, [loadNews]);

  const openArticle = async (item) => {
    setActiveArticle(item);
    setModalLoading(true);
    try {
      const res = await api.get(`/api/news/${item.id}`);
      setActiveArticle(res.article);
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, views: res.article.views } : n))
      );
    } catch {
      // keep preview data
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Newspaper size={28} color="#4f46e5" />
            <span>Yangiliklar va e’lonlar</span>
          </h1>
          <p>
            Ta’lim, Milliy sertifikat, oliy ta’lim, ilm-fan, sun’iy intellekt va platforma yangiliklari
          </p>
        </div>
      </div>

      <div className="toolbar" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div className="search-box input-with-icon" style={{ minWidth: 240 }}>
          <Search size={17} />
          <input
            type="text"
            className="input"
            placeholder="Yangiliklarni qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="news-cat-pills">
          <button
            type="button"
            className={`news-cat-pill ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            Barchasi
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`news-cat-pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <span>Yangiliklar yuklanmoqda...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="card empty-state">
          <Newspaper size={44} />
          <h3>Yangiliklar topilmadi</h3>
          <p>Qidiruv so‘zini yoki kategoriyani o‘zgartirib ko‘ring.</p>
        </div>
      ) : (
        <div className="news-grid">
          {items.map((item) => (
            <article key={item.id} className="news-card" onClick={() => openArticle(item)}>
              <div className="news-card-media">
                {item.image_url ? (
                  <img src={resolveAssetUrl(item.image_url)} alt={item.title} loading="lazy" />
                ) : (
                  <div className="news-card-placeholder">
                    <Newspaper size={34} />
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
                    <Eye size={13} /> {item.views}
                  </span>
                </div>
                <h3 className="news-card-title">{item.title}</h3>
                <p className="news-card-summary">{item.summary}</p>
                <div className="news-card-foot">
                  <span className="news-meta-item">
                    <Calendar size={13} /> {formatNewsDate(item.created_at)}
                  </span>
                  <span className="news-read-more">
                    Batafsil <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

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
