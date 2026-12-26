import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FileUp,
  Code2,
  PenLine,
  Save,
  ArrowLeft,
  AlertTriangle,
  Sparkles,
  FileText,
  ChevronDown,
  ChevronUp,
  ShieldCheck
} from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';
import QuestionEditorList, { createEmptyQuestion } from '../components/QuestionEditorList.jsx';

const SAMPLE_JSON = `{
  "title": "JavaScript Asoslari Testi",
  "description": "JSON kodi orqali avtomatik yuklangan savollar to'plami",
  "category": "JavaScript",
  "time_limit_minutes": 20,
  "pass_percentage": 60,
  "questions": [
    {
      "question": "Massivning oxiriga yangi element qo'shish metodi qaysi?",
      "code": "const arr = [1, 2];\\narr.???(3);",
      "options": ["push()", "pop()", "shift()", "slice()"],
      "answer": "A",
      "explanation": "push() metodi massiv oxiriga yangi element qo'shadi.",
      "points": 1
    },
    {
      "question": "Qaysi kalit so'z bilan o'zgarmas (qayta tayinlanmaydigan) o'zgaruvchi e'lon qilinadi?",
      "options": ["var", "let", "const", "static"],
      "correct": 2,
      "explanation": "const orqali e'lon qilingan o'zgaruvchiga qayta qiymat berib bo'lmaydi."
    }
  ]
}`;

const SAMPLE_JS = `const questions = [
  {
    question: "React-da holat (state) yaratish uchun qaysi hook ishlatiladi?",
    options: ["useEffect", "useState", "useMemo", "useRef"],
    answer: "B",
    explanation: "useState komponent ichida lokal state saqlash uchun ishlatiladi."
  },
  {
    question: "Node.js da HTTP server yaratish uchun qaysi mashhur kutubxona ishlatiladi?",
    options: [
      { label: "A", text: "Express", is_correct: true },
      { label: "B", text: "Pandas", is_correct: false },
      { label: "C", text: "Django", is_correct: false },
      { label: "D", text: "Laravel", is_correct: false }
    ]
  }
];`;

const SAMPLE_TEXT = `1. O'zbekiston Respublikasining poytaxti qaysi shahar?
A) Samarqand
B) Buxoro
C) Toshkent
D) Xiva
Javob: C
Izoh: Toshkent 1930-yildan beri poytaxt hisoblanadi.

2. HTML nima uchun ishlatiladi?
A) Ma'lumotlar bazasini boshqarish
*B) Veb-sahifa tuzilmasini yaratish
C) Rasmlarni tahrirlash
D) Server xavfsizligini ta'minlash

3. CSS qisqartmasi nimani anglatadi?
A) Computer Style Sheets
B) Cascading Style Sheets
C) Creative System Styles
D) Color Sheet Syntax
Javob: B`;

