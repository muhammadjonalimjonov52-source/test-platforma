import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  User,
  Lock,
  AlertCircle,
  FileUp,
  Code2,
  ShieldCheck,
  LogIn,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { TelegramIcon, InstagramIcon } from './ContactPage.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(identifier.trim(), password);
      if (loggedUser.role === 'superadmin' || loggedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Kirishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <section className="auth-hero">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={24} />
          </div>
          <span>Test Platforma</span>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1>Zamonaviy onlayn test va baholash platformasi</h1>
          <p>
            Bilimlaringizni sinab ko'ring, rasmli va kodli savollarga javob bering hamda har bir
            urinish bo'yicha batafsil tahlil va izohlarni darhol ko'ring.
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <FileUp size={18} color="#a5b4fc" />
              <span>Qulay test oynasi va real vaqt taymeri</span>
            </div>
            <div className="auth-feature">
              <Code2 size={18} color="#a5b4fc" />
              <span>Rasmli va kodli savollarni qo'llab-quvvatlash</span>
            </div>
            <div className="auth-feature">
              <ShieldCheck size={18} color="#a5b4fc" />
              <span>Xavfsiz avtorizatsiya va aniq natijalar tahlili</span>
            </div>
          </div>
        </div>

        <div className="auth-hero-foot">© 2026 Test Platforma · Barcha huquqlar himoyalangan</div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mode-tabs">
            <Link to="/login" className="auth-mode-tab active">
              Kirish
            </Link>
            <Link to="/register" className="auth-mode-tab">
              Ro'yxatdan o'tish
            </Link>
          </div>

          <h2>Tizimga kirish</h2>
          <p className="subtitle">
            Davom etish uchun login (username yoki email) va parolingizni kiriting
          </p>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="identifier">Username yoki Email</label>
              <div className="input-with-icon">
                <User size={17} />
                <input
                  id="identifier"
                  type="text"
                  className="input"
                  placeholder="Masalan: ali_valiyev"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Parol</label>
              <div className="input-with-icon">
                <Lock size={17} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input has-toggle"
                  placeholder="Parolingizni kiriting"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko\'rsatish'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? <span className="spinner spinner-sm" /> : <LogIn size={18} />}
              <span>{submitting ? 'Tekshirilmoqda...' : 'Kirish'}</span>
            </button>
          </form>

          <div className="auth-switch">
            Hisobingiz yo'qmi? <Link to="/register">Ro'yxatdan o'tish</Link>
          </div>
          <div className="auth-switch" style={{ marginTop: 10, fontSize: 13 }}>
            <Link to="/verify">Sertifikat haqiqiyligini tekshirish</Link>
          </div>
          <div className="auth-contact-bar">
            <Link
              to="/contact"
              style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}
            >
              Bog'lanish
            </Link>
            <div className="auth-contact-links">
              <a
                href="https://t.me/mukhammed_official"
                target="_blank"
                rel="noopener noreferrer"
                className="auth-contact-chip"
                title="Telegram"
              >
                <TelegramIcon size={16} />
                <span>Telegram</span>
              </a>
              <a
                href="https://instagram.com/mukhammed_official"
                target="_blank"
                rel="noopener noreferrer"
                className="auth-contact-chip"
                title="Instagram"
              >
                <InstagramIcon size={16} />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
