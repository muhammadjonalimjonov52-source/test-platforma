import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Volume2, Play, Pause, RotateCcw, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const AUDIO_SRC = '/audio/platform-overview.mp3';

const CAPTIONS = [
  {
    start: 0,
    text: 'Assalomu alaykum! Test Platforma shaxsiy kabinetingizga xush kelibsiz! Bosh sahifada statistikangiz va natijalaringizni kuzatishingiz mumkin.',
    link: { to: '/dashboard', label: 'Bosh sahifa' }
  },
  {
    start: 10,
    text: 'Testlar bo‘limida dasturlash, tarix, ona tili, matematika, biologiya va kimyo fanlaridan 300–400 talik test bazalari mavjud.',
    link: { to: '/tests', label: 'Testlar' }
  },
  {
    start: 21,
    text: 'Yopiq testlar bo‘limida yozma topshiriqlar avtomatik, esselar esa Google Gemini AI yordamida baholanadi.',
    link: { to: '/closed-tests', label: 'Yopiq testlar' }
  },
  {
    start: 29,
    text: 'Qo‘l yozma AI orqali amaliy, mustaqil ish va atrabotkalarni qo‘l yozuvi, formula va chizmalar bilan PDF qilib yaratishingiz mumkin.',
    link: { to: '/handwriting', label: 'Qo‘l yozma AI' }
  },
  {
    start: 40,
    text: 'Taqdimot AI real faktlar va zamonaviy dizayn bilan 5–20 slaydli taqdimotlarni tayyorlab beradi.',
    link: { to: '/presentations', label: 'Taqdimot AI' }
  },
  {
    start: 48,
    text: 'Imtihonlarga tayyorlanish va talabalik topshiriqlari uchun barcha qulayliklar bitta joyda. Sizga omad tilayman!',
    link: null
  }
];

function getActiveCaption(seconds) {
  let current = CAPTIONS[0];
  for (const item of CAPTIONS) {
    if (seconds >= item.start) {
      current = item;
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

export default function DashboardVoiceGuide() {
  const { user } = useAuth();
  const location = useLocation();

  const path = location.pathname;
  const isExamRoute = path.includes('/take');
  const isExcludedRoute =
    path === '/login' ||
    path === '/register' ||
    path.startsWith('/verify') ||
    path.startsWith('/admin') ||
    isExamRoute;
  const isEligiblePage = Boolean(user) && !isExcludedRoute;
  const dismissKey = user ? `tp_platform_guide_dismissed_${user.id}` : '';

  const audioRef = useRef(null);
  const [mode, setMode] = useState('prompt');
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(54);

  // Sync dismissed state per user when user changes (e.g. fresh login/register)
  useEffect(() => {
    if (!user) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setPlaying(false);
      setCurrentTime(0);
      setMode('prompt');
      return;
    }
    try {
      setMode(sessionStorage.getItem(dismissKey) === '1' ? 'minimized' : 'prompt');
    } catch {
      setMode('prompt');
    }
  }, [user, dismissKey]);

  // Stop audio when entering an active exam (/take) or admin/auth routes
  useEffect(() => {
    if (!isEligiblePage && audioRef.current) {
      audioRef.current.pause();
      if (!user || isExamRoute) {
        audioRef.current.currentTime = 0;
        setCurrentTime(0);
      }
      setPlaying(false);
    }
  }, [isEligiblePage, user, isExamRoute]);

  const startPlayback = () => {
    setMode('playing');
    if (dismissKey) {
      try {
        sessionStorage.removeItem(dismissKey);
      } catch {
        // ignore
      }
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.ended || audio.currentTime >= (audio.duration || 54) - 0.5) {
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
    if (dismissKey) {
      try {
        sessionStorage.setItem(dismissKey, '1');
      } catch {
        // ignore
      }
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

      {isEligiblePage && (
        <div className="vg-container no-print">
          {mode === 'prompt' && (
            <div className="vg-card vg-prompt-card" role="dialog" aria-label="Dastur bo‘yicha ovozli ta’rif">
              <div className="vg-prompt-head">
                <div className="vg-icon-badge pulse">
                  <Volume2 size={20} />
                </div>
                <div className="vg-prompt-text">
                  <strong>Dastur bo‘yicha ta’rif</strong>
                  <p>Dastur bo‘yicha qisqacha ta’rif beraymi?</p>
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
            <div className="vg-card vg-player-card" role="region" aria-label="Dastur bo‘yicha ovozli ta’rif">
              <div className="vg-player-head">
                <div className="vg-player-title">
                  <div className={`vg-wave ${playing ? 'active' : ''}`} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <strong>Dastur bo‘yicha ta’rif</strong>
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

              <div className="vg-caption">{activeCaption.text}</div>

              <div className="vg-progress-row">
                <span className="vg-time">{formatTime(currentTime)}</span>
                <input
                  type="range"
                  className="vg-seek"
                  min={0}
                  max={duration || 54}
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

                {activeCaption.link && location.pathname !== activeCaption.link.to && (
                  <Link to={activeCaption.link.to} className="vg-reg-link">
                    <span>{activeCaption.link.label}</span>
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
              title="Dastur bo‘yicha ovozli ta’rifni tinglash"
            >
              <Volume2 size={16} />
              <span>Dastur ta’rifi</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}
