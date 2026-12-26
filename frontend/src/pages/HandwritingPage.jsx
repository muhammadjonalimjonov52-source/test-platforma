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
  Upload,
  Globe,
  ExternalLink,
  BookOpen,
  Layers,
  Sigma
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import {
  HANDWRITING_STYLES,
  FONT_SCALES,
  PAPER_TYPES,
  INK_COLORS,
  SAMPLE_PRESETS,
  DEFAULT_SAMPLE_TEXT,
  renderHandwrittenPages
} from '../utils/handwritingRenderer.js';
import { exportPagesToPdf } from '../utils/pdfExporter.js';

const PAGE_QUICK_PICKS = [1, 3, 5, 10, 15, 20];

const WORK_TYPES = [
  { id: 'atrabotka', label: 'Atrabotka', desc: 'Dars konspekti' },
  { id: 'mustaqil', label: 'Mustaqil ish', desc: 'Reja + boblar + xulosa' },
  { id: 'amaliy', label: 'Amaliy ish', desc: 'Misol, formula & chizma' },
  { id: 'esse', label: 'Esse', desc: 'Ravon akademik insho' }
];

const QUICK_INSERTS = [
  { label: '+ Kasr', snippet: ' \\frac{a}{b} ' },
  { label: '+ Ildiz', snippet: ' \\sqrt{x^2 + 1} ' },
  { label: '+ Doira raqam', snippet: '\n[CIRCLE:1] ' },
  {
    label: '+ Grafik',
    snippet:
      '\n[CHIZMA]{"type":"graph","title":"y = x^2 - 2x - 3","fn":"x^2 - 2*x - 3","xMin":-3,"xMax":5,"yMin":-5,"yMax":6,"points":[{"x":1,"y":-4,"label":"A(1;-4)"}]}[/CHIZMA]\n'
  },
  {
    label: '+ Uchburchak',
    snippet:
      '\n[CHIZMA]{"type":"triangle","title":"Uchburchak ABC","variant":"right","vertices":["A","B","C"],"sides":["a=6","c=10","b=8"],"rightAngle":true}[/CHIZMA]\n'
  },
  {
    label: '+ Sxema',
    snippet:
      '\n[CHIZMA]{"type":"scheme","title":"Jarayon sxemasi","nodes":["Sabab","Jarayon","Natija"]}[/CHIZMA]\n'
  }
];

