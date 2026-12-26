import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Trash2,
  HelpCircle,
  HeartHandshake,
  Lightbulb,
  Square
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import Avatar3DStage from '../components/Avatar3DStage.jsx';

const SUBJECTS = [
  'Erkin suhbat',
  'Tarix',
  'Ona tili',
  'Matematika',
  'Biologiya',
  'Kimyo',
  'Ingliz tili',
  'Dasturlash'
];

const MODES = [
  { id: 'chat_quiz', label: 'Suhbat + Savol' },
  { id: 'blitz', label: 'Tezkor Viktorina' },
  { id: 'motivation', label: 'Motivatsiya' }
];

const INITIAL_GREETING = {
  id: 'welcome',
  role: 'assistant',
  text: 'Assalomu alaykum, do‘stim! Men Bekzodman. Bugun kayfiyatingiz qalay? Xohlasangiz shunchaki dildan gaplashamiz, xohlasangiz tayyorlanayotgan faningizdan qiziqarli savollar bilan bilimingizni charxlaymiz!',
  emotion: 'happy',
  follow_up_prompts: ['Kayfiyatim zo‘r, savol ber!', 'Biroz charchadim...', 'Qiziqarli fakt ayt'],
  quiz_question: null
};

const EMOTION_LABELS = {
  happy: 'Quvnoq',
  empathetic: 'Samimiy',
  excited: 'Hayajonda',
  thinking: 'O‘ylamoqda',
  encouraging: 'Ruhlantiruvchi',
  playful: 'Qiziqarli'
};

