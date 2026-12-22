import { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Code2,
  CheckCircle2,
  ImagePlus,
  Link2,
  X
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useToast } from './Toast.jsx';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export function createEmptyQuestion() {
  return {
    question_text: '',
    code_snippet: '',
    image_url: '',
    explanation: '',
    points: 1,
    options: [
      { label: 'A', option_text: '', is_correct: true },
      { label: 'B', option_text: '', is_correct: false },
      { label: 'C', option_text: '', is_correct: false },
      { label: 'D', option_text: '', is_correct: false }
    ]
  };
}

export default function QuestionEditorList({ questions, onChange }) {
  const { notify } = useToast();
  const [uploadingIdx, setUploadingIdx] = useState(null);

  const updateQuestion = (index, patch) => {
    const next = questions.map((q, i) => (i === index ? { ...q, ...patch } : q));
    onChange(next);
  };

  const handleImageUpload = async (qIdx, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Faqat rasm faylini tanlang (PNG, JPG, WEBP, GIF)', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify('Rasm hajmi 5 MB dan oshmasligi kerak', 'error');
      return;
    }
    setUploadingIdx(qIdx);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.upload('/api/tests/upload-image', fd);
      updateQuestion(qIdx, { image_url: res.image_url });
      notify('Savol rasmi muvaffaqiyatli yuklandi', 'success');
    } catch (err) {
      notify(err.message || 'Rasm yuklashda xatolik', 'error');
    } finally {
      setUploadingIdx(null);
    }
  };

  const removeQuestion = (index) => {
    onChange(questions.filter((_, i) => i !== index));
  };

  const moveQuestion = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  };

  const updateOptionText = (qIdx, optIdx, text) => {
    const q = questions[qIdx];
    const options = q.options.map((o, i) => (i === optIdx ? { ...o, option_text: text } : o));
    updateQuestion(qIdx, { options });
  };

  const selectCorrectOption = (qIdx, optIdx) => {
    const q = questions[qIdx];
    const options = q.options.map((o, i) => ({ ...o, is_correct: i === optIdx }));
    updateQuestion(qIdx, { options, needsAnswerReview: false });
  };

  const addOption = (qIdx) => {
    const q = questions[qIdx];
    if (q.options.length >= LABELS.length) return;
    const nextLabel = LABELS[q.options.length] || String(q.options.length + 1);
    updateQuestion(qIdx, {
      options: [...q.options, { label: nextLabel, option_text: '', is_correct: false }]
    });
  };

  const removeOption = (qIdx, optIdx) => {
    const q = questions[qIdx];
    if (q.options.length <= 2) return;
    const filtered = q.options
      .filter((_, i) => i !== optIdx)
      .map((o, i) => ({ ...o, label: LABELS[i] || String(i + 1) }));
    updateQuestion(qIdx, { options: filtered });
  };

  const addQuestion = () => {
    onChange([...questions, createEmptyQuestion()]);
  };

  return (
    <div>
      {questions.length === 0 ? (
        <div className="empty-state card" style={{ marginBottom: 16 }}>
          <h3>Hozircha savollar yo'q</h3>
          <p>
            Yuqoridan PDF fayl yuklang, dastur kodi kiriting yoki qo'lda yangi savol qo'shing.
          </p>
          <button type="button" className="btn btn-primary" onClick={addQuestion}>
            <Plus size={17} />
            <span>Birinchi savolni qo'shish</span>
          </button>
        </div>
      ) : (
        questions.map((q, qIdx) => {
          const hasCorrect = q.options.some((o) => o.is_correct);
          const validOptionsCount = q.options.filter((o) => o.option_text.trim()).length;
          const needsReview = !hasCorrect || validOptionsCount < 2 || !q.question_text.trim();

          return (
            <div
              key={qIdx}
              className={`question-editor-card ${needsReview ? 'needs-review' : ''}`}
            >
              <div className="question-editor-head">
                <div className="question-num">
                  <span>{qIdx + 1}-savol</span>
                  {hasCorrect && validOptionsCount >= 2 && q.question_text.trim() ? (
                    <span className="badge badge-green">
                      <CheckCircle2 size={12} /> Tayyor
                    </span>
                  ) : (
                    <span className="badge badge-amber">
                      <AlertTriangle size={12} />
                      {!hasCorrect
                        ? 'To\'g\'ri javob belgilanmagan'
                        : 'Tekshirish talab etiladi'}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <label style={{ fontSize: 12.5, color: '#475569', fontWeight: 600 }}>Ball:</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    className="input"
                    style={{ width: 72, padding: '5px 8px', fontSize: 13 }}
                    value={q.points}
                    onChange={(e) => updateQuestion(qIdx, { points: Number(e.target.value) || 1 })}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={qIdx === 0}
                    onClick={() => moveQuestion(qIdx, -1)}
                    title="Yuqoriga"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={qIdx === questions.length - 1}
                    onClick={() => moveQuestion(qIdx, 1)}
                    title="Pastga"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost-danger btn-sm"
                    onClick={() => removeQuestion(qIdx)}
                    title="Savolni o'chirish"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Savol matni</label>
                <textarea
                  className="textarea"
                  placeholder="Savolni kiriting..."
                  value={q.question_text}
                  onChange={(e) => updateQuestion(qIdx, { question_text: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ImagePlus size={14} />
                  <span>Savol rasmi (ixtiyoriy — PNG, JPG, WEBP, GIF, max 5 MB)</span>
                </label>
                <div className="question-image-editor">
                  <div className="question-image-controls">
                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                      {uploadingIdx === qIdx ? (
                        <span className="spinner spinner-sm" />
                      ) : (
                        <ImagePlus size={15} />
                      )}
                      <span>{uploadingIdx === qIdx ? 'Yuklanmoqda...' : 'Rasm yuklash'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        style={{ display: 'none' }}
                        disabled={uploadingIdx === qIdx}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(qIdx, file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <div className="input-with-icon" style={{ flex: 1, minWidth: 200 }}>
                      <Link2 size={15} />
                      <input
                        type="text"
                        className="input"
                        style={{ paddingTop: 7, paddingBottom: 7, fontSize: 13 }}
                        placeholder="Yoki rasm havolasini (URL) kiriting: https://..."
                        value={q.image_url || ''}
                        onChange={(e) => updateQuestion(qIdx, { image_url: e.target.value })}
                      />
                    </div>
                    {q.image_url && (
                      <button
                        type="button"
                        className="btn btn-ghost-danger btn-sm"
                        onClick={() => updateQuestion(qIdx, { image_url: '' })}
                        title="Rasmni o'chirish"
                      >
                        <X size={14} />
                        <span>O'chirish</span>
                      </button>
                    )}
                  </div>

                  {q.image_url && (
                    <div className="question-image-preview">
                      <img src={resolveAssetUrl(q.image_url)} alt={`${qIdx + 1}-savol rasmi`} />
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Code2 size={14} />
                  <span>Kod parchasi (ixtiyoriy)</span>
                </label>
                <textarea
                  className="textarea code-textarea"
                  style={{ minHeight: 74 }}
                  placeholder="Masalan: console.log(typeof null);"
                  value={q.code_snippet || ''}
                  onChange={(e) => updateQuestion(qIdx, { code_snippet: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Variantlar (to'g'ri javobni radio tugma bilan belgilang)</label>
                {q.options.map((opt, optIdx) => (
                  <div key={optIdx} className="option-editor-row">
                    <label className="option-radio-label" title="To'g'ri javob">
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={Boolean(opt.is_correct)}
                        onChange={() => selectCorrectOption(qIdx, optIdx)}
                      />
                      <span>{opt.label || LABELS[optIdx]})</span>
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder={`${opt.label || LABELS[optIdx]} variant matni...`}
                      value={opt.option_text}
                      onChange={(e) => updateOptionText(qIdx, optIdx, e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={q.options.length <= 2}
                      onClick={() => removeOption(qIdx, optIdx)}
                      title="Variantni o'chirish"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {q.options.length < LABELS.length && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ alignSelf: 'flex-start', marginTop: 4 }}
                    onClick={() => addOption(qIdx)}
                  >
                    <Plus size={14} />
                    <span>Variant qo'shish</span>
                  </button>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Izoh / tushuntirish (ixtiyoriy — natijada ko'rsatiladi)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Nima uchun aynan shu javob to'g'ri ekanini yozing..."
                  value={q.explanation || ''}
                  onChange={(e) => updateQuestion(qIdx, { explanation: e.target.value })}
                />
              </div>
            </div>
          );
        })
      )}

      {questions.length > 0 && (
        <button type="button" className="btn btn-secondary" onClick={addQuestion}>
          <Plus size={17} />
          <span>Yangi savol qo'shish</span>
        </button>
      )}
    </div>
  );
}
