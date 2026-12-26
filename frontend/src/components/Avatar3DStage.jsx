import { useRef, useState } from 'react';
import { Sparkles, Volume2, Mic } from 'lucide-react';

const EMOTION_META = {
  happy: { label: 'Quvnoq', color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.45)' },
  empathetic: { label: 'Samimiy', color: '#f472b6', glow: 'rgba(244, 114, 182, 0.42)' },
  excited: { label: 'Hayajonda', color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.48)' },
  thinking: { label: 'O‘ylamoqda', color: '#a78bfa', glow: 'rgba(167, 139, 250, 0.45)' },
  encouraging: { label: 'Ruhlantiruvchi', color: '#34d399', glow: 'rgba(52, 211, 153, 0.45)' },
  playful: { label: 'Qiziqarli', color: '#fb923c', glow: 'rgba(251, 146, 60, 0.45)' }
};

export default function Avatar3DStage({
  speaking = false,
  listening = false,
  thinking = false,
  audioLevel = 0,
  emotion = 'happy',
  userMood = '',
  streak = 0
}) {
  const stageRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const meta = EMOTION_META[emotion] || EMOTION_META.happy;
  const scaleBoost = speaking ? 1 + Math.min(0.06, audioLevel * 0.08) : listening ? 1.03 : 1;
  const glowColor = listening ? '#ef4444' : thinking ? '#a78bfa' : meta.color;
  const glowRgba = listening
    ? 'rgba(239, 68, 68, 0.48)'
    : thinking
      ? 'rgba(167, 139, 250, 0.45)'
      : meta.glow;

  const statusText = listening
    ? 'Sizni tinglayapman...'
    : thinking
      ? 'Javob tayyorlayapman...'
      : speaking
        ? 'Gapiryapman...'
        : 'Suhbatga tayyor';

  const handleMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 14 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const bars = [0.42, 0.72, 0.95, 0.65, 1.0, 0.68, 0.92, 0.7, 0.45];

  return (
    <div
      ref={stageRef}
      className={`cmp-stage ${speaking ? 'is-speaking' : ''} ${listening ? 'is-listening' : ''} ${thinking ? 'is-thinking' : ''}`}
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
      style={{
        '--cmp-accent': glowColor,
        '--cmp-glow': glowRgba,
        '--cmp-level': audioLevel.toFixed(3)
      }}
    >
      {/* Top Stage Header */}
      <div className="cmp-stage-top">
        <div className="cmp-identity-pill">
          <Sparkles size={13} />
          <span>Bekzod · 19 yosh</span>
        </div>
        <div className="cmp-status-pill">
          {listening ? <Mic size={13} /> : speaking ? <Volume2 size={13} /> : <span className="cmp-live-dot" />}
          <span>{statusText}</span>
        </div>
      </div>

      {/* 3D Perspective Sphere & Avatar */}
      <div className="cmp-3d-viewport">
        <div
          className="cmp-3d-card"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${scaleBoost})`
          }}
        >
          {/* Ambient aura & orbital 3D rings */}
          <div className="cmp-aura" />
          <div className="cmp-orbit cmp-orbit-1" />
          <div className="cmp-orbit cmp-orbit-2" />

          {/* Audio-reactive circular frame */}
          <div className="cmp-avatar-ring">
            <img
              src="/companion/bekzod-avatar.jpg"
              alt="Bekzod — 3D AI Suhbatdosh"
              className="cmp-avatar-img"
            />
          </div>
        </div>
      </div>

      {/* Live 9-bar 3D Audio Equalizer */}
      <div className="cmp-equalizer" aria-hidden="true">
        {bars.map((mult, i) => {
          const activeH = speaking
            ? Math.max(8, Math.min(38, 8 + audioLevel * 38 * mult))
            : listening
              ? 12 + (i % 3) * 6
              : thinking
                ? 9 + ((i + 1) % 2) * 7
                : 6;
          return (
            <span
              key={i}
              style={{
                height: `${activeH}px`,
                animationDelay: `${i * 0.08}s`
              }}
            />
          );
        })}
      </div>

      {/* Bottom Mood & Streak Bar */}
      <div className="cmp-stage-bottom">
        <span className="cmp-mood-badge">
          <i style={{ background: meta.color }} />
          Bekzod: <strong>{meta.label}</strong>
        </span>
        {userMood && (
          <span className="cmp-mood-badge">
            Kayfiyatingiz: <strong>{userMood}</strong>
          </span>
        )}
        {streak > 0 && (
          <span className="cmp-streak-badge">🔥 {streak}</span>
        )}
      </div>
    </div>
  );
}