export default function TestBuilderPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('pdf');
  const [sourceType, setSourceType] = useState('manual');

  const [meta, setMeta] = useState({
    title: '',
    description: '',
    category: 'Dasturlash',
    time_limit_minutes: 30,
    pass_percentage: 60,
    is_published: true,
    prevent_copy: true,
    screenshot_protection: true,
    camera_proctoring: true,
    max_tab_switches: 3
  });

  const [questions, setQuestions] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [error, setError] = useState('');

  // PDF state
  const [dragActive, setDragActive] = useState(false);
  const [pdfParsing, setPdfParsing] = useState(false);
  const [pdfInfo, setPdfInfo] = useState(null);
  const [showRawText, setShowRawText] = useState(false);
  const [appendMode, setAppendMode] = useState(false);

  // Code state
  const [codeInput, setCodeInput] = useState('');
  const [codeFormat, setCodeFormat] = useState('auto');
  const [codeParsing, setCodeParsing] = useState(false);
  const [aiSolving, setAiSolving] = useState(false);

  const handleAiSolveMissing = async () => {
    const pending = questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => (q.options || []).length >= 2 && !(q.options || []).some((o) => o.is_correct));
    if (pending.length === 0) {
      notify("Barcha variantli savollarda to'g'ri javob belgilangan", 'info');
      return;
    }
    setAiSolving(true);
    try {
      const res = await api.post('/api/tests/ai-solve-missing', {
        subject: meta.category || meta.title || 'Umumiy fan',
        questions: pending.map(({ q, idx }) => ({
          index: idx,
          question_text: q.question_text,
          options: q.options
        }))
      });
      const ansMap = new Map((res.answers || []).map((a) => [a.index, a]));
      if (ansMap.size === 0) {
        notify('AI javoblarni aniqlay olmadi, qayta urinib ko‘ring', 'warning');
        return;
      }
      setQuestions((prev) =>
        prev.map((q, idx) => {
          const hit = ansMap.get(idx);
          if (!hit) return q;
          return {
            ...q,
            explanation: q.explanation || hit.explanation || '',
            needsAnswerReview: false,
            options: (q.options || []).map((o) => ({
              ...o,
              is_correct: String(o.label || '').toUpperCase() === hit.answer
            }))
          };
        })
      );
      setWarnings((prev) => prev.filter((w) => !w.includes("to'g'ri javob aniqlanmadi")));
      notify(
        `${ansMap.size} ta savol uchun to‘g‘ri javob AI (${res.provider_used}) yordamida belgilandi! Saqlashdan oldin tekshirib chiqing.`,
        'success'
      );
    } catch (err) {
      notify(err.message || 'AI javob aniqlashda xatolik', 'error');
    } finally {
      setAiSolving(false);
    }
  };

  useEffect(() => {
    if (!isEditing) return;
    setLoading(true);
    api
      .get(`/api/tests/${id}/manage`)
      .then((res) => {
        const t = res.test;
        setMeta({
          title: t.title,
          description: t.description,
          category: t.category,
          time_limit_minutes: t.time_limit_minutes,
          pass_percentage: t.pass_percentage,
          is_published: t.is_published,
          prevent_copy: t.prevent_copy !== false,
          screenshot_protection: t.screenshot_protection !== false,
          camera_proctoring: t.camera_proctoring !== false,
          max_tab_switches: t.max_tab_switches ?? 3
        });
        setSourceType(t.source_type || 'manual');
        setQuestions(t.questions || []);
        setActiveTab('manual');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const applyImportedQuestions = (imported, nextSource, importedMeta) => {
    if (importedMeta) {
      setMeta((prev) => ({
        ...prev,
        title: prev.title || importedMeta.title || '',
        description: prev.description || importedMeta.description || '',
        category: importedMeta.category || prev.category,
        time_limit_minutes: importedMeta.time_limit_minutes || prev.time_limit_minutes,
        pass_percentage: importedMeta.pass_percentage || prev.pass_percentage
      }));
    }

    if (appendMode && questions.length > 0) {
      setQuestions((prev) => [...prev, ...imported]);
    } else {
      setQuestions(imported);
    }
    setSourceType(nextSource);
  };

  const handlePdfFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      notify('Faqat PDF (.pdf) fayl tanlang', 'error');
      return;
    }

    setError('');
    setWarnings([]);
    setPdfParsing(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.upload('/api/tests/parse-pdf', fd);
      setPdfInfo({
        fileName: file.name,
        pageCount: res.pageCount,
        rawTextPreview: res.rawTextPreview || '',
        foundCount: res.questions?.length || 0
      });
      setWarnings(res.warnings || []);

      if (res.questions?.length > 0) {
        applyImportedQuestions(res.questions, 'pdf');
        notify(`${res.questions.length} ta savol PDF fayldan muvaffaqiyatli o'qildi!`, 'success');
      } else {
        notify('PDF fayldan savollar aniqlanmadi. Matn ko\'rinishini tekshiring.', 'warning');
      }
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setPdfParsing(false);
    }
  };

  const handleParseCode = async () => {
    if (!codeInput.trim()) {
      notify('Avval kod yoki savollar matnini kiriting', 'warning');
      return;
    }
    setError('');
    setWarnings([]);
    setCodeParsing(true);
    try {
      const res = await api.post('/api/tests/parse-code', {
        code: codeInput,
        format: codeFormat
      });
      setWarnings(res.warnings || []);
      if (res.questions?.length > 0) {
        applyImportedQuestions(res.questions, 'code', res.metadata);
        notify(
          `${res.questions.length} ta savol (${res.detectedFormat.toUpperCase()}) tahlil qilindi!`,
          'success'
        );
      } else {
        notify('Kiritilgan koddan savollar topilmadi', 'warning');
      }
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setCodeParsing(false);
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setError('');

    if (!meta.title.trim() || meta.title.trim().length < 3) {
      setError('Test nomini kiriting (kamida 3 ta belgi)');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (questions.length === 0) {
      setError('Testda kamida bitta savol bo\'lishi kerak');
      return;
    }

    const payload = {
      title: meta.title.trim(),
      description: meta.description.trim(),
      category: meta.category.trim() || 'Umumiy',
      time_limit_minutes: Number(meta.time_limit_minutes) || 30,
      pass_percentage: Number(meta.pass_percentage) || 60,
      is_published: Boolean(meta.is_published),
      prevent_copy: Boolean(meta.prevent_copy),
      screenshot_protection: Boolean(meta.screenshot_protection),
      camera_proctoring: Boolean(meta.camera_proctoring),
      max_tab_switches: Math.max(0, Math.min(10, Number(meta.max_tab_switches ?? 3))),
      source_type: sourceType,
      questions: questions.map((q) => ({
        question_text: q.question_text,
        code_snippet: q.code_snippet || '',
        image_url: q.image_url || '',
        explanation: q.explanation || '',
        points: Number(q.points) || 1,
        options: q.options.map((o) => ({
          label: o.label,
          option_text: o.option_text,
          is_correct: Boolean(o.is_correct)
        }))
      }))
    };

    setSaving(true);
    try {
      if (isEditing) {
        await api.put(`/api/tests/${id}`, payload);
        notify('Test muvaffaqiyatli yangilandi!', 'success');
      } else {
        await api.post('/api/tests', payload);
        notify('Yangi test muvaffaqiyatli saqlandi!', 'success');
      }
      navigate('/admin/tests');
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const missingCorrectCount = questions.filter((q) => !q.options.some((o) => o.is_correct)).length;

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Test ma'lumotlari yuklanmoqda...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Link
            to="/admin/tests"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13.5,
              color: '#4f46e5',
              fontWeight: 600,
              marginBottom: 8
            }}
          >
            <ArrowLeft size={15} /> Testlar ro'yxatiga qaytish
          </Link>
          <h1>{isEditing ? 'Testni tahrirlash' : 'Yangi test yaratish'}</h1>
          <p>
            Test savollari va variantlarini PDF fayldan, dastur kodidan (JSON/JS/Matn) yoki qo'lda
            kiriting
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Test Metadata */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h2 className="card-title">Asosiy ma'lumotlar</h2>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="test-title">Test nomi *</label>
            <input
              id="test-title"
              type="text"
              className="input"
              placeholder="Masalan: JavaScript Asoslari — 1-bosqich"
              value={meta.title}
              onChange={(e) => setMeta((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label htmlFor="test-category">Kategoriya / Fan</label>
            <input
              id="test-category"
              type="text"
              className="input"
              placeholder="Masalan: Dasturlash, Matematika, Ingliz tili"
              value={meta.category}
              onChange={(e) => setMeta((p) => ({ ...p, category: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="test-desc">Tavsif</label>
          <textarea
            id="test-desc"
            className="textarea"
            style={{ minHeight: 68 }}
            placeholder="Test haqida qisqacha ma'lumot..."
            value={meta.description}
            onChange={(e) => setMeta((p) => ({ ...p, description: e.target.value }))}
          />
        </div>

        <div className="form-grid-3">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="test-time">Vaqt chegarasi (daqiqa)</label>
            <input
              id="test-time"
              type="number"
              min="1"
              max="300"
              className="input"
              value={meta.time_limit_minutes}
              onChange={(e) => setMeta((p) => ({ ...p, time_limit_minutes: e.target.value }))}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="test-pass">O'tish bali (%)</label>
            <input
              id="test-pass"
              type="number"
              min="1"
              max="100"
              className="input"
              value={meta.pass_percentage}
              onChange={(e) => setMeta((p) => ({ ...p, pass_percentage: e.target.value }))}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="test-status">Holati</label>
            <select
              id="test-status"
              className="select"
              value={meta.is_published ? 'published' : 'draft'}
              onChange={(e) =>
                setMeta((p) => ({ ...p, is_published: e.target.value === 'published' }))
              }
            >
              <option value="published">Nashr etilgan (O'quvchilar ko'radi)</option>
              <option value="draft">Qoralama (Faqat adminlar)</option>
            </select>
          </div>
        </div>

        <div className="security-settings-box">
          <div className="security-settings-title">
            <ShieldCheck size={17} color="#4f46e5" />
            <span>Qo'shimcha xavfsizlik sozlamalari (Anti-Cheat)</span>
          </div>

          <div className="security-toggle-grid">
            <label className="security-toggle-card">
              <input
                type="checkbox"
                checked={Boolean(meta.prevent_copy)}
                onChange={(e) => setMeta((p) => ({ ...p, prevent_copy: e.target.checked }))}
              />
              <div>
                <strong>Nusxa olishni taqiqlash</strong>
                <span>Copy / Paste, o'ng tugma, matn belgilash va DevTools tugmalari bloklanadi.</span>
              </div>
            </label>

            <label className="security-toggle-card">
              <input
                type="checkbox"
                checked={Boolean(meta.screenshot_protection)}
                onChange={(e) =>
                  setMeta((p) => ({ ...p, screenshot_protection: e.target.checked }))
                }
              />
              <div>
                <strong>Skrinshot himoyasi (Qora ekran)</strong>
                <span>PrintScreen, oyna fokusini yo'qotish yoki chop etishda ekran qorayadi + suv belgisi.</span>
              </div>
            </label>

            <label className="security-toggle-card">
              <input
                type="checkbox"
                checked={Boolean(meta.camera_proctoring)}
                onChange={(e) =>
                  setMeta((p) => ({ ...p, camera_proctoring: e.target.checked }))
                }
              />
              <div>
                <strong>Kamera nazorati (AI Proktering)</strong>
                <span>Old kamera orqali 2-odam / boshqa telefon aniqlansa qorayadi (3 martada avto-yakun).</span>
              </div>
            </label>

            <div className="security-toggle-card" style={{ cursor: 'default' }}>
              <div style={{ width: '100%' }}>
                <strong>Boshqa oyna / tab ochish chegarasi</strong>
                <span>1-marta ogohlantirish, keyingilarida past natija (0 = o'chirilgan).</span>
                <input
                  type="number"
                  min="0"
                  max="10"
                  className="input"
                  style={{ width: 96, padding: '6px 10px', marginTop: 8, fontSize: 13.5 }}
                  value={meta.max_tab_switches}
                  onChange={(e) =>
                    setMeta((p) => ({ ...p, max_tab_switches: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Importer Panel */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14
          }}
        >
          <h2 className="card-title" style={{ margin: 0 }}>
            Savol va variantlarni joylashtirish
          </h2>
          {questions.length > 0 && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 13,
                color: '#475569',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={appendMode}
                onChange={(e) => setAppendMode(e.target.checked)}
              />
              <span>Mavjud savollar ustiga qo'shish (almashtirmasdan)</span>
            </label>
          )}
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'pdf' ? 'active' : ''}`}
            onClick={() => setActiveTab('pdf')}
          >
            <FileUp size={16} />
            <span>PDF fayldan yuklash</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'code' ? 'active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            <Code2 size={16} />
            <span>Dastur kodi bilan yuklash</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'manual' ? 'active' : ''}`}
            onClick={() => setActiveTab('manual')}
          >
            <PenLine size={16} />
            <span>Qo'lda kiritish</span>
          </button>
        </div>

        {activeTab === 'pdf' && (
          <div>
            <div
              className={`dropzone ${dragActive ? 'drag-active' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handlePdfFile(file);
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePdfFile(file);
                  e.target.value = '';
                }}
              />
              <div className="dropzone-icon">
                {pdfParsing ? <div className="spinner" /> : <FileUp size={24} />}
              </div>
              <h4>
                {pdfParsing
                  ? 'PDF fayl tahlil qilinmoqda...'
                  : 'PDF faylni shu yerga tashlang yoki tanlash uchun bosing'}
              </h4>
              <p>
                Maksimal hajm: 15 MB · Matnli PDF fayllar qo'llab-quvvatlanadi (1. Savol, A) B) C) D),
                Javob: A yoki oxirida Javoblar: 1-A, 2-C)
              </p>
            </div>

            {pdfInfo && (
              <div style={{ marginTop: 14 }}>
                <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileText size={17} />
                    <span>
                      <strong>{pdfInfo.fileName}</strong> ({pdfInfo.pageCount} sahifa) —{' '}
                      <strong>{pdfInfo.foundCount} ta savol</strong> topildi.
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowRawText((v) => !v)}
                  >
                    {showRawText ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    <span>Ajratilgan matn</span>
                  </button>
                </div>

                {showRawText && (
                  <pre className="code-block" style={{ maxHeight: 240, overflowY: 'auto' }}>
                    {pdfInfo.rawTextPreview || '(Matn topilmadi)'}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'code' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
                marginBottom: 12
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>Format:</span>
                <select
                  className="select"
                  style={{ width: 'auto', padding: '6px 10px', fontSize: 13 }}
                  value={codeFormat}
                  onChange={(e) => setCodeFormat(e.target.value)}
                >
                  <option value="auto">Avtomatik aniqlash</option>
                  <option value="json">JSON</option>
                  <option value="js">JavaScript / Kod</option>
                  <option value="text">Oddiy matn shabloni</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setCodeInput(SAMPLE_JSON);
                    setCodeFormat('json');
                  }}
                >
                  JSON namuna
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setCodeInput(SAMPLE_JS);
                    setCodeFormat('js');
                  }}
                >
                  JS kod namuna
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setCodeInput(SAMPLE_TEXT);
                    setCodeFormat('text');
                  }}
                >
                  Matn shabloni
                </button>
              </div>
            </div>

            <textarea
              className="textarea code-textarea"
              placeholder={`JSON, JavaScript massivi yoki oddiy matn shablonini shu yerga joylashtiring...\n\nMasalan:\n1. Savol matni?\nA) Variant 1\nB) Variant 2\nJavob: B`}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleParseCode}
                disabled={codeParsing}
              >
                {codeParsing ? <span className="spinner spinner-sm" /> : <Sparkles size={17} />}
                <span>{codeParsing ? 'Tahlil qilinmoqda...' : 'Kodni tahlil qilish'}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'manual' && (
          <div className="alert alert-info" style={{ marginBottom: 0 }}>
            <span>
              Quyidagi ro'yxatdan savollarni qo'lda qo'shishingiz yoki PDF/kod orqali yuklangan
              savollarni tahrirlashingiz mumkin.
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => setQuestions((prev) => [...prev, createEmptyQuestion()])}
            >
              + Savol qo'shish
            </button>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="alert alert-warning" style={{ marginTop: 14, flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <AlertTriangle size={16} />
                <span>E'tibor bering ({warnings.length} ta ogohlantirish):</span>
              </div>
              {questions.some((q) => (q.options || []).length >= 2 && !(q.options || []).some((o) => o.is_correct)) && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleAiSolveMissing}
                  disabled={aiSolving}
                >
                  {aiSolving ? <span className="spinner spinner-sm" /> : <Sparkles size={14} />}
                  <span>
                    {aiSolving
                      ? 'AI javoblarni aniqlamoqda...'
                      : "AI bilan to'g'ri javoblarni belgilash"}
                  </span>
                </button>
              )}
            </div>
            <ul style={{ margin: '2px 0 0 18px', padding: 0, lineHeight: 1.55 }}>
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Questions Preview & Editor */}
      <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0, fontSize: 19 }}>
          Savollar ko'rinishi va tahrirlash ({questions.length} ta)
        </h2>
      </div>

      <QuestionEditorList questions={questions} onChange={setQuestions} />

      {/* Sticky save bar */}
      <div className="sticky-save-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span>
            Jami: <strong>{questions.length} ta savol</strong>
          </span>
          {missingCorrectCount > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleAiSolveMissing}
              disabled={aiSolving}
              style={{ borderColor: '#f59e0b', color: '#92400e', background: '#fffbeb' }}
            >
              {aiSolving ? <span className="spinner spinner-sm" /> : <Sparkles size={13} />}
              <span>
                {aiSolving ? 'AI...' : `AI javob topsin (${missingCorrectCount})`}
              </span>
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/tests" className="btn btn-secondary btn-sm">
            Bekor qilish
          </Link>
          <button
            type="button"
            className="btn btn-success"
            onClick={handleSave}
            disabled={saving || questions.length === 0}
          >
            {saving ? <span className="spinner spinner-sm" /> : <Save size={17} />}
            <span>{saving ? 'Saqlanmoqda...' : isEditing ? 'Yangilash' : 'Testni saqlash'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
