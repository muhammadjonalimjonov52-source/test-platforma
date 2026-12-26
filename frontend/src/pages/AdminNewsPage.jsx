import { useEffect, useState, useCallback, useRef } from 'react';
import {
  Newspaper,
  Plus,
  Pencil,
  Trash2,
  Pin,
  Eye,
  EyeOff,
  Upload,
  Search,
  X,
  Save,
  Image as ImageIcon
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';

const CATEGORY_OPTIONS = [
  'Milliy sertifikat',
  'Texnologiya & AI',
  'Oliy ta’lim',
  'Ilm-fan',
  'Ta’lim',
  'Platforma',
  'E’lon'
];

const EMPTY_FORM = {
  title: '',
  category: 'Milliy sertifikat',
  summary: '',
  content: '',
  image_url: '',
  is_published: true,
  is_pinned: false
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export default function AdminNewsPage() {
  const { notify } = useToast();
  const fileRef = useRef(null);

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ all: '1' });
      if (search.trim()) params.set('q', search.trim());
      const res = await api.get(`/api/news?${params.toString()}`);
      setItems(res.news || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 180);
    return () => clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      category: item.category || 'Ta’lim',
      summary: item.summary || '',
      content: item.content || '',
      image_url: item.image_url || '',
      is_published: Boolean(item.is_published),
      is_pinned: Boolean(item.is_pinned)
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.upload('/api/news/upload-image', fd);
      setForm((prev) => ({ ...prev, image_url: res.image_url }));
      notify('Rasm muvaffaqiyatli yuklandi!', 'success');
    } catch (err) {
      notify(err.message || 'Rasm yuklashda xatolik', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      notify('Sarlavha va matnni to‘ldiring', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/news/${editingId}`, form);
        notify('Yangilik yangilandi!', 'success');
      } else {
        await api.post('/api/news', form);
        notify('Yangi yangilik qo‘shildi!', 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err.message || 'Saqlashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (item, field) => {
    try {
      await api.put(`/api/news/${item.id}`, { [field]: !item[field] });
      await load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`«${item.title}» yangiligini o‘chirishni tasdiqlaysizmi?`)) return;
    try {
      await api.delete(`/api/news/${item.id}`);
      notify('Yangilik o‘chirildi', 'success');
      await load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const filtered = items.filter((it) => {
    if (statusFilter === 'published') return it.is_published;
    if (statusFilter === 'draft') return !it.is_published;
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Newspaper size={28} color="#4f46e5" />
            <span>Yangiliklar boshqaruvi</span>
          </h1>
          <p>
            Bu yerdan qo‘shilgan barcha yangiliklar o‘quvchilar kabineti va «Yangiliklar» bo‘limida ko‘rinadi
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={17} />
          <span>Yangi yangilik qo‘shish</span>
        </button>
      </div>

      <div className="toolbar" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="search-box input-with-icon" style={{ minWidth: 240 }}>
          <Search size={17} />
          <input
            type="text"
            className="input"
            placeholder="Sarlavha yoki matn bo‘yicha qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="news-cat-pills">
          {[
            ['all', `Barchasi (${items.length})`],
            ['published', 'Nashr etilgan'],
            ['draft', 'Qoralama']
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`news-cat-pill ${statusFilter === key ? 'active' : ''}`}
              onClick={() => setStatusFilter(key)}
            >
              {label}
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
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <Newspaper size={44} />
          <h3>Hozircha yangiliklar yo‘q</h3>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + Yangi yangilik qo‘shish
          </button>
        </div>
      ) : (
        <div className="news-admin-list">
          {filtered.map((item) => (
            <div key={item.id} className="card news-admin-row">
              <div className="news-admin-thumb">
                {item.image_url ? (
                  <img src={resolveAssetUrl(item.image_url)} alt={item.title} />
                ) : (
                  <Newspaper size={24} color="#94a3b8" />
                )}
              </div>

              <div className="news-admin-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span className="badge badge-indigo">{item.category}</span>
                  {item.is_pinned && (
                    <span className="badge badge-amber">
                      <Pin size={11} /> Muhim
                    </span>
                  )}
                  <span className={`badge ${item.is_published ? 'badge-green' : 'badge-red'}`}>
                    {item.is_published ? 'Nashr etilgan' : 'Qoralama'}
                  </span>
                </div>
                <strong className="news-admin-title">{item.title}</strong>
                <p className="news-admin-summary">{item.summary}</p>
                <div className="news-meta-row" style={{ marginTop: 4 }}>
                  <span className="news-meta-item">{formatDate(item.created_at)}</span>
                  <span className="news-meta-item">
                    <Eye size={13} /> {item.views}
                  </span>
                </div>
              </div>

              <div className="news-admin-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEdit(item)}
                  title="Tahrirlash"
                >
                  <Pencil size={14} /> Tahrirlash
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => toggleFlag(item, 'is_pinned')}
                  title={item.is_pinned ? 'Mahkamni yechish' : 'Yuqoriga mahkamlash'}
                >
                  <Pin size={14} color={item.is_pinned ? '#d97706' : undefined} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => toggleFlag(item, 'is_published')}
                  title={item.is_published ? 'Qoralamaga olish' : 'Nashr etish'}
                >
                  {item.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleDelete(item)}
                  title="O‘chirish"
                  style={{ color: '#dc2626' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="news-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="news-modal-card news-form-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 19 }}>
                {editingId ? 'Yangilikni tahrirlash' : 'Yangi yangilik qo‘shish'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="news-form">
              <div className="form-group">
                <label className="form-label">Sarlavha *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Masalan: Yangi o‘quv yilida Milliy sertifikat tartibi yangilandi"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Kategoriya</label>
                  <select
                    className="input"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Rasm havolasi yoki fayl yuklash</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      type="text"
                      className="input"
                      placeholder="/news/news-01.svg yoki https://..."
                      value={form.image_url}
                      onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? <span className="spinner spinner-sm" /> : <Upload size={15} />}
                    </button>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleUploadImage}
                    />
                  </div>
                </div>
              </div>

              {form.image_url && (
                <div className="news-form-preview">
                  <img src={resolveAssetUrl(form.image_url)} alt="Ko‘rinish" />
                  <span>
                    <ImageIcon size={13} /> Muqova ko‘rinishi
                  </span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Qisqa tavsif (ixtiyoriy — bo‘sh qolsa avtomatik olinadi)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Kartochkada ko‘rinadigan 1–2 jumlalik qisqa mazmun"
                  value={form.summary}
                  onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">To‘liq matn *</label>
                <textarea
                  className="textarea"
                  rows={6}
                  placeholder="Yangilikning batafsil tavsilotlarini yozing (abzaslarni bo‘sh qator bilan ajrating)..."
                  value={form.content}
                  onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
                  />
                  <span>Darhol nashr etish (o‘quvchilarga ko‘rinsin)</span>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.is_pinned}
                    onChange={(e) => setForm((p) => ({ ...p, is_pinned: e.target.checked }))}
                  />
                  <span>Muhim yangilik sifatida yuqoriga mahkamlash</span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner spinner-sm" /> : <Save size={16} />}
                  <span>{saving ? 'Saqlanmoqda...' : editingId ? 'Yangilash' : 'Saqlash'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
