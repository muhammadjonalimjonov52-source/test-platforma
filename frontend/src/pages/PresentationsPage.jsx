import { useEffect, useState, useCallback, useRef } from 'react';
import {
  Presentation,
  Sparkles,
  Download,
  FileDown,
  Save,
  Trash2,
  Plus,
  Copy,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Shuffle,
  Maximize2,
  X,
  Image as ImageIcon,
  Upload,
  FolderOpen,
  RefreshCw,
  BookOpen
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import SlidePreview from '../components/SlidePreview.jsx';
import {
  PRESENTATION_THEMES,
  SLIDE_LAYOUTS,
  getThemeById,
  getNextRandomThemeId
} from '../utils/presentationThemes.js';
import { exportPresentationPdf } from '../utils/presentationCanvas.js';
import { exportPresentationPptx } from '../utils/presentationPptx.js';

function createEmptySlide(layout = 'image_split') {
  return {
    layout,
    title: 'Yangi slayd sarlavhasi',
    subtitle: '',
    bullets: ['Asosiy fikr 1', 'Asosiy fikr 2', 'Asosiy fikr 3'],
    kpis:
      layout === 'kpi_stats'
        ? [
            { value: '85%', label: 'Ko‘rsatkich 1', note: 'Izoh' },
            { value: '2.4x', label: 'Ko‘rsatkich 2', note: 'Izoh' },
            { value: '120+', label: 'Ko‘rsatkich 3', note: 'Izoh' }
          ]
        : [],
    chart: ['bar_chart', 'donut_chart', 'line_chart'].includes(layout)
      ? {
          title: 'Diagramma nomi',
          unit: '%',
          items: [
            { label: '1-ko‘rsatkich', value: 40 },
            { label: '2-ko‘rsatkich', value: 35 },
            { label: '3-ko‘rsatkich', value: 25 }
          ]
        }
      : null,
    comparison:
      layout === 'comparison'
        ? {
            leftTitle: 'Afzalliklari',
            leftItems: ['1-afzallik', '2-afzallik'],
            rightTitle: 'Kamchiliklari',
            rightItems: ['1-kamchilik', '2-kamchilik']
          }
        : null,
    timeline:
      layout === 'timeline'
        ? [
            { step: '1-bosqich', title: 'Boshlanish', detail: 'Qisqa izoh' },
            { step: '2-bosqich', title: 'Rivojlanish', detail: 'Qisqa izoh' },
            { step: '3-bosqich', title: 'Natija', detail: 'Qisqa izoh' }
          ]
        : [],
    cards:
      layout === 'cards_grid'
        ? [
            { badge: '01', title: '1-yo‘nalish', body: 'Qisqa tushuntirish' },
            { badge: '02', title: '2-yo‘nalish', body: 'Qisqa tushuntirish' },
            { badge: '03', title: '3-yo‘nalish', body: 'Qisqa tushuntirish' }
          ]
        : [],
    quote:
      layout === 'quote_highlight'
        ? { text: 'Muhim ilmiy fikr yoki ta’rif', author: 'Manba' }
        : null,
    image_url: '',
    image_caption: '',
    takeaway: '',
    sources: []
  };
}

export default function PresentationsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const fileInputRef = useRef(null);

  // Generator form state
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [groupName, setGroupName] = useState('');
  const [authorName, setAuthorName] = useState(user?.full_name || '');
  const [slideCount, setSlideCount] = useState(15);
  const [language, setLanguage] = useState('uz_latin');
  const [themeChoice, setThemeChoice] = useState('auto');
  const [extraNotes, setExtraNotes] = useState('');

  // Studio state
  const [savedList, setSavedList] = useState([]);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [presentation, setPresentation] = useState(null);
  const [topicImages, setTopicImages] = useState([]);
  const [providerUsed, setProviderUsed] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dirty, setDirty] = useState(false);

  // Async flags
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportingText, setExportingText] = useState('');
  const [aiSlidePrompt, setAiSlidePrompt] = useState('');
  const [regenLoading, setRegenLoading] = useState(false);
  const [slideshowOpen, setSlideshowOpen] = useState(false);

  const loadSaved = useCallback(async () => {
    try {
      const res = await api.get('/api/presentations');
      setSavedList(res.presentations || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  useEffect(() => {
    if (user?.full_name && !authorName) {
      setAuthorName(user.full_name);
    }
  }, [user, authorName]);

  // Keyboard navigation in fullscreen slideshow
  useEffect(() => {
    if (!slideshowOpen || !presentation) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSlideshowOpen(false);
      else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(presentation.slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slideshowOpen, presentation]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      notify('Iltimos, taqdimot mavzusini kiriting', 'error');
      return;
    }
    setGenerating(true);
    try {
      const res = await api.post('/api/presentations/generate', {
        subject: subject.trim(),
        topic: topic.trim(),
        group_name: groupName.trim(),
        author_name: authorName.trim(),
        slide_count: Number(slideCount),
        language,
        theme_id: themeChoice,
        extra_notes: extraNotes.trim()
      });
      setPresentation(res.presentation);
      setTopicImages(res.images || []);
      setProviderUsed(res.provider_used || '');
      setActiveIndex(0);
      setDirty(false);
      await loadSaved();
      notify(
        `${res.presentation.slides.length} slaydli taqdimot yaratildi (${getThemeById(res.presentation.theme_id).name})!`,
        'success'
      );
    } catch (err) {
      notify(err.message || 'Taqdimot yaratishda xatolik', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const openSaved = async (id) => {
    try {
      const res = await api.get(`/api/presentations/${id}`);
      setPresentation(res.presentation);
      setTopicImages(
        (res.presentation.slides || [])
          .filter((s) => s.image_url)
          .map((s) => ({ url: s.image_url, caption: s.image_caption || s.title }))
      );
      setActiveIndex(0);
      setDirty(false);
      setShowSavedDrawer(false);
    } catch (err) {
      notify(err.message || 'Taqdimotni ochib bo‘lmadi', 'error');
    }
  };

  const deleteSaved = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Bu taqdimotni o‘chirishni tasdiqlaysizmi?')) return;
    try {
      await api.delete(`/api/presentations/${id}`);
      setSavedList((prev) => prev.filter((p) => p.id !== id));
      if (presentation?.id === id) setPresentation(null);
      notify('Taqdimot o‘chirildi', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const updateSlide = (idx, updater) => {
    setPresentation((prev) => {
      if (!prev) return prev;
      const slides = prev.slides.map((s, i) => (i === idx ? updater(structuredClone(s)) : s));
      return { ...prev, slides };
    });
    setDirty(true);
  };

  const handleSave = async () => {
    if (!presentation?.id) return;
    setSaving(true);
    try {
      const res = await api.put(`/api/presentations/${presentation.id}`, {
        subject: presentation.subject,
        topic: presentation.topic,
        group_name: presentation.group_name,
        author_name: presentation.author_name,
        theme_id: presentation.theme_id,
        slides: presentation.slides
      });
      setPresentation(res.presentation);
      setDirty(false);
      await loadSaved();
      notify('O‘zgarishlar saqlandi!', 'success');
    } catch (err) {
      notify(err.message || 'Saqlashda xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleShuffleTheme = () => {
    if (!presentation) return;
    const nextId = getNextRandomThemeId(presentation.theme_id);
    setPresentation((prev) => ({ ...prev, theme_id: nextId }));
    setDirty(true);
    notify(`Dizayn yangilandi: ${getThemeById(nextId).name}`, 'info');
  };

  const handleAddSlide = () => {
    if (!presentation) return;
    const nextSlide = createEmptySlide('image_split');
    const insertAt = Math.min(presentation.slides.length, activeIndex + 1);
    setPresentation((prev) => {
      const slides = [...prev.slides];
      slides.splice(insertAt, 0, nextSlide);
      return { ...prev, slides };
    });
    setActiveIndex(insertAt);
    setDirty(true);
  };

  const handleDuplicateSlide = () => {
    if (!presentation) return;
    const copy = structuredClone(presentation.slides[activeIndex]);
    const insertAt = activeIndex + 1;
    setPresentation((prev) => {
      const slides = [...prev.slides];
      slides.splice(insertAt, 0, copy);
      return { ...prev, slides };
    });
    setActiveIndex(insertAt);
    setDirty(true);
  };

  const handleMoveSlide = (dir) => {
    if (!presentation) return;
    const target = activeIndex + dir;
    if (target < 0 || target >= presentation.slides.length) return;
    setPresentation((prev) => {
      const slides = [...prev.slides];
      [slides[activeIndex], slides[target]] = [slides[target], slides[activeIndex]];
      return { ...prev, slides };
    });
    setActiveIndex(target);
    setDirty(true);
  };

  const handleDeleteSlide = () => {
    if (!presentation || presentation.slides.length <= 2) {
      notify('Taqdimotda kamida 2 ta slayd qolishi kerak', 'error');
      return;
    }
    setPresentation((prev) => {
      const slides = prev.slides.filter((_, i) => i !== activeIndex);
      return { ...prev, slides };
    });
    setActiveIndex((i) => Math.max(0, i - 1));
    setDirty(true);
  };

  const handleLocalImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      notify('Rasm hajmi 4 MB dan kichik bo‘lishi kerak', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      updateSlide(activeIndex, (s) => ({
        ...s,
        image_url: dataUrl,
        image_caption: s.image_caption || file.name.replace(/\.[a-z0-9]+$/i, '')
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAiRegenerateSlide = async () => {
    if (!presentation?.id) return;
    setRegenLoading(true);
    try {
      const res = await api.post(`/api/presentations/${presentation.id}/regenerate-slide`, {
        slide_index: activeIndex,
        instruction: aiSlidePrompt.trim(),
        current_slide: presentation.slides[activeIndex]
      });
      updateSlide(activeIndex, () => res.slide);
      setAiSlidePrompt('');
      setDirty(false);
      notify(`Slayd #${activeIndex + 1} AI yordamida yangilandi!`, 'success');
    } catch (err) {
      notify(err.message || 'Slaydni qayta yaratishda xatolik', 'error');
    } finally {
      setRegenLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!presentation) return;
    setExportingText('PDF...');
    try {
      await exportPresentationPdf(presentation, (cur, tot) => {
        setExportingText(`PDF ${cur}/${tot}`);
      });
      notify('PDF taqdimot yuklab olindi!', 'success');
    } catch {
      notify('PDF eksportda xatolik yuz berdi', 'error');
    } finally {
      setExportingText('');
    }
  };

  const handleExportPptx = async () => {
    if (!presentation) return;
    setExportingText('PPTX...');
    try {
      await exportPresentationPptx(presentation, (cur, tot) => {
        setExportingText(`PPTX ${cur}/${tot}`);
      });
      notify('PPTX taqdimot yuklab olindi (PowerPoint’da tahrirlash mumkin)!', 'success');
    } catch (err) {
      notify(err.message || 'PPTX eksportda xatolik yuz berdi', 'error');
    } finally {
      setExportingText('');
    }
  };

  const currentSlide = presentation?.slides?.[activeIndex] || null;

  return (
    <div className="prs-page">
      {/* Header */}
      <div className="page-header no-print">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Presentation size={28} color="#4f46e5" />
            <span>Taqdimot AI (Slayd studiyasi)</span>
          </h1>
          <p>
            Oliy ta’lim talabalari uchun 15–20 slaydli, real faktlar, rasmlar, grafik va foizlar bilan boyitilgan,
            har safar har xil dizayndagi taqdimotlar yarating, tahrirlang va PDF / PPTX formatda yuklab oling.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowSavedDrawer((v) => !v)}
          >
            <FolderOpen size={16} />
            <span>Saqlanganlar ({savedList.length})</span>
          </button>
          {presentation && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setPresentation(null)}
            >
              <Plus size={16} />
              <span>Yangi taqdimot</span>
            </button>
          )}
        </div>
      </div>

      {/* Saved Decks Panel */}
      {showSavedDrawer && (
        <div className="card prs-saved-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Saqlangan taqdimotlar</h3>
            <button type="button" className="icon-btn" onClick={() => setShowSavedDrawer(false)}>
              <X size={18} />
            </button>
          </div>
          {savedList.length === 0 ? (
            <p style={{ color: '#64748b', margin: 0 }}>Hozircha saqlangan taqdimotlar yo‘q.</p>
          ) : (
            <div className="prs-saved-grid">
              {savedList.map((p) => {
                const th = getThemeById(p.theme_id);
                return (
                  <div key={p.id} className="prs-saved-card" onClick={() => openSaved(p.id)}>
                    <div className="prs-saved-swatch" style={{ background: th.coverBg }}>
                      <span style={{ background: th.accent }} />
                    </div>
                    <div className="prs-saved-info">
                      <strong>{p.topic}</strong>
                      <small>
                        {p.subject || 'Fan'} · {p.slide_count} slayd · {th.name}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={(e) => deleteSaved(p.id, e)}
                      title="O‘chirish"
                    >
                      <Trash2 size={15} color="#ef4444" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* GENERATOR VIEW */}
      {!presentation && (
        <div className="card prs-gen-card">
          <form onSubmit={handleGenerate} className="prs-gen-form">
            <div className="prs-gen-grid">
              <div className="form-group">
                <label className="form-label">Fan nomi *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Masalan: Iqtisodiyot, Falsafa, Tarix, Axborot texnologiyalari..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Til / Alifbo</label>
                <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                  <option value="uz_latin">O‘zbek (Lotin)</option>
                  <option value="uz_cyrillic">Ўзбек (Кирилл)</option>
                  <option value="ru">Русский</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Taqdimot mavzusi *</label>
              <input
                type="text"
                className="input"
                placeholder="Masalan: Raqamli iqtisodiyot va elektron tijorat rivojlanish istiqbollari"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
              />
            </div>

            <div className="prs-gen-grid cols-3">
              <div className="form-group">
                <label className="form-label">Talaba F.I.Sh.</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Familiya Ism"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Guruh</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Masalan: 64-sa-ATT-24"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Slaydlar soni (5–20)</label>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input
                    type="number"
                    min={5}
                    max={20}
                    className="input"
                    value={slideCount}
                    onChange={(e) => setSlideCount(Math.max(5, Math.min(20, Number(e.target.value) || 15)))}
                    style={{ width: 76 }}
                  />
                  {[8, 12, 15, 20].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`prs-chip ${Number(slideCount) === n ? 'active' : ''}`}
                      onClick={() => setSlideCount(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Dizayn mavzusi (har safar har xil tanlanadi)</label>
              <div className="prs-theme-picker">
                <button
                  type="button"
                  className={`prs-theme-btn ${themeChoice === 'auto' ? 'active' : ''}`}
                  onClick={() => setThemeChoice('auto')}
                >
                  <Shuffle size={15} />
                  <span>Avto (har safar yangi)</span>
                </button>
                {PRESENTATION_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`prs-theme-btn ${themeChoice === t.id ? 'active' : ''}`}
                    onClick={() => setThemeChoice(t.id)}
                  >
                    <span className="prs-theme-dot" style={{ background: t.coverBg }}>
                      <i style={{ background: t.accent }} />
                    </span>
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Qo‘shimcha ko‘rsatma (ixtiyoriy)</label>
              <input
                type="text"
                className="input"
                placeholder="Masalan: O‘zbekiston bo‘yicha 2020–2025 statistik ko‘rsatkichlar va grafiklar ko‘proq bo‘lsin"
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={generating}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {generating ? (
                <>
                  <span className="spinner spinner-sm" />
                  <span>AI ma’lumot, rasm va grafiklar bilan {slideCount} ta slayd tayyorlamoqda...</span>
                </>
              ) : (
                <>
                  <Sparkles size={19} />
                  <span>AI bilan {slideCount} slaydli taqdimot yaratish</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* 3-PANE STUDIO VIEW */}
      {presentation && currentSlide && (
        <div className="prs-studio">
          {/* Toolbar */}
          <div className="prs-toolbar card">
            <div className="prs-toolbar-meta">
              <strong>{presentation.topic}</strong>
              <span>
                {presentation.subject || 'Fan'} · {presentation.slides.length} slayd
                {providerUsed ? ` · ${providerUsed}` : ''}
                {dirty ? ' · Saqlanmagan o‘zgarish bor' : ''}
              </span>
            </div>

            <div className="prs-toolbar-actions">
              <select
                className="input input-sm"
                value={presentation.theme_id}
                onChange={(e) => {
                  setPresentation((p) => ({ ...p, theme_id: e.target.value }));
                  setDirty(true);
                }}
                style={{ width: 'auto', minWidth: 140 }}
              >
                {PRESENTATION_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.label}
                  </option>
                ))}
              </select>

              <button type="button" className="btn btn-secondary btn-sm" onClick={handleShuffleTheme}>
                <Shuffle size={14} />
                <span>Boshqa dizayn</span>
              </button>

              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSlideshowOpen(true)}>
                <Maximize2 size={14} />
                <span>Namoyish</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={14} />
                <span>{saving ? 'Saqlanmoqda...' : 'Saqlash'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportPdf}
                disabled={Boolean(exportingText)}
              >
                <FileDown size={14} />
                <span>{exportingText.startsWith('PDF') ? exportingText : 'PDF'}</span>
              </button>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleExportPptx}
                disabled={Boolean(exportingText)}
              >
                <Download size={14} />
                <span>{exportingText.startsWith('PPTX') ? exportingText : 'PPTX'}</span>
              </button>
            </div>
          </div>

          <div className="prs-workspace">
            {/* Left Thumbnail Rail */}
            <aside className="prs-rail card">
              <div className="prs-rail-head">
                <strong>Slaydlar</strong>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className="prs-mini-btn" onClick={handleAddSlide} title="Slayd qo‘shish">
                    <Plus size={14} />
                  </button>
                  <button type="button" className="prs-mini-btn" onClick={handleDuplicateSlide} title="Nusxalash">
                    <Copy size={14} />
                  </button>
                  <button type="button" className="prs-mini-btn" onClick={() => handleMoveSlide(-1)} title="Yuqoriga">
                    <ChevronUp size={14} />
                  </button>
                  <button type="button" className="prs-mini-btn" onClick={() => handleMoveSlide(1)} title="Pastga">
                    <ChevronDown size={14} />
                  </button>
                  <button type="button" className="prs-mini-btn danger" onClick={handleDeleteSlide} title="O‘chirish">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="prs-thumb-list">
                {presentation.slides.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`prs-thumb-item ${idx === activeIndex ? 'active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span className="prs-thumb-num">{idx + 1}</span>
                    <div className="prs-thumb-canvas">
                      <SlidePreview
                        slide={s}
                        index={idx}
                        total={presentation.slides.length}
                        themeId={presentation.theme_id}
                        presentation={presentation}
                        compact
                      />
                    </div>
                  </button>
                ))}
              </div>
            </aside>

            {/* Center 16:9 Stage */}
            <section className="prs-stage-col">
              <div className="prs-stage-frame">
                <SlidePreview
                  slide={currentSlide}
                  index={activeIndex}
                  total={presentation.slides.length}
                  themeId={presentation.theme_id}
                  presentation={presentation}
                />
              </div>

              <div className="prs-stage-nav">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  disabled={activeIndex === 0}
                >
                  <ChevronLeft size={16} /> Oldingi
                </button>
                <span style={{ fontWeight: 700, fontSize: 14 }}>
                  Slayd {activeIndex + 1} / {presentation.slides.length}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveIndex((i) => Math.min(presentation.slides.length - 1, i + 1))}
                  disabled={activeIndex >= presentation.slides.length - 1}
                >
                  Keyingi <ChevronRight size={16} />
                </button>
              </div>

              {(presentation.sources || []).length > 0 && (
                <div className="card prs-sources-strip">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
                    <BookOpen size={15} color="#4f46e5" />
                    <span>Foydalanilgan manbalar</span>
                  </div>
                  <div className="prs-source-links">
                    {presentation.sources.slice(0, 5).map((src, i) => (
                      <a
                        key={i}
                        href={src.url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="prs-source-pill"
                      >
                        {src.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Right Slide Editor */}
            <aside className="prs-editor card">
              <h3 style={{ margin: '0 0 12px', fontSize: 15.5 }}>
                Slayd #{activeIndex + 1} ni tahrirlash
              </h3>

              {/* AI Single-slide Rewrite */}
              <div className="prs-ai-box">
                <label className="form-label" style={{ fontSize: 12 }}>
                  AI bilan ushbu slaydni qayta yozish
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="text"
                    className="input input-sm"
                    placeholder="Masalan: real foiz qo‘sh, soddaroq yoz..."
                    value={aiSlidePrompt}
                    onChange={(e) => setAiSlidePrompt(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleAiRegenerateSlide}
                    disabled={regenLoading}
                    title="AI bilan yangilash"
                  >
                    {regenLoading ? <span className="spinner spinner-sm" /> : <RefreshCw size={14} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Slayd ko‘rinishi (layout)</label>
                <select
                  className="input input-sm"
                  value={currentSlide.layout}
                  onChange={(e) => {
                    const nextLayout = e.target.value;
                    updateSlide(activeIndex, (s) => {
                      const fallback = createEmptySlide(nextLayout);
                      return {
                        ...fallback,
                        ...s,
                        layout: nextLayout,
                        kpis: s.kpis?.length ? s.kpis : fallback.kpis,
                        chart: s.chart || fallback.chart,
                        comparison: s.comparison || fallback.comparison,
                        timeline: s.timeline?.length ? s.timeline : fallback.timeline,
                        cards: s.cards?.length ? s.cards : fallback.cards,
                        quote: s.quote || fallback.quote
                      };
                    });
                  }}
                >
                  {SLIDE_LAYOUTS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Sarlavha</label>
                <input
                  type="text"
                  className="input input-sm"
                  value={currentSlide.title || ''}
                  onChange={(e) => updateSlide(activeIndex, (s) => ({ ...s, title: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Izoh / Taglavha</label>
                <input
                  type="text"
                  className="input input-sm"
                  value={currentSlide.subtitle || ''}
                  onChange={(e) => updateSlide(activeIndex, (s) => ({ ...s, subtitle: e.target.value }))}
                />
              </div>

              {/* Bullets Editor */}
              {['outline', 'image_split', 'bar_chart', 'line_chart', 'quote_highlight', 'conclusion'].includes(
                currentSlide.layout
              ) && (
                <div className="form-group">
                  <label className="form-label">Asosiy punktlar (har qatorda bitta)</label>
                  <textarea
                    className="input input-sm"
                    rows={4}
                    value={(currentSlide.bullets || []).join('\n')}
                    onChange={(e) =>
                      updateSlide(activeIndex, (s) => ({
                        ...s,
                        bullets: e.target.value.split('\n')
                      }))
                    }
                  />
                </div>
              )}

              {/* KPI Editor */}
              {currentSlide.layout === 'kpi_stats' && (
                <div className="form-group">
                  <label className="form-label">KPI ko‘rsatkichlar</label>
                  {(currentSlide.kpis || []).map((k, idx) => (
                    <div key={idx} className="prs-ed-row">
                      <input
                        className="input input-sm"
                        style={{ width: 72 }}
                        value={k.value}
                        placeholder="85%"
                        onChange={(e) =>
                          updateSlide(activeIndex, (s) => {
                            s.kpis[idx].value = e.target.value;
                            return s;
                          })
                        }
                      />
                      <input
                        className="input input-sm"
                        value={k.label}
                        placeholder="Nomi"
                        onChange={(e) =>
                          updateSlide(activeIndex, (s) => {
                            s.kpis[idx].label = e.target.value;
                            return s;
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Chart Editor */}
              {['bar_chart', 'donut_chart', 'line_chart'].includes(currentSlide.layout) && currentSlide.chart && (
                <div className="form-group">
                  <label className="form-label">Diagramma ma’lumotlari</label>
                  <div className="prs-ed-row">
                    <input
                      className="input input-sm"
                      placeholder="Diagramma nomi"
                      value={currentSlide.chart.title || ''}
                      onChange={(e) =>
                        updateSlide(activeIndex, (s) => {
                          s.chart.title = e.target.value;
                          return s;
                        })
                      }
                    />
                    <input
                      className="input input-sm"
                      style={{ width: 60 }}
                      placeholder="%"
                      value={currentSlide.chart.unit || ''}
                      onChange={(e) =>
                        updateSlide(activeIndex, (s) => {
                          s.chart.unit = e.target.value;
                          return s;
                        })
                      }
                    />
                  </div>
                  {(currentSlide.chart.items || []).map((it, idx) => (
                    <div key={idx} className="prs-ed-row">
                      <input
                        className="input input-sm"
                        value={it.label}
                        onChange={(e) =>
                          updateSlide(activeIndex, (s) => {
                            s.chart.items[idx].label = e.target.value;
                            return s;
                          })
                        }
                      />
                      <input
                        type="number"
                        className="input input-sm"
                        style={{ width: 72 }}
                        value={it.value}
                        onChange={(e) =>
                          updateSlide(activeIndex, (s) => {
                            s.chart.items[idx].value = Number(e.target.value || 0);
                            return s;
                          })
                        }
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      updateSlide(activeIndex, (s) => {
                        s.chart.items.push({ label: 'Yangi', value: 25 });
                        return s;
                      })
                    }
                  >
                    + Ustun / Qator qo‘shish
                  </button>
                </div>
              )}

              {/* Comparison Editor */}
              {currentSlide.layout === 'comparison' && currentSlide.comparison && (
                <div className="form-group">
                  <label className="form-label">Chap ustun</label>
                  <input
                    className="input input-sm"
                    style={{ marginBottom: 4 }}
                    value={currentSlide.comparison.leftTitle}
                    onChange={(e) =>
                      updateSlide(activeIndex, (s) => {
                        s.comparison.leftTitle = e.target.value;
                        return s;
                      })
                    }
                  />
                  <textarea
                    className="input input-sm"
                    rows={3}
                    value={(currentSlide.comparison.leftItems || []).join('\n')}
                    onChange={(e) =>
                      updateSlide(activeIndex, (s) => {
                        s.comparison.leftItems = e.target.value.split('\n');
                        return s;
                      })
                    }
                  />
                  <label className="form-label" style={{ marginTop: 8 }}>O‘ng ustun</label>
                  <input
                    className="input input-sm"
                    style={{ marginBottom: 4 }}
                    value={currentSlide.comparison.rightTitle}
                    onChange={(e) =>
                      updateSlide(activeIndex, (s) => {
                        s.comparison.rightTitle = e.target.value;
                        return s;
                      })
                    }
                  />
                  <textarea
                    className="input input-sm"
                    rows={3}
                    value={(currentSlide.comparison.rightItems || []).join('\n')}
                    onChange={(e) =>
                      updateSlide(activeIndex, (s) => {
                        s.comparison.rightItems = e.target.value.split('\n');
                        return s;
                      })
                    }
                  />
                </div>
              )}

              {/* Timeline Editor */}
              {currentSlide.layout === 'timeline' && (
                <div className="form-group">
                  <label className="form-label">Bosqichlar</label>
                  {(currentSlide.timeline || []).map((t, idx) => (
                    <div key={idx} className="prs-ed-card">
                      <div className="prs-ed-row">
                        <input
                          className="input input-sm"
                          style={{ width: 92 }}
                          value={t.step}
                          onChange={(e) =>
                            updateSlide(activeIndex, (s) => {
                              s.timeline[idx].step = e.target.value;
                              return s;
                            })
                          }
                        />
                        <input
                          className="input input-sm"
                          value={t.title}
                          onChange={(e) =>
                            updateSlide(activeIndex, (s) => {
                              s.timeline[idx].title = e.target.value;
                              return s;
                            })
                          }
                        />
                      </div>
                      <input
                        className="input input-sm"
                        value={t.detail}
                        onChange={(e) =>
                          updateSlide(activeIndex, (s) => {
                            s.timeline[idx].detail = e.target.value;
                            return s;
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Cards Editor */}
              {currentSlide.layout === 'cards_grid' && (
                <div className="form-group">
                  <label className="form-label">Kartochkalar</label>
                  {(currentSlide.cards || []).map((c, idx) => (
                    <div key={idx} className="prs-ed-card">
                      <input
                        className="input input-sm"
                        value={c.title}
                        onChange={(e) =>
                          updateSlide(activeIndex, (s) => {
                            s.cards[idx].title = e.target.value;
                            return s;
                          })
                        }
                      />
                      <input
                        className="input input-sm"
                        value={c.body}
                        onChange={(e) =>
                          updateSlide(activeIndex, (s) => {
                            s.cards[idx].body = e.target.value;
                            return s;
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Quote Editor */}
              {currentSlide.layout === 'quote_highlight' && (
                <div className="form-group">
                  <label className="form-label">Iqtibos / Muhim ta’rif</label>
                  <textarea
                    className="input input-sm"
                    rows={3}
                    value={currentSlide.quote?.text || ''}
                    onChange={(e) =>
                      updateSlide(activeIndex, (s) => ({
                        ...s,
                        quote: { ...(s.quote || {}), text: e.target.value }
                      }))
                    }
                  />
                  <input
                    className="input input-sm"
                    style={{ marginTop: 6 }}
                    placeholder="Muallif / Manba"
                    value={currentSlide.quote?.author || ''}
                    onChange={(e) =>
                      updateSlide(activeIndex, (s) => ({
                        ...s,
                        quote: { ...(s.quote || {}), author: e.target.value }
                      }))
                    }
                  />
                </div>
              )}

              {/* Image Picker (for cover & image_split) */}
              {['title', 'image_split'].includes(currentSlide.layout) && (
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <ImageIcon size={14} /> Rasm
                  </label>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={13} /> Yuklash
                    </button>
                    {currentSlide.image_url && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => updateSlide(activeIndex, (s) => ({ ...s, image_url: '', image_caption: '' }))}
                      >
                        O‘chirish
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleLocalImageUpload}
                    />
                  </div>
                  {topicImages.length > 0 && (
                    <div className="prs-img-gallery">
                      {topicImages.slice(0, 6).map((im, i) => (
                        <button
                          key={i}
                          type="button"
                          className={`prs-img-opt ${currentSlide.image_url === im.url ? 'active' : ''}`}
                          onClick={() =>
                            updateSlide(activeIndex, (s) => ({
                              ...s,
                              image_url: im.url,
                              image_caption: im.caption || ''
                            }))
                          }
                          title={im.caption}
                        >
                          <img src={im.url} alt={im.caption} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Takeaway */}
              {currentSlide.layout !== 'title' && currentSlide.layout !== 'conclusion' && (
                <div className="form-group">
                  <label className="form-label">Pastki xulosa (Asosiy fikr)</label>
                  <input
                    type="text"
                    className="input input-sm"
                    value={currentSlide.takeaway || ''}
                    onChange={(e) => updateSlide(activeIndex, (s) => ({ ...s, takeaway: e.target.value }))}
                  />
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* Fullscreen Slideshow Modal */}
      {slideshowOpen && presentation && (
        <div className="prs-modal-overlay" onClick={() => setSlideshowOpen(false)}>
          <div className="prs-modal-stage" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="prs-modal-close"
              onClick={() => setSlideshowOpen(false)}
              title="Yopish (Esc)"
            >
              <X size={22} />
            </button>
            <div className="prs-modal-slide">
              <SlidePreview
                slide={presentation.slides[activeIndex]}
                index={activeIndex}
                total={presentation.slides.length}
                themeId={presentation.theme_id}
                presentation={presentation}
              />
            </div>
            <div className="prs-modal-controls">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                disabled={activeIndex === 0}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                {activeIndex + 1} / {presentation.slides.length}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveIndex((i) => Math.min(presentation.slides.length - 1, i + 1))}
                disabled={activeIndex >= presentation.slides.length - 1}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
