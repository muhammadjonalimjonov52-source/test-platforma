import { useEffect, useState, useRef, useCallback } from 'react';
import {
  PenTool,
  Sparkles,
  Download,
  Printer,
  Save,
  Trash2,
  Loader2,
  FileText,
  History,
  CheckCircle2,
  RotateCcw
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import {
  HANDWRITING_STYLES,
  PAPER_TYPES,
  INK_COLORS,
  DEFAULT_SAMPLE_TEXT,
  renderHandwrittenPages
} from '../utils/handwritingRenderer.js';

function sanitizeFileSlug(str) {
  return String(str || 'atrabotka')
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'atrabotka';
}

export default function HandwritingPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  // AI generator form
  const [subject, setSubject] = useState('Oliy matematika');
  const [topic, setTopic] = useState('');
  const [pageCount, setPageCount] = useState(1);
  const [language, setLanguage] = useState('uz_latin');
  const [studentName, setStudentName] = useState(user?.full_name || '');
  const [groupName, setGroupName] = useState('');
  const [extraInstructions, setExtraInstructions] = useState('');
  const [generating, setGenerating] = useState(false);
  const [lastProvider, setLastProvider] = useState('');

  // Handwriting studio state
  const [text, setText] = useState(DEFAULT_SAMPLE_TEXT);
  const [styleId, setStyleId] = useState('classic');
  const [paperType, setPaperType] = useState('grid');
  const [inkColor, setInkColor] = useState('blue');
  const [realism, setRealism] = useState(true);

  const [pages, setPages] = useState([]);
  const [rendering, setRendering] = useState(true);
  const [saving, setSaving] = useState(false);

  // Saved notes history
  const [notes, setNotes] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const renderSeqRef = useRef(0);

  const loadNotes = useCallback(async () => {
    try {
      const res = await api.get('/api/handwriting/notes');
      setNotes(res.notes || []);
    } catch {
      // ignore initial history load errors
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  useEffect(() => {
    let active = true;
    const seq = ++renderSeqRef.current;
    const timer = setTimeout(async () => {
      setRendering(true);
      try {
        const rendered = await renderHandwrittenPages({
          text,
          styleId,
          paperType,
          inkColor,
          realism
        });
        if (active && seq === renderSeqRef.current) {
          setPages(rendered);
        }
      } catch (err) {
        if (active) notify(`Chizishda xatolik: ${err.message}`, 'error');
      } finally {
        if (active && seq === renderSeqRef.current) {
          setRendering(false);
        }
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [text, styleId, paperType, inkColor, realism, notify]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const cleanTopic = topic.trim();
    if (cleanTopic.length < 3) {
      notify('Qoldirilgan dars mavzusini kiriting (kamida 3 ta belgi)', 'error');
      return;
    }
    setGenerating(true);
    try {
      const res = await api.post('/api/handwriting/generate', {
        subject: subject.trim(),
        topic: cleanTopic,
        page_count: pageCount,
        language,
        student_name: studentName.trim(),
        group_name: groupName.trim(),
        extra_instructions: extraInstructions.trim(),
        style_id: styleId,
        paper_type: paperType,
        ink_color: inkColor
      });
      if (res?.note?.content) {
        setText(res.note.content);
        setLastProvider(res.provider_used || '');
        setNotes((prev) => [res.note, ...prev.filter((n) => n.id !== res.note.id)]);
        notify("AI konspekt tayyorlandi va qo'l yozmaga o'tkazildi!", 'success');
      }
    } catch (err) {
      notify(err.message || "AI bilan yaratishda xatolik yuz berdi", 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveManual = async () => {
    if (!text.trim()) {
      notify("Saqlash uchun matn bo'sh bo'lmasligi kerak", 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/api/handwriting/notes', {
        subject: subject.trim(),
        topic: topic.trim() || "Qo'l yozma konspekt",
        content: text,
        style_id: styleId,
        paper_type: paperType,
        ink_color: inkColor
      });
      if (res?.note) {
        setNotes((prev) => [res.note, ...prev.filter((n) => n.id !== res.note.id)]);
        notify('Konspekt tarixga saqlandi!', 'success');
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await api.delete(`/api/handwriting/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      notify("Konspekt o'chirildi", 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleLoadNote = (note) => {
    setSubject(note.subject || '');
    setTopic(note.topic || '');
    setText(note.content || '');
    setStyleId(note.style_id || 'classic');
    setPaperType(note.paper_type || 'grid');
    setInkColor(note.ink_color || 'blue');
    setShowHistory(false);
    notify("Konspekt muharrirga yuklandi", 'success');
  };

  const downloadSinglePage = (page) => {
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `${sanitizeFileSlug(topic || subject)}-bet-${page.pageNumber}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadAllPages = () => {
    if (pages.length === 0) return;
    pages.forEach((p, idx) => {
      setTimeout(() => downloadSinglePage(p), idx * 280);
    });
    notify(`${pages.length} ta bet yuklab olinmoqda...`, 'success');
  };

  const handlePrintPdf = () => {
    document.body.classList.add('hw-printing-active');
    const cleanup = () => {
      document.body.classList.remove('hw-printing-active');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 2500);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="hw-page-root">
      <div className="page-header no-print">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PenTool size={26} color="#4f46e5" />
            <span>Qo'l yozma AI (Atrabotka)</span>
          </h1>
          <p>
            Qoldirilgan dars mavzusini AI yordamida konspekt qilib, 5 xil haqiqiy qo'l yozma
            usulida katakli/chiziqli daftarga tayyorlang va PDF yoki PNG sifatida yuklab oling
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => setShowHistory((v) => !v)}
        >
          <History size={16} />
          <span>Saqlanganlar ({notes.length})</span>
        </button>
      </div>

      {showHistory && (
        <div className="card no-print" style={{ marginBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12
            }}
          >
            <h3 style={{ margin: 0, fontSize: 15.5 }}>Saqlangan atrabotkalarim</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowHistory(false)}
            >
              Yopish
            </button>
          </div>
          {notes.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
              Hozircha saqlangan konspektlar yo'q. Mavzu kiritib «AI bilan atrabotka yaratish»
              tugmasini bosing.
            </p>
          ) : (
            <div className="hw-history-list">
              {notes.map((n) => (
                <div key={n.id} className="hw-history-item">
                  <button
                    type="button"
                    className="hw-history-open"
                    onClick={() => handleLoadNote(n)}
                  >
                    <FileText size={16} color="#4f46e5" />
                    <div>
                      <strong>{n.topic || "Qo'l yozma"}</strong>
                      <span>
                        {n.subject ? `${n.subject} · ` : ''}
                        {new Date(
                          String(n.created_at || '').includes('T')
                            ? n.created_at
                            : `${String(n.created_at || '').replace(' ', 'T')}Z`
                        ).toLocaleDateString('uz-UZ')}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title="O'chirish"
                    onClick={() => handleDeleteNote(n.id)}
                  >
                    <Trash2 size={16} color="#dc2626" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="hw-studio-layout no-print">
        {/* Left Controls */}
        <section className="hw-controls-col">
          {/* AI Generator */}
          <div className="card hw-card">
            <div className="hw-section-title">
              <Sparkles size={18} color="#4f46e5" />
              <span>AI bilan atrabotka yaratish</span>
            </div>

            <form onSubmit={handleGenerate}>
              <div className="hw-form-row">
                <div className="form-group">
                  <label htmlFor="hw-subject">Fan nomi</label>
                  <input
                    id="hw-subject"
                    type="text"
                    className="input"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Masalan: Oliy matematika"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="hw-lang">Alifbo / Til</label>
                  <select
                    id="hw-lang"
                    className="input"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option value="uz_latin">O'zbek (Lotin)</option>
                    <option value="uz_cyrillic">O'zbek (Kirill)</option>
                    <option value="ru">Rus tili</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="hw-topic">Qoldirilgan dars mavzusi *</label>
                <input
                  id="hw-topic"
                  type="text"
                  className="input"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Masalan: Ehtimollar nazariyasiga kirish va klassik ta'rif"
                  required
                />
              </div>

              <div className="hw-form-row">
                <div className="form-group">
                  <label htmlFor="hw-pages">Taxminiy hajm</label>
                  <select
                    id="hw-pages"
                    className="input"
                    value={pageCount}
                    onChange={(e) => setPageCount(Number(e.target.value))}
                  >
                    <option value={1}>1 bet (qisqa)</option>
                    <option value={2}>2 bet (o'rtacha)</option>
                    <option value={3}>3 bet (batafsil)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="hw-group">Guruh (ixtiyoriy)</label>
                  <input
                    id="hw-group"
                    type="text"
                    className="input"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Masalan: 214-guruh"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="hw-student">Talaba F.I.Sh. (ixtiyoriy)</label>
                <input
                  id="hw-student"
                  type="text"
                  className="input"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Ism Familiya"
                />
              </div>

              <div className="form-group">
                <label htmlFor="hw-extra">Qo'shimcha ko'rsatma (ixtiyoriy)</label>
                <input
                  id="hw-extra"
                  type="text"
                  className="input"
                  value={extraInstructions}
                  onChange={(e) => setExtraInstructions(e.target.value)}
                  placeholder="Masalan: 2 ta misol va formulalar ham bo'lsin"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={generating}
              >
                {generating ? (
                  <>
                    <Loader2 size={17} className="spin" />
                    <span>AI konspekt yozmoqda...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    <span>AI bilan atrabotka yaratish</span>
                  </>
                )}
              </button>

              {lastProvider && (
                <div className="hw-provider-note">
                  <CheckCircle2 size={14} />
                  <span>
                    {lastProvider === 'template'
                      ? 'Shablon asosida yaratildi (AI kaliti vaqtincha band)'
                      : `Google Gemini (${lastProvider}) orqali yaratildi`}
                  </span>
                </div>
              )}
            </form>
          </div>

          {/* 5 Handwriting Styles */}
          <div className="card hw-card">
            <div className="hw-section-title">
              <PenTool size={18} color="#4f46e5" />
              <span>Qo'l yozma usulini tanlang (5 xil)</span>
            </div>

            <div className="hw-style-grid">
              {HANDWRITING_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={`hw-style-card ${styleId === st.id ? 'active' : ''}`}
                  onClick={() => setStyleId(st.id)}
                >
                  <div
                    className="hw-style-sample"
                    style={{
                      fontFamily: st.fontFamily,
                      fontWeight: st.fontWeight,
                      color: INK_COLORS.find((c) => c.id === inkColor)?.hex || '#1b3b7a'
                    }}
                  >
                    Ehtimollik nazariyasi
                  </div>
                  <div className="hw-style-meta">
                    <strong>{st.name}</strong>
                    <span>{st.desc}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Paper Type */}
            <div className="hw-sub-label">Qog'oz turi</div>
            <div className="hw-chip-row">
              {PAPER_TYPES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`hw-paper-chip ${paperType === p.id ? 'active' : ''}`}
                  onClick={() => setPaperType(p.id)}
                >
                  <span
                    className="hw-paper-swatch"
                    style={{ background: p.swatch }}
                  />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            {/* Ink Color */}
            <div className="hw-sub-label">Ruchka rangi</div>
            <div className="hw-chip-row">
              {INK_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`hw-ink-chip ${inkColor === c.id ? 'active' : ''}`}
                  onClick={() => setInkColor(c.id)}
                >
                  <span className="hw-ink-dot" style={{ background: c.hex }} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>

            <label className="hw-realism-toggle">
              <input
                type="checkbox"
                checked={realism}
                onChange={(e) => setRealism(e.target.checked)}
              />
              <div>
                <strong>Tabiiy daftar effekti</strong>
                <span>Qog'oz soyasi, yengil donadorlik va ruchka bosimi o'zgarishi</span>
              </div>
            </label>
          </div>

          {/* Live Text Editor */}
          <div className="card hw-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 10
              }}
            >
              <div className="hw-section-title" style={{ marginBottom: 0 }}>
                <FileText size={18} color="#4f46e5" />
                <span>Matnni tahrirlash ({wordCount} so'z)</span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  title="Namuna matnni qaytarish"
                  onClick={() => setText(DEFAULT_SAMPLE_TEXT)}
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleSaveManual}
                  disabled={saving}
                >
                  <Save size={14} />
                  <span>{saving ? '...' : 'Saqlash'}</span>
                </button>
              </div>
            </div>
            <textarea
              className="input hw-text-editor"
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Bu yerga o'z matningizni yozishingiz yoki AI konspektni tahrirlashingiz mumkin..."
            />
          </div>
        </section>

        {/* Right Live Notebook Preview */}
        <section className="hw-preview-col">
          <div className="hw-preview-toolbar card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="badge badge-primary">
                {pages.length} ta bet
              </span>
              {rendering && (
                <span className="hw-rendering-label">
                  <Loader2 size={14} className="spin" /> Chizilmoqda...
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={downloadAllPages}
                disabled={pages.length === 0 || rendering}
              >
                <Download size={15} />
                <span>Barchasi (PNG)</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handlePrintPdf}
                disabled={pages.length === 0 || rendering}
              >
                <Printer size={15} />
                <span>PDF / Chop etish</span>
              </button>
            </div>
          </div>

          <div className="hw-pages-stack">
            {pages.map((p) => (
              <div key={p.pageNumber} className="hw-page-card">
                <img
                  src={p.dataUrl}
                  alt={`Qo'l yozma ${p.pageNumber}-bet`}
                  className="hw-page-img"
                />
                <div className="hw-page-bar">
                  <span>{p.pageNumber}-bet</span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => downloadSinglePage(p)}
                  >
                    <Download size={14} />
                    <span>PNG yuklash</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Dedicated clean A4 portrait print container */}
      <div className="hw-print-only">
        {pages.map((p) => (
          <div key={`print-${p.pageNumber}`} className="hw-print-sheet">
            <img src={p.dataUrl} alt={`Print ${p.pageNumber}-bet`} />
          </div>
        ))}
      </div>
    </div>
  );
}