export default function VoiceCompanionPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [subject, setSubject] = useState('Tarix');
  const [mode, setMode] = useState('chat_quiz');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [inputText, setInputText] = useState('');
  const [streak, setStreak] = useState(0);

  const [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [activeEmotion, setActiveEmotion] = useState('happy');
  const [userMood, setUserMood] = useState('');
  const [answeredQuizIds, setAnsweredQuizIds] = useState({});

  const chatEndRef = useRef(null);
  const audioRef = useRef(null);
  const audioUrlRef = useRef('');
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const rafRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  // Cleanup audio & mic on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const stopMeterLoop = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setAudioLevel(0);
  };

  const stopSpeaking = () => {
    stopMeterLoop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const startMeterLoop = () => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i];
      const avg = sum / Math.max(1, data.length);
      const level = Math.min(1, avg / 95);
      setAudioLevel(level);
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const fallbackBrowserSpeak = (text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'uz-UZ';
    utter.rate = 1.02;
    utter.pitch = 1.0;

    let pulseTimer = null;
    utter.onstart = () => {
      setSpeaking(true);
      pulseTimer = setInterval(() => {
        setAudioLevel(0.28 + Math.random() * 0.52);
      }, 110);
    };
    utter.onend = () => {
      if (pulseTimer) clearInterval(pulseTimer);
      setAudioLevel(0);
      setSpeaking(false);
    };
    utter.onerror = () => {
      if (pulseTimer) clearInterval(pulseTimer);
      setAudioLevel(0);
      setSpeaking(false);
    };
    window.speechSynthesis.speak(utter);
  };

  const speakText = async (text, emotion = 'happy') => {
    stopSpeaking();
    if (!text) return;

    const token = localStorage.getItem('tp_token') || localStorage.getItem('token') || '';
    try {
      const resp = await fetch('/api/companion/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ text, emotion })
      });
      if (!resp.ok) {
        fallbackBrowserSpeak(text);
        return;
      }
      const blob = await resp.blob();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;

      let audio = audioRef.current;
      if (!audio) {
        audio = new Audio();
        audioRef.current = audio;
      }
      audio.src = url;

      // Connect Web Audio API analyser once for real-time 3D visualizer reaction
      try {
        if (!audioCtxRef.current) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            const srcNode = ctx.createMediaElementSource(audio);
            srcNode.connect(analyser);
            analyser.connect(ctx.destination);
            audioCtxRef.current = ctx;
            analyserRef.current = analyser;
            sourceNodeRef.current = srcNode;
          }
        }
        if (audioCtxRef.current?.state === 'suspended') {
          await audioCtxRef.current.resume().catch(() => {});
        }
      } catch {
        // continue playback without analyser if browser restricts
      }

      audio.onplay = () => {
        setSpeaking(true);
        if (analyserRef.current) startMeterLoop();
      };
      audio.onended = () => {
        stopMeterLoop();
        setSpeaking(false);
      };
      audio.onerror = () => {
        stopMeterLoop();
        setSpeaking(false);
      };

      await audio.play();
    } catch {
      fallbackBrowserSpeak(text);
    }
  };

  const sendToCompanion = async ({ text = '', audioBase64 = '', audioMime = '' }) => {
    const cleanText = text.trim();
    if (!cleanText && !audioBase64) return;
    if (thinking) return;

    stopSpeaking();
    setThinking(true);
    setActiveEmotion('thinking');

    const userMsgId = `u-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: cleanText || '🎤 Ovozli xabar...' }
    ]);
    setInputText('');

    const token = localStorage.getItem('tp_token') || localStorage.getItem('token') || '';
    const historyPayload = messages.slice(-10).map((m) => ({
      role: m.role,
      text: m.text
    }));

    try {
      const resp = await fetch('/api/companion/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: cleanText,
          subject,
          mode,
          streak,
          history: historyPayload,
          ...(audioBase64 ? { audio_base64: audioBase64, audio_mime: audioMime } : {})
        })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Suhbatdosh javob bera olmadi');
      }

      // If voice audio was transcribed by Gemini, update the user bubble text
      if (audioBase64 && data.user_transcript) {
        setMessages((prev) =>
          prev.map((m) => (m.id === userMsgId ? { ...m, text: data.user_transcript } : m))
        );
      }

      const emo = data.emotion || 'happy';
      setActiveEmotion(emo);
      if (data.user_mood_detected) setUserMood(data.user_mood_detected);

      const botMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply_text,
        emotion: emo,
        quiz_question: data.quiz_question || null,
        follow_up_prompts: Array.isArray(data.follow_up_prompts) ? data.follow_up_prompts : []
      };
      setMessages((prev) => [...prev, botMsg]);

      if (autoSpeak) {
        speakText(botMsg.text, emo);
      }
    } catch (err) {
      notify(err.message || 'Xatolik yuz berdi', 'error');
      setActiveEmotion('empathetic');
    } finally {
      setThinking(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setListening(false);
  };

  const startMediaRecorderFallback = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result || '');
          const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
          if (base64) {
            sendToCompanion({ audioBase64: base64, audioMime: blob.type || 'audio/webm' });
          }
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      setListening(true);
    } catch {
      notify('Mikrofonga ruxsat berilmadi. Brauzer sozlamalarini tekshiring.', 'error');
      setListening(false);
    }
  };

  const toggleMicrophone = () => {
    if (listening) {
      stopListening();
      return;
    }
    stopSpeaking();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'uz-UZ';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        recognitionRef.current = rec;

        rec.onstart = () => setListening(true);
        rec.onresult = (e) => {
          const transcript = e.results?.[0]?.[0]?.transcript || '';
          setListening(false);
          if (transcript.trim()) {
            sendToCompanion({ text: transcript });
          }
        };
        rec.onerror = (ev) => {
          setListening(false);
          if (ev.error === 'language-not-supported' || ev.error === 'service-not-allowed') {
            startMediaRecorderFallback();
          } else if (ev.error !== 'aborted' && ev.error !== 'no-speech') {
            notify('Ovozni eshitib bo‘lmadi, qayta urinib ko‘ring yoki yozing.', 'warning');
          }
        };
        rec.onend = () => setListening(false);
        rec.start();
        return;
      } catch {
        // fall through to MediaRecorder
      }
    }

    startMediaRecorderFallback();
  };

  const handleQuizPick = (msgId, quiz, optText) => {
    if (answeredQuizIds[msgId]) return;
    const pickedLetter = String(optText).trim().slice(0, 1).toUpperCase();
    const isCorrect =
      quiz.correct_hint && pickedLetter === String(quiz.correct_hint).toUpperCase();

    setAnsweredQuizIds((prev) => ({ ...prev, [msgId]: { picked: optText, isCorrect } }));
    if (isCorrect) setStreak((s) => s + 1);
    else if (quiz.correct_hint) setStreak(0);

    sendToCompanion({
      text: `Savolga mening javobim: ${optText}`
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendToCompanion({ text: inputText });
  };

  const handleClear = () => {
    stopSpeaking();
    setMessages([INITIAL_GREETING]);
    setStreak(0);
    setActiveEmotion('happy');
    setUserMood('');
    setAnsweredQuizIds({});
  };

  const latestBot = [...messages].reverse().find((m) => m.role === 'assistant');

  return (
    <div className="cmp-page">
      {/* Header */}
      <div className="page-header no-print">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={28} color="#4f46e5" />
            <span>3D AI Suhbatdosh — Bekzod</span>
          </h1>
          <p>
            19 yoshli aqlli va samimiy o‘zbek suhbatdosh: kayfiyatingizni his qiladi, o‘zbekcha gaplashadi
            va tayyorlanayotgan faningizdan qiziqarli savollar berib turadi.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`btn ${autoSpeak ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak((v) => !v);
            }}
          >
            {autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>{autoSpeak ? 'Ovoz: Yoqilgan' : 'Ovoz: O‘chirilgan'}</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleClear}>
            <Trash2 size={15} />
            <span>Yangi suhbat</span>
          </button>
        </div>
      </div>

      {/* Subject & Mode bar */}
      <div className="card cmp-controls-bar">
        <div className="cmp-chip-row">
          <span className="cmp-bar-label">Fan:</span>
          {SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              className={`cmp-chip ${subject === subj ? 'active' : ''}`}
              onClick={() => setSubject(subj)}
            >
              {subj}
            </button>
          ))}
        </div>

        <div className="cmp-chip-row">
          <span className="cmp-bar-label">Rejim:</span>
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`cmp-chip mode ${mode === m.id ? 'active' : ''}`}
              onClick={() => setMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-column Studio */}
      <div className="cmp-layout">
        {/* Left: 3D Avatar + Mic */}
        <div className="cmp-left-col">
          <Avatar3DStage
            speaking={speaking}
            listening={listening}
            thinking={thinking}
            audioLevel={audioLevel}
            emotion={activeEmotion}
            userMood={userMood}
            streak={streak}
          />

          <div className="cmp-voice-actions">
            <button
              type="button"
              className={`cmp-mic-btn ${listening ? 'active' : ''}`}
              onClick={toggleMicrophone}
              disabled={thinking}
            >
              {listening ? <MicOff size={24} /> : <Mic size={24} />}
              <span>{listening ? 'Tinglayapman (to‘xtatish)' : 'Gapirish (Mikrofon)'}</span>
            </button>

            {speaking && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={stopSpeaking}>
                <Square size={14} /> Ovozni to‘xtatish
              </button>
            )}
          </div>

          <div className="cmp-quick-actions">
            <button
              type="button"
              className="cmp-quick-btn"
              onClick={() =>
                sendToCompanion({
                  text: `${subject === 'Erkin suhbat' ? 'Umumiy bilim' : subject} fanidan menga qiziqarli bitta test savol ber!`
                })
              }
              disabled={thinking}
            >
              <HelpCircle size={15} /> Savol ber!
            </button>
            <button
              type="button"
              className="cmp-quick-btn"
              onClick={() =>
                sendToCompanion({
                  text: `${subject === 'Erkin suhbat' ? 'Fan va texnologiya' : subject} bo‘yicha menga ajoyib qiziqarli fakt aytib ber!`
                })
              }
              disabled={thinking}
            >
              <Lightbulb size={15} /> Qiziqarli fakt
            </button>
            <button
              type="button"
              className="cmp-quick-btn"
              onClick={() =>
                sendToCompanion({
                  text: 'Biroz charchadim va zerikdim, meni samimiy ruhlantirib yubor!'
                })
              }
              disabled={thinking}
            >
              <HeartHandshake size={15} /> Ruhlantir
            </button>
          </div>
        </div>

        {/* Right: Conversation Thread & Quiz Cards */}
        <div className="card cmp-chat-col">
          <div className="cmp-chat-scroll">
            {messages.map((m) => (
              <div key={m.id} className={`cmp-msg ${m.role === 'user' ? 'user' : 'bot'}`}>
                <div className="cmp-msg-bubble">
                  <div className="cmp-msg-head">
                    <strong>{m.role === 'user' ? user?.full_name?.split(' ')[0] || 'Siz' : 'Bekzod'}</strong>
                    {m.role === 'assistant' && m.emotion && (
                      <span className="cmp-msg-emo">{EMOTION_LABELS[m.emotion] || m.emotion}</span>
                    )}
                    {m.role === 'assistant' && (
                      <button
                        type="button"
                        className="cmp-replay-btn"
                        onClick={() => speakText(m.text, m.emotion)}
                        title="Ovozli eshitish"
                      >
                        <Volume2 size={14} />
                      </button>
                    )}
                  </div>
                  <p>{m.text}</p>

                  {m.quiz_question && (
                    <div className="cmp-quiz-card">
                      <div className="cmp-quiz-q">{m.quiz_question.question}</div>
                      <div className="cmp-quiz-opts">
                        {m.quiz_question.options.map((opt, idx) => {
                          const pickedInfo = answeredQuizIds[m.id];
                          const isPicked = pickedInfo?.picked === opt;
                          const letter = String(opt).trim().slice(0, 1).toUpperCase();
                          const isRightHint =
                            pickedInfo &&
                            m.quiz_question.correct_hint &&
                            letter === String(m.quiz_question.correct_hint).toUpperCase();

                          let cls = 'cmp-quiz-opt';
                          if (isPicked) cls += pickedInfo.isCorrect ? ' correct' : ' wrong';
                          else if (isRightHint) cls += ' correct';

                          return (
                            <button
                              key={idx}
                              type="button"
                              className={cls}
                              disabled={Boolean(pickedInfo) || thinking}
                              onClick={() => handleQuizPick(m.id, m.quiz_question, opt)}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {thinking && (
              <div className="cmp-msg bot">
                <div className="cmp-msg-bubble cmp-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {latestBot?.follow_up_prompts?.length > 0 && !thinking && (
            <div className="cmp-followups">
              {latestBot.follow_up_prompts.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  className="cmp-followup-chip"
                  onClick={() => sendToCompanion({ text: p })}
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          <form className="cmp-input-bar" onSubmit={handleSubmit}>
            <input
              type="text"
              className="input"
              placeholder="Bekzodga biror gap yozing yoki savol bering..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={thinking}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={thinking || !inputText.trim()}
            >
              <Send size={17} />
              <span>Yuborish</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
