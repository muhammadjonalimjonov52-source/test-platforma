import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Volume2, Play, Pause, RotateCcw, X, ArrowRight } from 'lucide-react';

const DISMISS_KEY = 'tp_voice_guide_dismissed';
const AUDIO_SRC = '/audio/registration-guide.mp3';

const CAPTIONS = [
  { start: 0, text: 'Assalomu alaykum! Zamonaviy onlayn test va baholash platformasiga xush kelibsiz!' },
  { start: 13, text: 'Birinchi marta kirayotgan bo‘lsangiz, «Ro‘yxatdan o‘tish» tugmasini bosing.' },
  { start: 28, text: '1-qadam: Birinchi qatorga to‘liq ism-familiyangizni kiriting.' },
  { start: 37, text: '2-qadam: O‘zingizga qulay username (login) o‘ylab topib yozing.' },
  { start: 42, text: '3-qadam: Faol email manzilingizni kiriting.' },
  { start: 45, text: '4-qadam: Ishonchli parol yozing va «Tasdiqlash» qatorida qaytaring.' },
  { start: 53, text: '5-qadam: Pastdagi ko‘k «Ro‘yxatdan o‘tish» tugmasini bosing.' },
  { start: 61, text: 'Tabriklayman! Barcha ochiq testlarni hoziroq boshlashingiz mumkin. Omad!' }
];

function getActiveCaption(seconds) {
  let current = CAPTIONS[0].text;
  for (const item of CAPTIONS) {
    if (seconds >= item.start) {
      current = item.text;
    } else {
      break;
    }
  }
  return current;
}

function formatTime(sec) {
  const s = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function AuthVoiceGuide() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const audioRef = useRef(null);
  const [mode, setMode] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1' ? 'minimized' : 'prompt';
    } catch {
      return 'prompt';
    }
  });
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(69);

  // Stop & reset audio when leaving /login or /register
  useEffect(() => {
    if (!isAuthPage && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlaying(false);
      setCurrentTime(0);
    }
  }, [isAuthPage]);

  const startPlayback = () => {
    setMode('playing');
    try {
      sessionStorage.removeItem(DISMISS_KEY);
    } catch {
      // ignore
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.ended || audio.currentTime >= (audio.duration || 69) - 0.5) {
      audio.currentTime = 0;
    }
    audio.play().catch(() => {
      setPlaying(false);
    });
  };

  const handleNo = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlaying(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
    setMode('minimized');
  };

  const handleClosePlayer = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlaying(false);
    setMode('minimized');
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      if (audio.ended) audio.currentTime = 0;
      audio.play().catch(() => setPlaying(false));
    }
  };

  const handleRestart = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    audio.play().catch(() => setPlaying(false));
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const val = Number(e.target.value);
    audio.currentTime = val;
    setCurrentTime(val);
  };

  const activeCaption = getActiveCaption(currentTime);
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
      />

      {isAuthPage && (
        <div className="vg-container no-print">
          {mode === 'prompt' && (
            <div className="vg-card vg-prompt-card" role="dialog" aria-label="Ovozli qo‘llanma so‘rovnomasi">
              <div className="vg-prompt-head">
                <div className="vg-icon-badge pulse">
                  <Volume2 size={20} />
                </div>
                <div className="vg-prompt-text">
                  <strong>Ovozli qo‘llanma</strong>
                  <p>Ro‘yxatdan o‘tish bo‘yicha qisqacha ovozli qo‘llanma beraymi?</p>
                </div>
              </div>
              <div className="vg-prompt-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={startPlayback}>
                  <Play size={14} />
                  <span>Ha</span>
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleNo}>
                  <span>Yo‘q</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'playing' && (
            <div className="vg-card vg-player-card" role="region" aria-label="Ro‘yxatdan o‘tish ovozli qo‘llanmasi">
              <div className="vg-player-head">
                <div className="vg-player-title">
                  <div className={`vg-wave ${playing ? 'active' : ''}`} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <strong>Ro‘yxatdan o‘tish qo‘llanmasi</strong>
                </div>
                <button
                  type="button"
                  className="vg-close-btn"
                  onClick={handleClosePlayer}
                  aria-label="Yopish"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="vg-caption">{activeCaption}</div>

              <div className="vg-progress-row">
                <span className="vg-time">{formatTime(currentTime)}</span>
                <input
                  type="range"
                  className="vg-seek"
                  min={0}
                  max={duration || 69}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Audio joylashuvi"
                  style={{ '--vg-pct': `${progressPct}%` }}
                />
                <span className="vg-time">{formatTime(duration)}</span>
              </div>

              <div className="vg-controls-row">
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={togglePlayPause}
                  >
                    {playing ? <Pause size={14} /> : <Play size={14} />}
                    <span>{playing ? 'To‘xtatish' : 'Davom etish'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleRestart}
                    title="Boshidan tinglash"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>

                {location.pathname === '/login' && (
                  <Link to="/register" className="vg-reg-link">
                    <span>Ro‘yxatdan o‘tish</span>
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          )}

          {mode === 'minimized' && (
            <button
              type="button"
              className="vg-pill-btn"
              onClick={startPlayback}
              title="Ovozli qo‘llanmani tinglash"
            >
              <Volume2 size={16} />
              <span>Ovozli qo‘llanma</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}