function sanitizeFileSlug(str) {
  return (
    String(str || 'atrabotka')
      .toLowerCase()
      .replace(/[^a-z0-9а-яё]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'atrabotka'
  );
}

export default function HandwritingPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  // Mode: 'ai' | 'file'
  const [inputMode, setInputMode] = useState('ai');

  // Shared metadata & AI generator form
  const [workType, setWorkType] = useState('amaliy');
  const [subject, setSubject] = useState('Matematika');
  const [topic, setTopic] = useState('');
  const [pageCount, setPageCount] = useState(2);
  const [language, setLanguage] = useState('uz_latin');
  const [studentName, setStudentName] = useState(user?.full_name || '');
  const [groupName, setGroupName] = useState('');
  const [extraInstructions, setExtraInstructions] = useState('');
  const [useWebSearch, setUseWebSearch] = useState(true);
  const [includeDiagrams, setIncludeDiagrams] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [lastProvider, setLastProvider] = useState('');
  const [webSources, setWebSources] = useState([]);

  // File upload mode state
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileMode, setFileMode] = useState('exact'); // 'exact' | 'ai_adapt'
  const [importingFile, setImportingFile] = useState(false);
  const fileInputRef = useRef(null);

  // Handwriting studio state
  const [text, setText] = useState(DEFAULT_SAMPLE_TEXT);
  const [styleId, setStyleId] = useState('copybook');
  const [paperType, setPaperType] = useState('grid');
  const [inkColor, setInkColor] = useState('blue');
  const [fontScale, setFontScale] = useState('normal');
  const [realism, setRealism] = useState(true);

  const [pages, setPages] = useState([]);
  const [rendering, setRendering] = useState(true);
  const [renderProgress, setRenderProgress] = useState({ done: 0, total: 0 });
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'single'
  const [activePage, setActivePage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  // Saved notes history
  const [notes, setNotes] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const renderSeqRef = useRef(0);
  const previewTopRef = useRef(null);

  const loadNotes = useCallback(async () => {
    try {
      const res = await api.get('/api/handwriting/notes');
      setNotes(res.notes || []);
    } catch {
      // ignore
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
      setRenderProgress({ done: 0, total: 0 });
      try {
        const rendered = await renderHandwrittenPages({
          text,
          styleId,
          paperType,
          inkColor,
          fontScale,
          realism,
          onProgress: (done, total) => {
            if (active && seq === renderSeqRef.current) {
              setRenderProgress({ done, total });
            }
          }
        });
        if (active && seq === renderSeqRef.current) {
          setPages(rendered);
          setActivePage((prev) => Math.min(prev, Math.max(1, rendered.length)));
        }
      } catch (err) {
        if (active) notify(`Chizishda xatolik: ${err.message}`, 'error');
      } finally {
        if (active && seq === renderSeqRef.current) {
          setRendering(false);
        }
      }
    }, 240);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [text, styleId, paperType, inkColor, fontScale, realism, notify]);

  const scrollToPreview = () => {
    setActivePage(1);
    setTimeout(() => {
      previewTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const handleWorkTypeSelect = (id) => {
    setWorkType(id);
    if (id === 'amaliy') {
      setIncludeDiagrams(true);
    }
  };

  const handlePageCountChange = (val) => {
    if (val === '') {
      setPageCount('');
      return;
    }
    const n = Math.floor(Number(val));
    if (Number.isFinite(n)) {
      setPageCount(Math.max(1, Math.min(30, n)));
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    const cleanTopic = topic.trim();
    if (cleanTopic.length < 3) {
      notify('Mavzuni kiriting (kamida 3 ta belgi)', 'error');
      return;
    }
    const targetPages = Math.max(1, Math.min(30, Number(pageCount) || 1));
    setPageCount(targetPages);
    setGenerating(true);
    setWebSources([]);

    try {
      const res = await api.post('/api/handwriting/generate', {
        subject: subject.trim(),
        topic: cleanTopic,
        page_count: targetPages,
        work_type: workType,
        include_diagrams: includeDiagrams,
        language,
        student_name: studentName.trim(),
        group_name: groupName.trim(),
        extra_instructions: extraInstructions.trim(),
        use_web_search: useWebSearch,
        style_id: styleId,
        paper_type: paperType,
        ink_color: inkColor
      });
      if (res?.note?.content) {
        setText(res.note.content);
        setLastProvider(res.provider_used || '');
        setWebSources(Array.isArray(res.sources) ? res.sources : []);
        setNotes((prev) => [res.note, ...prev.filter((n) => n.id !== res.note.id)]);
        if (targetPages > 4) setViewMode('single');
        scrollToPreview();
        const label = WORK_TYPES.find((w) => w.id === workType)?.label || 'Ish';
        notify(`${label} tayyorlandi (~${targetPages} bet) va qo'l yozmaga o'tkazildi!`, 'success');
      }
    } catch (err) {
      notify(err.message || "AI bilan yaratishda xatolik yuz berdi", 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleImportFile = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      notify('Iltimos, avval PDF, DOCX, DOC yoki TXT fayl tanlang', 'error');
      return;
    }
    const targetPages = Math.max(1, Math.min(30, Number(pageCount) || 5));
    setImportingFile(true);
    setWebSources([]);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('mode', fileMode);
      formData.append('work_type', workType);
      formData.append('include_diagrams', includeDiagrams ? '1' : '0');
      formData.append('page_count', String(targetPages));
      formData.append('subject', subject.trim());
      formData.append('topic', topic.trim());
      formData.append('student_name', studentName.trim());
      formData.append('group_name', groupName.trim());
      formData.append('language', language);
      formData.append('style_id', styleId);
      formData.append('paper_type', paperType);
      formData.append('ink_color', inkColor);

      const res = await api.upload('/api/handwriting/import-file', formData);
      if (res?.note?.content) {
        setText(res.note.content);
        if (!topic.trim() && res.note.topic) setTopic(res.note.topic);
        setLastProvider(res.provider_used || 'file_exact');
        setNotes((prev) => [res.note, ...prev.filter((n) => n.id !== res.note.id)]);
        if (res.note.content.length > 3500) setViewMode('single');
        scrollToPreview();
        notify(
          `«${res.filename}» (${res.extracted_chars} belgi) qo'l yozma daftarga o'tkazildi!`,
          'success'
        );
      }
    } catch (err) {
      notify(err.message || "Faylni o'qishda xatolik yuz berdi", 'error');
    } finally {
      setImportingFile(false);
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
        topic: topic.trim() || "Qo'l yozma ish",
        content: text,
        style_id: styleId,
        paper_type: paperType,
        ink_color: inkColor
      });
      if (res?.note) {
        setNotes((prev) => [res.note, ...prev.filter((n) => n.id !== res.note.id)]);
        notify('Ish tarixga saqlandi!', 'success');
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
      notify("Yozuv o'chirildi", 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleLoadNote = (note) => {
    setSubject(note.subject || '');
    setTopic(note.topic || '');
    setText(note.content || '');
    setStyleId(note.style_id || 'copybook');
    setPaperType(note.paper_type || 'grid');
    setInkColor(note.ink_color || 'blue');
    setShowHistory(false);
    scrollToPreview();
    notify('Muharrirga yuklandi', 'success');
  };

  const insertSnippet = (snippet) => {
    setText((prev) => `${prev}${snippet}`);
  };

  const downloadSinglePage = (page) => {
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `${sanitizeFileSlug(topic || subject)}-bet-${page.pageNumber}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadAllPages = () => {
    if (pages.length === 0) return;
    pages.forEach((p, idx) => {
      setTimeout(() => downloadSinglePage(p), idx * 240);
    });
    notify(`${pages.length} ta bet rasm sifatida yuklab olinmoqda...`, 'success');
  };

  const handleDownloadPdf = () => {
    if (pages.length === 0) return;
    setExportingPdf(true);
    try {
      const slug = sanitizeFileSlug(topic || subject || workType);
      exportPagesToPdf(pages, `${slug}-${pages.length}-bet.pdf`);
      notify(`PDF tayyor (${pages.length} bet): ${slug}-${pages.length}-bet.pdf`, 'success');
    } catch (err) {
      notify(`PDF yaratishda xatolik: ${err.message}`, 'error');
    } finally {
      setExportingPdf(false);
    }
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
  const visiblePages =
    viewMode === 'single' && pages.length > 0
      ? [pages[Math.min(activePage - 1, pages.length - 1)]]
      : pages;

  return (
    <div className="hw-page-root">
      <div className="page-header no-print">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PenTool size={26} color="#4f46e5" />
            <span>Qo'l yozma AI (Atrabotka · Amaliy · Mustaqil ish)</span>
          </h1>
          <p>
            6 xil haqiqiy qo'l yozma usuli, matematik formulalar (kasr, ildiz, daraja), qo'lda
            chizilgan grafik/chizmalar, 1–30 bet AI yozuvi va PDF/Word fayl konvertatsiyasi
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
            <h3 style={{ margin: 0, fontSize: 15.5 }}>Saqlangan ishlarim</h3>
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
              Hozircha saqlangan ishlar yo'q.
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
          <div className="card hw-card">
            <div className="hw-mode-tabs">
              <button
                type="button"
                className={`hw-mode-tab ${inputMode === 'ai' ? 'active' : ''}`}
                onClick={() => setInputMode('ai')}
              >
                <Sparkles size={15} />
                <span>AI mavzu bo'yicha</span>
              </button>
              <button
                type="button"
                className={`hw-mode-tab ${inputMode === 'file' ? 'active' : ''}`}
                onClick={() => setInputMode('file')}
              >
                <Upload size={15} />
                <span>PDF / Word fayldan</span>
              </button>
            </div>

            {/* Work Type Selector (shared across AI & AI-adapt) */}
            <div className="form-group">
              <label>Ish turi</label>
              <div className="hw-worktype-grid">
                {WORK_TYPES.map((wt) => (
                  <button
                    key={wt.id}
                    type="button"
                    className={`hw-worktype-btn ${workType === wt.id ? 'active' : ''}`}
                    onClick={() => handleWorkTypeSelect(wt.id)}
                  >
                    <strong>{wt.label}</strong>
                    <span>{wt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {inputMode === 'ai' ? (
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
                      placeholder="Matematika, Tarix, Falsafa..."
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
                  <label htmlFor="hw-topic">Mavzu nomi *</label>
                  <input
                    id="hw-topic"
                    type="text"
                    className="input"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={
                      workType === 'amaliy'
                        ? 'Masalan: Kvadrat tenglamalar va parabola grafigi'
                        : workType === 'mustaqil'
                          ? "Masalan: IX–XII asrlarda madaniy Uyg'onish"
                          : 'Qoldirilgan dars mavzusi'
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="hw-page-input">Nechta bet yozilsin? (1–30 bet)</label>
                  <div className="hw-pages-picker">
                    <input
                      id="hw-page-input"
                      type="number"
                      min={1}
                      max={30}
                      className="input hw-pages-num"
                      value={pageCount}
                      onChange={(e) => handlePageCountChange(e.target.value)}
                    />
                    <div className="hw-pages-chips">
                      {PAGE_QUICK_PICKS.map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`hw-count-chip ${Number(pageCount) === n ? 'active' : ''}`}
                          onClick={() => setPageCount(n)}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="hw-form-row">
                  <div className="form-group">
                    <label htmlFor="hw-student">Talaba F.I.Sh.</label>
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
                    <label htmlFor="hw-group">Guruh</label>
                    <input
                      id="hw-group"
                      type="text"
                      className="input"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder="64-sa-ATT-24"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="hw-extra">Qo'shimcha ko'rsatma (ixtiyoriy)</label>
                  <input
                    id="hw-extra"
                    type="text"
                    className="input"
                    value={extraInstructions}
                    onChange={(e) => setExtraInstructions(e.target.value)}
                    placeholder="Masalan: 5 ta yechilgan misol va grafik bo'lsin"
                  />
                </div>

                <label className="hw-realism-toggle" style={{ marginTop: 0, marginBottom: 8 }}>
                  <input
                    type="checkbox"
                    checked={includeDiagrams}
                    onChange={(e) => setIncludeDiagrams(e.target.checked)}
                  />
                  <div>
                    <strong>
                      <Sigma size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                      Qo'lda chizilgan chizmalar va formulalar
                    </strong>
                    <span>Grafik, uchburchak, aylana, sxema va kasr/ildiz formulalarini qo'shadi</span>
                  </div>
                </label>

                <label className="hw-realism-toggle" style={{ marginTop: 0, marginBottom: 14 }}>
                  <input
                    type="checkbox"
                    checked={useWebSearch}
                    onChange={(e) => setUseWebSearch(e.target.checked)}
                  />
                  <div>
                    <strong>
                      <Globe size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                      Internet ma'lumotlaridan foydalanish
                    </strong>
                    <span>Wikipedia va tarmoqdagi manbalardan real faktlar yig'adi</span>
                  </div>
                </label>

                <button type="submit" className="btn btn-primary btn-block" disabled={generating}>
                  {generating ? (
                    <>
                      <Loader2 size={17} className="spin" />
                      <span>
                        AI yozmoqda ({Number(pageCount) || 1} bet — kuting)...
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={17} />
                      <span>
                        {WORK_TYPES.find((w) => w.id === workType)?.label} yaratish (
                        {Number(pageCount) || 1} bet)
                      </span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleImportFile}>
                <div
                  className={`hw-dropzone ${selectedFile ? 'has-file' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.doc,.txt"
                    style={{ display: 'none' }}
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                  <Upload size={26} color="#4f46e5" />
                  {selectedFile ? (
                    <>
                      <strong>{selectedFile.name}</strong>
                      <span>
                        {(selectedFile.size / 1024).toFixed(1)} KB — boshqa fayl tanlash uchun
                        bosing
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>PDF, DOCX, DOC yoki TXT fayl tanlang</strong>
                      <span>Maksimal hajmi 15 MB. Matn avtomatik qo'l yozmaga o'giriladi.</span>
                    </>
                  )}
                </div>

                <div className="hw-form-row" style={{ marginTop: 14 }}>
                  <div className="form-group">
                    <label htmlFor="hw-file-subject">Fan nomi</label>
                    <input
                      id="hw-file-subject"
                      type="text"
                      className="input"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Masalan: Tarix"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="hw-file-group">Guruh</label>
                    <input
                      id="hw-file-group"
                      type="text"
                      className="input"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder="64-sa-ATT-24"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="hw-file-student">Talaba F.I.Sh.</label>
                  <input
                    id="hw-file-student"
                    type="text"
                    className="input"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Ism Familiya"
                  />
                </div>

                <div className="form-group">
                  <label>Konvertatsiya rejimi</label>
                  <div className="hw-chip-row">
                    <button
                      type="button"
                      className={`hw-paper-chip ${fileMode === 'exact' ? 'active' : ''}`}
                      onClick={() => setFileMode('exact')}
                    >
                      <BookOpen size={14} />
                      <span>Aynan fayl matnini ko'chirish</span>
                    </button>
                    <button
                      type="button"
                      className={`hw-paper-chip ${fileMode === 'ai_adapt' ? 'active' : ''}`}
                      onClick={() => setFileMode('ai_adapt')}
                    >
                      <Sparkles size={14} />
                      <span>AI orqali kerakli betga moslash</span>
                    </button>
                  </div>
                </div>

                {fileMode === 'ai_adapt' && (
                  <div className="form-group">
                    <label htmlFor="hw-adapt-pages">Nechta betga moslansin? (1–30)</label>
                    <div className="hw-pages-picker">
                      <input
                        id="hw-adapt-pages"
                        type="number"
                        min={1}
                        max={30}
                        className="input hw-pages-num"
                        value={pageCount}
                        onChange={(e) => handlePageCountChange(e.target.value)}
                      />
                      <div className="hw-pages-chips">
                        {PAGE_QUICK_PICKS.map((n) => (
                          <button
                            key={n}
                            type="button"
                            className={`hw-count-chip ${Number(pageCount) === n ? 'active' : ''}`}
                            onClick={() => setPageCount(n)}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={importingFile || !selectedFile}
                >
                  {importingFile ? (
                    <>
                      <Loader2 size={17} className="spin" />
                      <span>Fayl o'qilib qo'l yozmaga o'girilmoqda...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      <span>Faylni qo'l yozmaga o'tkazish</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {lastProvider && (
              <div className="hw-provider-note">
                <CheckCircle2 size={14} />
                <span>
                  {lastProvider === 'template'
                    ? 'Offline shablon asosida yaratildi'
                    : lastProvider === 'file_exact'
                      ? 'Yuklangan fayl matni to‘liq ko‘chirildi'
                      : `Google Gemini (${lastProvider}) orqali yaratildi`}
                </span>
              </div>
            )}

            {webSources.length > 0 && (
              <div className="hw-sources-box">
                <div className="hw-sources-title">
                  <Globe size={13} />
                  <span>Foydalanilgan internet manbalari ({webSources.length}):</span>
                </div>
                <div className="hw-sources-list">
                  {webSources.map((s, idx) => (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hw-source-chip"
                    >
                      <span>{s.title}</span>
                      <ExternalLink size={11} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 6 Handwriting Styles */}
          <div className="card hw-card">
            <div className="hw-section-title">
              <PenTool size={18} color="#4f46e5" />
              <span>Qo'l yozma usulini tanlang (6 xil)</span>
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
                      fontStyle: st.fontStyle || 'normal',
                      fontWeight: st.fontWeight,
                      fontSize: st.id === 'copybook' || st.id === 'calligraphy' ? 19 : 23,
                      color: INK_COLORS.find((c) => c.id === inkColor)?.hex || '#193572'
                    }}
                  >
                    Islom moliyasi · Ehtimollik
                  </div>
                  <div className="hw-style-meta">
                    <strong>{st.name}</strong>
                    <span>{st.desc}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="hw-sub-label">Harf kattaligi</div>
            <div className="hw-chip-row">
              {FONT_SCALES.map((fs) => (
                <button
                  key={fs.id}
                  type="button"
                  className={`hw-paper-chip ${fontScale === fs.id ? 'active' : ''}`}
                  onClick={() => setFontScale(fs.id)}
                >
                  <span>{fs.label}</span>
                </button>
              ))}
            </div>

            <div className="hw-sub-label">Qog'oz turi</div>
            <div className="hw-chip-row">
              {PAPER_TYPES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`hw-paper-chip ${paperType === p.id ? 'active' : ''}`}
                  onClick={() => setPaperType(p.id)}
                >
                  <span className="hw-paper-swatch" style={{ background: p.swatch }} />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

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
                <span>Ruchka siyohining kataklarga singishi, orqa bet soyasi va tabiiy og'ish</span>
              </div>
            </label>
          </div>

          {/* Live Text Editor + Formula & Sketch Quick-Inserts */}
          <div className="card hw-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 8
              }}
            >
              <div className="hw-section-title" style={{ marginBottom: 0 }}>
                <FileText size={18} color="#4f46e5" />
                <span>Matn ({wordCount} so'z)</span>
              </div>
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

            <div className="hw-insert-bar">
              <button
                type="button"
                className="hw-mini-chip"
                onClick={() => setText(SAMPLE_PRESETS.amaliy)}
              >
                Namuna: Amaliy (Math)
              </button>
              <button
                type="button"
                className="hw-mini-chip"
                onClick={() => setText(SAMPLE_PRESETS.mustaqil)}
              >
                Namuna: Mustaqil ish
              </button>
              <button
                type="button"
                className="hw-mini-chip"
                onClick={() => setText(SAMPLE_PRESETS.atrabotka)}
              >
                Namuna: Konspekt
              </button>
            </div>

            <div className="hw-insert-bar" style={{ marginTop: 6, marginBottom: 10 }}>
              {QUICK_INSERTS.map((qi) => (
                <button
                  key={qi.label}
                  type="button"
                  className="hw-mini-chip accent"
                  onClick={() => insertSnippet(qi.snippet)}
                >
                  {qi.label}
                </button>
              ))}
            </div>

            <textarea
              className="input hw-text-editor"
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Bu yerga matn, \\frac{a}{b}, \\sqrt{x}, x^2, [CIRCLE:1] yoki [CHIZMA]{...}[/CHIZMA] kiritishingiz mumkin..."
            />
          </div>
        </section>

        {/* Right Live Notebook Preview */}
        <section className="hw-preview-col" ref={previewTopRef}>
          <div className="hw-preview-toolbar card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-primary">
                <Layers size={13} style={{ marginRight: 4 }} />
                {pages.length} ta bet
              </span>
              {rendering && (
                <span className="hw-rendering-label">
                  <Loader2 size={14} className="spin" />
                  {renderProgress.total > 0
                    ? `Chizilmoqda: ${renderProgress.done} / ${renderProgress.total} bet...`
                    : 'Chizilmoqda...'}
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
                <span>Rasm (JPG)</span>
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handlePrintPdf}
                disabled={pages.length === 0 || rendering}
              >
                <Printer size={15} />
                <span>Chop etish</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleDownloadPdf}
                disabled={pages.length === 0 || rendering || exportingPdf}
              >
                <Download size={15} />
                <span>{exportingPdf ? 'Tayyorlanmoqda...' : 'PDF yuklab olish'}</span>
              </button>
            </div>
          </div>

          {pages.length > 3 && (
            <div className="hw-page-jump-bar card">
              <div className="hw-jump-pills">
                {pages.map((p) => (
                  <button
                    key={`jump-${p.pageNumber}`}
                    type="button"
                    className={`hw-count-chip ${
                      viewMode === 'single' && activePage === p.pageNumber ? 'active' : ''
                    }`}
                    onClick={() => {
                      setViewMode('single');
                      setActivePage(p.pageNumber);
                    }}
                  >
                    {p.pageNumber}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setViewMode((m) => (m === 'all' ? 'single' : 'all'))}
              >
                {viewMode === 'all' ? '1 betdan ko‘rish' : 'Barcha betlar'}
              </button>
            </div>
          )}

          <div className="hw-pages-stack">
            {visiblePages.map((p) => (
              <div key={p.pageNumber} className="hw-page-card">
                <img
                  src={p.dataUrl}
                  alt={`Qo'l yozma ${p.pageNumber}-bet`}
                  className="hw-page-img"
                />
                <div className="hw-page-bar">
                  <span>
                    {p.pageNumber} / {pages.length}-bet
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => downloadSinglePage(p)}
                  >
                    <Download size={14} />
                    <span>Rasm yuklash</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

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
