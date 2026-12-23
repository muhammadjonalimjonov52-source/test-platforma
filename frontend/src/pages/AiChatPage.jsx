import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Plus,
  Send,
  Trash2,
  Settings,
  Globe,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Bot,
  Scale,
  Loader2,
  X,
  ExternalLink,
  Copy,
  Edit3,
  ChevronDown,
  ChevronUp,
  Zap,
  ImagePlus
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import {
  AiMessageContent,
  AiSourcesList,
  formatProviderBadge
} from '../components/AiMessageContent.jsx';

const QUICK_PROMPTS = [
  'Gandimiyon shartnomasi qachon imzolangan va uning shartlari nima?',
  "Amir Temur davlati poytaxti va boshqaruv tuzumi haqida qisqa ma'lumot bering",
  'Bahsli test savolini AI yordamida qanday tekshirish mumkin?',
  "Puni urushlari Rim davlati uchun qanday ahamiyatga ega bo'lgan?"
];

const PROVIDER_PRESETS = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    badge: 'Tavsiya · Bepul',
    desc: 'Google Search / Wikipedia grounding + rasmli savollar tahlili',
    provider: 'gemini',
    model: 'gemini-3-flash-preview',
    base_url: '',
    web_search: true
  },
  {
    id: 'groq',
    label: 'Groq (Llama 3.3)',
    badge: 'Bepul · Tezkor',
    desc: 'Tezkor suhbatdosh AI + Wikipedia onlayn manba',
    provider: 'openai',
    model: 'llama-3.3-70b-versatile',
    base_url: 'https://api.groq.com/openai/v1',
    web_search: true
  },
  {
    id: 'openai',
    label: 'OpenAI (GPT-4o-mini)',
    badge: 'Pullik API',
    desc: 'Aniq tahlil + Wikipedia onlayn manba',
    provider: 'openai',
    model: 'gpt-4o-mini',
    base_url: 'https://api.openai.com/v1',
    web_search: true
  },
  {
    id: 'online_search',
    label: 'Onlayn Qidiruv',
    badge: 'Kalitsiz',
    desc: 'API kalitsiz Wikipedia / DuckDuckGo qidiruv',
    provider: 'online_search',
    model: '',
    base_url: '',
    web_search: true
  }
];

