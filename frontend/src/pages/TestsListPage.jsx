import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlusSquare,
  Play,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Clock,
  HelpCircle,
  Target,
  FileText,
  Code2,
  FileUp
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

const SOURCE_META = {
  pdf: { label: 'PDF', cls: 'badge-amber', icon: FileUp },
  code: { label: 'Kod', cls: 'badge-purple', icon: Code2 },
  manual: { label: 'Qo\'lda', cls: 'badge-slate', icon: FileText }
};

export default function TestsListPage({ mode = 'student' }) {
  const { isManager } = useAuth();
  const showAdminActions = mode === 'admin' && isManager;
  const { notify } = useToast();

  const [tests, setTests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category && category !== 'all') params.set('category', category);
      const data = await api.get(`/api/tests?${params.toString()}`);
      setTests(data.tests || []);
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const t = setTimeout(loadTests, 200);
    return () => clearTimeout(t);
  }, [loadTests]);

  const togglePublish = async (test) => {
    try {
      const res = await api.patch(`/api/tests/${test.id}/publish`, {
        is_published: !test.is_published
      });
      setTests((prev) =>
        prev.map((item) =>
          item.id === test.id ? { ...item, is_published: res.is_published } : item
        )
      );
      notify(res.is_published ? 'Test nashr etildi' : 'Test qoralamaga o\'tkazildi', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const deleteTest = async (test) => {
    if (!window.confirm(`"${test.title}" testini o'chirishga ishonchingiz komilmi?`)) return;
    try {
      await api.delete(`/api/tests/${test.id}`);
      setTests((prev) => prev.filter((item) => item.id !== test.id));
      notify('Test o\'chirildi', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{showAdminActions ? 'Testlar boshqaruvi' : 'Testlar'}</h1>
          <p>
            {showAdminActions
              ? 'Barcha testlarni boshqaring, PDF, kod yoki rasm bilan yangi test joylashtiring'
              : 'Topshirish uchun testni tanlang va bilimlaringizni sinab ko\'ring'}
          </p>
        </div>
        {showAdminActions && (
          <Link to="/admin/tests/new" className="btn btn-primary">
            <PlusSquare size={17} />
            <span>Yangi test yaratish</span>
          </Link>
        )}
      </div>

      <div className="toolbar">
        <div className="search-box input-with-icon">
          <Search size={17} />
          <input
            type="text"
            className="input"
            placeholder="Test nomi yoki kategoriya bo'yicha qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 190 }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">Barcha kategoriyalar</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <span>Testlar yuklanmoqda...</span>
        </div>
      ) : tests.length === 0 ? (
        <div className="card empty-state">
          <FileText size={44} />
          <h3>Testlar topilmadi</h3>
          <p>
            {showAdminActions
              ? 'Birinchi testni PDF fayl, dastur kodi yoki qo\'lda qo\'shib boshlang.'
              : 'Hozircha qidiruvingizga mos ochiq testlar mavjud emas.'}
          </p>
          {showAdminActions && (
            <Link to="/admin/tests/new" className="btn btn-primary">
              <PlusSquare size={17} />
              <span>Test yaratish</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="tests-grid">
          {tests.map((test) => {
            const src = SOURCE_META[test.source_type] || SOURCE_META.manual;
            const SrcIcon = src.icon;
            return (
              <div key={test.id} className="test-card">
                <div className="test-card-badges">
                  <span className="badge badge-indigo">{test.category}</span>
                  <span className={`badge ${src.cls}`}>
                    <SrcIcon size={12} /> {src.label}
                  </span>
                  {showAdminActions &&
                    (test.is_published ? (
                      <span className="badge badge-green">Faol</span>
                    ) : (
                      <span className="badge badge-slate">Qoralama</span>
                    ))}
                </div>

                <h3>{test.title}</h3>
                <p className="test-card-desc">
                  {test.description || 'Tavsif kiritilmagan.'}
                </p>

                <div className="test-meta">
                  <span>
                    <HelpCircle size={14} /> {test.question_count} savol
                  </span>
                  <span>
                    <Clock size={14} /> {test.time_limit_minutes} daq
                  </span>
                  <span>
                    <Target size={14} /> O'tish: {test.pass_percentage}%
                  </span>
                </div>

                <div className="test-card-actions">
                  <Link
                    to={`/tests/${test.id}/take`}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                  >
                    <Play size={14} />
                    <span>Boshlash</span>
                  </Link>

                  {showAdminActions && (
                    <>
                      <Link
                        to={`/admin/tests/${test.id}/edit`}
                        className="btn btn-secondary btn-sm"
                        title="Tahrirlash"
                      >
                        <Edit3 size={14} />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => togglePublish(test)}
                        title={test.is_published ? 'Qoralamaga o\'tkazish' : 'Nashr etish'}
                      >
                        {test.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost-danger btn-sm"
                        onClick={() => deleteTest(test)}
                        title="O'chirish"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