export default function AiChatPage({ inAdmin = false }) {
  const { isManager } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const canManageAi = inAdmin || isManager;

  const [status, setStatus] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [activeQuestionContext, setActiveQuestionContext] = useState(null);
  const [pinExpanded, setPinExpanded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  // Admin AI Settings state
  const [showSettings, setShowSettings] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [testingSettings, setTestingSettings] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [showKey, setShowKey] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    enabled: true,
    web_search: true,
    provider: 'auto',
    api_key: '',
    model: '',
    base_url: '',
    clear_api_key: false,
    has_api_key: false,
    api_key_masked: '',
    env_key_detected: false,
    provider_label: ''
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const loadStatusAndSessions = async () => {
    setLoadingSessions(true);
    try {
      const [statusRes, sessionsRes] = await Promise.all([
        api.get('/api/ai/status'),
        api.get('/api/ai/sessions')
      ]);
      setStatus(statusRes);
      setSessions(sessionsRes.sessions || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoadingSessions(false);
    }
  };

  const openSession = async (sessionId) => {
    setLoadingMessages(true);
    setPinExpanded(false);
    try {
      const res = await api.get(`/api/ai/sessions/${sessionId}`);
      setActiveSession(res.session);
      setMessages(res.messages || []);
      setActiveQuestionContext(res.question_context || null);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoadingMessages(false);
    }
  };

  const loadAdminSettings = async () => {
    if (!canManageAi) return;
    setSettingsLoading(true);
    try {
      const res = await api.get('/api/ai/settings');
      setSettingsForm({
        enabled: res.enabled,
        web_search: res.web_search,
        provider: res.provider,
        api_key: '',
        model: res.model || '',
        base_url: res.base_url || '',
        clear_api_key: false,
        has_api_key: res.has_api_key,
        api_key_masked: res.api_key_masked || '',
        env_key_detected: res.env_key_detected,
        provider_label: res.provider_label || ''
      });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSettingsLoading(false);
    }
  };

  useEffect(() => {
    loadStatusAndSessions();
  }, []);

  useEffect(() => {
    const incomingSessionId = location.state?.sessionId;
    const incomingPrompt = location.state?.disputePrompt;
    if (incomingSessionId) {
      openSession(incomingSessionId);
    } else if (incomingPrompt) {
      setActiveSession(null);
      setActiveQuestionContext(null);
      setMessages([]);
      setInput(incomingPrompt);
    }
  }, [location.state?.sessionId, location.state?.disputePrompt]);

  const handleToggleSettings = () => {
    const next = !showSettings;
    setShowSettings(next);
    if (next) {
      setTestResult(null);
      loadAdminSettings();
    }
  };

  const applyPreset = (preset) => {
    setTestResult(null);
    setSettingsForm((prev) => ({
      ...prev,
      provider: preset.provider,
      model: preset.model,
      base_url: preset.base_url,
      web_search: preset.web_search,
      clear_api_key: preset.id === 'online_search' ? prev.clear_api_key : false
    }));
  };

  const handleNewChat = () => {
    setActiveSession(null);
    setActiveQuestionContext(null);
    setMessages([]);
    setInput('');
    setAttachedImage('');
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.upload('/api/ai/upload-image', formData);
      setAttachedImage(res.image_url || '');
      notify('Rasm biriktirildi', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteSession = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Bu suhbat tarixini o'chirishni xohlaysizmi?")) return;
    try {
      await api.delete(`/api/ai/sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeSession?.id === id) {
        handleNewChat();
      }
      notify("Suhbat o'chirildi", 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCopyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(String(text || ''));
      notify('Javob nusxalandi', 'success');
    } catch {
      notify('Nusxa olib bo\'lmadi', 'error');
    }
  };

  const sendMessage = async (textOverride) => {
    const text = String(textOverride ?? input).trim();
    const imgToSend = textOverride ? '' : attachedImage;
    if ((!text && !imgToSend) || sending || uploadingImage) return;

    const displayText =
      text || "Ushbu rasmdagi savolni tahlil qilib, to'g'ri javobini batafsil tushuntirib bering.";

    setSending(true);
    if (!textOverride) {
      setInput('');
      setAttachedImage('');
    }

    const tempUserId = `temp-user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: tempUserId,
        role: 'user',
        content: displayText,
        image_url: imgToSend,
        sources: [],
        created_at: ''
      }
    ]);

    try {
      const res = await api.post('/api/ai/chat', {
        session_id: activeSession?.id || undefined,
        message: text,
        image_url: imgToSend || undefined
      });

      setActiveSession(res.session);
      if (res.question_context) {
        setActiveQuestionContext(res.question_context);
      }
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserId),
        res.user_message,
        res.assistant_message
      ]);

      setSessions((prev) => {
        const filtered = prev.filter((s) => s.id !== res.session.id);
        return [
          {
            ...res.session,
            message_count: (prev.find((s) => s.id === res.session.id)?.message_count || 0) + 2
          },
          ...filtered
        ];
      });
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempUserId));
      if (!textOverride) {
        setInput(text);
        setAttachedImage(imgToSend);
      }
      notify(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const saveSettingsInternal = async () => {
    const res = await api.put('/api/ai/settings', {
      enabled: settingsForm.enabled,
      web_search: settingsForm.web_search,
      provider: settingsForm.provider,
      api_key: settingsForm.api_key,
      model: settingsForm.model,
      base_url: settingsForm.base_url,
      clear_api_key: settingsForm.clear_api_key
    });
    setSettingsForm((prev) => ({
      ...prev,
      api_key: '',
      clear_api_key: false,
      has_api_key: res.has_api_key,
      api_key_masked: res.api_key_masked || '',
      env_key_detected: res.env_key_detected,
      provider_label: res.provider_label || ''
    }));
    const freshStatus = await api.get('/api/ai/status');
    setStatus(freshStatus);
    return res;
  };

  const handleSaveAndTest = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setTestingSettings(true);
    setTestResult(null);
    try {
      await saveSettingsInternal();
      const testRes = await api.post('/api/ai/settings/test');
      setTestResult(testRes);
      notify('AI sozlamalari saqlandi va ulanish tasdiqlandi!', 'success');
    } catch (err) {
      setTestResult({ ok: false, error: err.message });
      notify(err.message, 'error');
    } finally {
      setSavingSettings(false);
      setTestingSettings(false);
    }
  };

  const handleSaveOnly = async () => {
    setSavingSettings(true);
    setTestResult(null);
    try {
      await saveSettingsInternal();
      notify('AI sozlamalari saqlandi!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTestOnly = async () => {
    setTestingSettings(true);
    setTestResult(null);
    try {
      const res = await api.post('/api/ai/settings/test');
      setTestResult(res);
      notify('AI ulanishi muvaffaqiyatli tekshirildi!', 'success');
    } catch (err) {
      setTestResult({ ok: false, error: err.message });
      notify(err.message, 'error');
    } finally {
      setTestingSettings(false);
    }
  };

  const isGroqPreset = settingsForm.base_url.includes('groq.com');
  const showGeminiGuide = settingsForm.provider === 'gemini' || settingsForm.provider === 'auto';
  const disabledForStudent = status && !status.enabled && !canManageAi;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={26} color="#4f46e5" />
            <span>AI Yordamchi</span>
          </h1>
          <p>
            Bahsli test savollarini onlayn manbalar asosida tekshiring va istalgan mavzuda savol bering
          </p>
        </div>

        <div className="header-actions" style={{ alignItems: 'center' }}>
          {status && (
            <span
              className={`badge ${
                !status.enabled
                  ? 'badge-red'
                  : status.has_api_key
                    ? 'badge-green'
                    : 'badge-indigo'
              }`}
            >
              <Globe size={13} />
              <span>{status.enabled ? status.provider_label : "AI o'chirilgan"}</span>
            </span>
          )}
          {canManageAi && (
            <button
              type="button"
              className={`btn ${showSettings ? 'btn-primary' : 'btn-secondary'}`}
              onClick={handleToggleSettings}
            >
              <Settings size={16} />
              <span>AI Sozlamalari</span>
            </button>
          )}
        </div>
      </div>

      {canManageAi && showSettings && (
        <div className="card ai-settings-card" style={{ marginBottom: 20 }}>
          <div
            className="card-title"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Settings size={18} color="#4f46e5" />
              <span>AI Provayder va Google Search Grounding Sozlamalari</span>
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setShowSettings(false)}
              aria-label="Yopish"
            >
              <X size={18} />
            </button>
          </div>

          {settingsLoading ? (
            <div style={{ padding: '20px 0', color: '#64748b' }}>Yuklanmoqda...</div>
          ) : (
            <form onSubmit={handleSaveAndTest}>
              <div className="ai-presets-label">Tezkor tanlov (1 bosishda to'ldirish):</div>
              <div className="ai-presets-grid">
                {PROVIDER_PRESETS.map((p) => {
                  const active =
                    (p.id === 'groq' &&
                      settingsForm.provider === 'openai' &&
                      settingsForm.base_url.includes('groq.com')) ||
                    (p.id === 'openai' &&
                      settingsForm.provider === 'openai' &&
                      !settingsForm.base_url.includes('groq.com')) ||
                    (p.id === 'gemini' && settingsForm.provider === 'gemini') ||
                    (p.id === 'online_search' && settingsForm.provider === 'online_search');
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`ai-preset-btn ${active ? 'active' : ''}`}
                      onClick={() => applyPreset(p)}
                    >
                      <div className="ai-preset-top">
                        <strong>{p.label}</strong>
                        <span className={`badge ${p.id === 'gemini' ? 'badge-green' : 'badge-slate'}`}>
                          {p.badge}
                        </span>
                      </div>
                      <span className="ai-preset-desc">{p.desc}</span>
                    </button>
                  );
                })}
              </div>

              {showGeminiGuide && (
                <div className="ai-guide-box">
                  <div className="ai-guide-text">
                    <strong>
                      <Zap size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                      Bepul Google Gemini API kalitini 30 soniyada olish:
                    </strong>
                    <ol>
                      <li>Google AI Studio sahifasiga Google hisobingiz bilan kiring.</li>
                      <li>
                        <strong>Create API key</strong> tugmasini bosib <code>AIza...</code> yoki{' '}
                        <code>AQ....</code> kalitni nusxalang.
                      </li>
                      <li>
                        Kalitni pastdagi <strong>API Kalit</strong> maydoniga qo'yib,{' '}
                        <strong>Saqlash va tekshirish</strong> ni bosing.
                      </li>
                    </ol>
                    <div className="ai-guide-tip">
                      Maslahat: Railway-da qayta deploy qilganda kalit saqlanib turishi uchun{' '}
                      <strong>GEMINI_API_KEY</strong> ni Railway Variables ga ham qo'shishingiz mumkin.
                    </div>
                  </div>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ whiteSpace: 'nowrap', alignSelf: 'flex-start' }}
                  >
                    <span>Gemini kalit olish</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              )}

              {isGroqPreset && (
                <div className="ai-guide-box">
                  <div className="ai-guide-text">
                    <strong>Groq bepul API kalitini olish:</strong>
                    <div style={{ fontSize: 13, marginTop: 4 }}>
                      Groq Console-ga kiring → <strong>API Keys → Create API Key</strong> →{' '}
                      <code>gsk_...</code> kalitni pastdagi maydonga joylang.
                    </div>
                  </div>
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ whiteSpace: 'nowrap', alignSelf: 'flex-start' }}
                  >
                    <span>Groq kalit olish</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              )}

              <div className="ai-settings-toggles">
                <label className="ai-toggle-row">
                  <span className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={settingsForm.enabled}
                      onChange={(e) =>
                        setSettingsForm((p) => ({ ...p, enabled: e.target.checked }))
                      }
                    />
                    <span className="toggle-slider" />
                  </span>
                  <div>
                    <strong>O'quvchilar uchun AI Chat</strong>
                    <span>O'chirilgan bo'lsa faqat Admin/Superadmin foydalana oladi</span>
                  </div>
                </label>

                <label className="ai-toggle-row">
                  <span className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={settingsForm.web_search}
                      onChange={(e) =>
                        setSettingsForm((p) => ({ ...p, web_search: e.target.checked }))
                      }
                    />
                    <span className="toggle-slider" />
                  </span>
                  <div>
                    <strong>Onlayn manbalarni qidirish</strong>
                    <span>Google Search grounding / Wikipedia orqali faktlarni tasdiqlash</span>
                  </div>
                </label>
              </div>

              <div className="form-grid" style={{ marginTop: 16 }}>
                <div className="form-group">
                  <label className="label">AI Provayder</label>
                  <select
                    className="select"
                    value={settingsForm.provider}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, provider: e.target.value }))
                    }
                  >
                    <option value="auto">Avtomatik (kalit bo'lsa AI, bo'lmasa Onlayn Qidiruv)</option>
                    <option value="gemini">Google Gemini (Bepul + Google Search)</option>
                    <option value="openai">OpenAI / Groq / OpenRouter (mos API)</option>
                    <option value="online_search">Faqat Onlayn Qidiruv (API kalitsiz)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="label">Model nomi (ixtiyoriy)</label>
                  <input
                    className="input"
                    type="text"
                    placeholder={
                      settingsForm.provider === 'openai'
                        ? 'gpt-4o-mini yoki llama-3.3-70b-versatile'
                        : 'gemini-3-flash-preview (avtomatik zaxira bilan)'
                    }
                    value={settingsForm.model}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, model: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="label">
                    API Kalit{' '}
                    {settingsForm.has_api_key && !settingsForm.clear_api_key && (
                      <span className="badge badge-green" style={{ marginLeft: 6 }}>
                        Ulangan: {settingsForm.api_key_masked}
                      </span>
                    )}
                  </label>
                  <div className="input-with-icon">
                    <Settings size={16} />
                    <input
                      className="input has-toggle"
                      type={showKey ? 'text' : 'password'}
                      placeholder={
                        settingsForm.has_api_key
                          ? 'Yangi kalit kiritsangiz almashtiriladi'
                          : 'AIza... yoki AQ.... (Gemini) / gsk_... / sk-...'
                      }
                      value={settingsForm.api_key}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          api_key: e.target.value,
                          clear_api_key: false
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowKey((v) => !v)}
                      aria-label="Kalitni ko'rsatish"
                    >
                      {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {settingsForm.has_api_key && (
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        marginTop: 6,
                        fontSize: 12.5,
                        color: '#64748b',
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={settingsForm.clear_api_key}
                        onChange={(e) =>
                          setSettingsForm((p) => ({
                            ...p,
                            clear_api_key: e.target.checked,
                            api_key: e.target.checked ? '' : p.api_key
                          }))
                        }
                      />
                      <span>Saqlangan API kalitni o'chirish (bepul Onlayn Qidiruvga qaytish)</span>
                    </label>
                  )}
                </div>

                <div className="form-group">
                  <label className="label">Custom Base URL (ixtiyoriy, OpenAI-mos)</label>
                  <input
                    className="input"
                    type="text"
                    placeholder="https://api.openai.com/v1"
                    value={settingsForm.base_url}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, base_url: e.target.value }))
                    }
                  />
                </div>
              </div>

              {testResult && (
                <div className={`alert ${testResult.ok ? 'alert-success' : 'alert-error'}`}>
                  {testResult.ok ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <div>
                    {testResult.ok ? (
                      <>
                        <strong>Ulanish ishlayapti!</strong> (
                        {formatProviderBadge(testResult.provider_used)}
                        {testResult.model_used ? ` · ${testResult.model_used}` : ''}
                        {testResult.sources_count > 0 ? `, ${testResult.sources_count} ta manba` : ''})
                        <div style={{ marginTop: 4, fontSize: 13 }}>{testResult.preview}</div>
                      </>
                    ) : (
                      <span>{testResult.error}</span>
                    )}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={testingSettings || savingSettings}
                  onClick={handleTestOnly}
                >
                  {testingSettings && !savingSettings ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <Globe size={15} />
                  )}
                  <span>Faqat tekshirish</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={savingSettings}
                  onClick={handleSaveOnly}
                >
                  <span>Saqlash</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingSettings || testingSettings}
                >
                  {savingSettings || testingSettings ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <CheckCircle2 size={15} />
                  )}
                  <span>Saqlash va tekshirish</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {disabledForStudent ? (
        <div className="card">
          <div className="empty-state">
            <Bot size={42} />
            <h3>AI Yordamchi vaqtincha o'chirilgan</h3>
            <p>Administrator ushbu xizmatni hozircha o'chirib qo'ygan. Keyinroq qayta urinib ko'ring.</p>
          </div>
        </div>
      ) : (
        <div className="ai-chat-layout">
          <aside className="ai-sessions-panel card">
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: 14 }}
              onClick={handleNewChat}
            >
              <Plus size={16} />
              <span>Yangi suhbat</span>
            </button>

            <div className="ai-sessions-title">Suhbatlar tarixi</div>

            {loadingSessions ? (
              <div style={{ fontSize: 13, color: '#64748b', padding: '12px 4px' }}>
                Yuklanmoqda...
              </div>
            ) : sessions.length === 0 ? (
              <div className="ai-sessions-empty">
                <MessageSquare size={24} />
                <span>Hozircha suhbatlar yo'q</span>
              </div>
            ) : (
              <div className="ai-sessions-list">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className={`ai-session-item ${activeSession?.id === s.id ? 'active' : ''}`}
                    onClick={() => openSession(s.id)}
                  >
                    <div className="ai-session-info">
                      <div className="ai-session-name">
                        {s.context_type === 'dispute' && (
                          <Scale size={13} className="ai-dispute-icon" title="Bahsli savol" />
                        )}
                        <span>{s.title}</span>
                      </div>
                      <div className="ai-session-meta">
                        {s.context_type === 'dispute' ? 'Bahsli savol' : 'Umumiy'} · {s.message_count} xabar
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ai-session-del"
                      title="O'chirish"
                      onClick={(e) => handleDeleteSession(e, s.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </aside>

          <section className="ai-chat-main card">
            <div className="ai-chat-topbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div className="ai-bot-avatar">
                  <Sparkles size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <strong className="ai-topbar-title">
                    {activeSession ? activeSession.title : 'Yangi AI suhbat'}
                  </strong>
                  <span className="ai-topbar-sub">
                    {activeSession?.context_type === 'dispute'
                      ? 'Bahsli test savoli tahlili rejimi'
                      : status?.provider_label || 'Onlayn tekshiruv rejimi'}
                  </span>
                </div>
              </div>
              {activeSession?.context_type === 'dispute' && (
                <span className="badge badge-amber">
                  <Scale size={12} /> Bahsli savol
                </span>
              )}
            </div>

            {activeQuestionContext && (
              <div className="ai-pinned-question">
                <div className="ai-pinned-head">
                  <button
                    type="button"
                    className="ai-pinned-toggle"
                    onClick={() => setPinExpanded((v) => !v)}
                  >
                    <Scale size={14} />
                    <span>
                      <strong>{activeQuestionContext.test_title}</strong> — savol matnini{' '}
                      {pinExpanded ? 'yopish' : "ko'rish"}
                    </span>
                    {pinExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {canManageAi && activeQuestionContext.test_id && (
                    <Link
                      to={`/admin/tests/${activeQuestionContext.test_id}/edit`}
                      className="btn btn-secondary btn-sm"
                    >
                      <Edit3 size={13} />
                      <span>Testni tahrirlash</span>
                    </Link>
                  )}
                </div>

                {pinExpanded && (
                  <div className="ai-pinned-body">
                    <div className="ai-pinned-text">{activeQuestionContext.question_text}</div>
                    {activeQuestionContext.image_url && (
                      <div className="ai-pinned-img">
                        <img
                          src={resolveAssetUrl(activeQuestionContext.image_url)}
                          alt="Bahsli savol rasmi"
                        />
                      </div>
                    )}
                    <div className="ai-pinned-options">
                      {(activeQuestionContext.options || []).map((opt) => {
                        const isSelected =
                          Number(opt.id) === Number(activeQuestionContext.selected_option_id);
                        return (
                          <div
                            key={opt.id}
                            className={`ai-pinned-opt ${
                              opt.is_correct ? 'correct' : isSelected ? 'wrong' : ''
                            }`}
                          >
                            <strong>{opt.label})</strong> {opt.option_text}
                            {opt.is_correct && (
                              <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
                                Kalit
                              </span>
                            )}
                            {isSelected && !opt.is_correct && (
                              <span className="badge badge-red" style={{ marginLeft: 'auto' }}>
                                Tanlov
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="ai-messages-list">
              {loadingMessages ? (
                <div className="page-loader" style={{ minHeight: 200 }}>
                  <div className="spinner" />
                  <span>Suhbat yuklanmoqda...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="ai-welcome">
                  <div className="ai-welcome-icon">
                    <Bot size={32} />
                  </div>
                  <h3>Savolingiz bormi? AI yordamchidan so'rang!</h3>
                  <p>
                    Test tugagach <strong>"AI bilan tekshirish"</strong> tugmasi orqali bahsli savolni
                    to'g'ridan-to'g'ri yuborishingiz yoki bu yerda istalgan savol berishingiz mumkin.
                  </p>
                  <div className="ai-quick-prompts">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        className="ai-quick-prompt-btn"
                        onClick={() => sendMessage(q)}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`ai-msg ${msg.role === 'user' ? 'ai-msg-user' : 'ai-msg-assistant'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="ai-msg-head">
                        <span className="ai-msg-author">
                          <Sparkles size={13} /> AI Yordamchi
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {msg.provider_used && (
                            <span className="ai-provider-pill">
                              {formatProviderBadge(msg.provider_used)}
                            </span>
                          )}
                          <button
                            type="button"
                            className="ai-copy-btn"
                            title="Javobni nusxalash"
                            onClick={() => handleCopyMessage(msg.content)}
                          >
                            <Copy size={13} />
                          </button>
                        </div>
                      </div>
                    )}

                    {msg.role === 'user' ? (
                      <>
                        {msg.image_url && (
                          <div
                            className="ai-msg-image"
                            onClick={() => setZoomImage(resolveAssetUrl(msg.image_url))}
                            title="Kattalashtirish uchun bosing"
                          >
                            <img src={resolveAssetUrl(msg.image_url)} alt="Biriktirilgan rasm" />
                          </div>
                        )}
                        <div className="ai-msg-text">{msg.content}</div>
                      </>
                    ) : (
                      <>
                        <AiMessageContent content={msg.content} />
                        <AiSourcesList sources={msg.sources} />
                      </>
                    )}
                  </div>
                ))
              )}

              {sending && (
                <div className="ai-msg ai-msg-assistant ai-msg-loading">
                  <Loader2 size={16} className="spin" />
                  <span>Onlayn manbalar tekshirilmoqda va javob tayyorlanmoqda...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {attachedImage && (
              <div className="ai-attach-preview">
                <img src={resolveAssetUrl(attachedImage)} alt="Yuklangan rasm" />
                <span>Rasm savol bilan birga yuboriladi</span>
                <button
                  type="button"
                  className="icon-btn"
                  title="Rasmni olib tashlash"
                  onClick={() => setAttachedImage('')}
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <form
              className="ai-composer"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                style={{ display: 'none' }}
                onChange={handleImageSelect}
              />
              <button
                type="button"
                className="btn btn-secondary ai-attach-btn"
                title="Rasmli savol yuklash (PNG, JPG, WEBP)"
                disabled={sending || uploadingImage}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadingImage ? <Loader2 size={17} className="spin" /> : <ImagePlus size={18} />}
              </button>
              <textarea
                className="textarea ai-composer-input"
                rows={2}
                placeholder="Savolingizni yozing yoki rasm yuklang... (Enter — yuborish)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={sending}
              />
              <button
                type="submit"
                className="btn btn-primary ai-send-btn"
                disabled={sending || uploadingImage || (!input.trim() && !attachedImage)}
              >
                <Send size={16} />
                <span>Yuborish</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {zoomImage && (
        <div className="image-lightbox" onClick={() => setZoomImage(null)}>
          <img src={zoomImage} alt="Kattalashtirilgan rasm" />
        </div>
      )}
    </div>
  );
}
