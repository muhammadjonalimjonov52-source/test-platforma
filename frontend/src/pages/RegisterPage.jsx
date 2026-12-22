import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  User,
  Mail,
  Lock,
  AtSign,
  AlertCircle,
  UserPlus,
  CheckCircle2,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Parol kamida 6 ta belgidan iborat bo\'lishi kerak');
      return;
    }
    if (form.password !== form.confirm_password) {
      setError('Parol va tasdiqlash paroli bir xil emas');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Ro\'yxatdan o\'tishda xatolik');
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
          <h1>Yangi hisob yarating va bilimlaringizni sinang</h1>
          <p>
            Ro'yxatdan o'tganingizdan so'ng darhol barcha ochiq testlarni topshirishingiz,
            natijalaringizni kuzatishingiz va xatolaringiz bo'yicha tushuntirishlarni ko'rishingiz mumkin.
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <CheckCircle2 size={18} color="#a5b4fc" />
              <span>Tezkor registratsiya va xavfsiz avtorizatsiya</span>
            </div>
            <div className="auth-feature">
              <CheckCircle2 size={18} color="#a5b4fc" />
              <span>Real vaqt taymeri bilan qulay test oynasi</span>
            </div>
            <div className="auth-feature">
              <CheckCircle2 size={18} color="#a5b4fc" />
              <span>Har bir urinish bo'yicha batafsil tahlil</span>
            </div>
          </div>
        </div>

        <div className="auth-hero-foot">© 2026 Test Platforma · Barcha huquqlar himoyalangan</div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mode-tabs">
            <Link to="/login" className="auth-mode-tab">
              Kirish
            </Link>
            <Link to="/register" className="auth-mode-tab active">
              Ro'yxatdan o'tish
            </Link>
          </div>

          <h2>Ro'yxatdan o'tish</h2>
          <p className="subtitle">Platformada yangi o'quvchi hisobini yarating</p>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="full_name">To'liq ism (F.I.O)</label>
              <div className="input-with-icon">
                <User size={17} />
                <input
                  id="full_name"
                  type="text"
                  className="input"
                  placeholder="Masalan: Valiyev Ali"
                  value={form.full_name}
                  onChange={(e) => update('full_name', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="username">Username (login)</label>
              <div className="input-with-icon">
                <AtSign size={17} />
                <input
                  id="username"
                  type="text"
                  className="input"
                  placeholder="Masalan: ali_valiyev"
                  value={form.username}
                  onChange={(e) => update('username', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email manzil</label>
              <div className="input-with-icon">
                <Mail size={17} />
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="ali@example.com"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="reg-password">Parol</label>
                <div className="input-with-icon">
                  <Lock size={17} />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input has-toggle"
                    placeholder="Kamida 6 belgi"
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko\'rsatish'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="confirm-password">Tasdiqlash</label>
                <div className="input-with-icon">
                  <Lock size={17} />
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="input has-toggle"
                    placeholder="Qayta kiriting"
                    value={form.confirm_password}
                    onChange={(e) => update('confirm_password', e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Parolni yashirish' : 'Parolni ko\'rsatish'}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? <span className="spinner spinner-sm" /> : <UserPlus size={18} />}
              <span>{submitting ? 'Yaratilmoqda...' : 'Ro\'yxatdan o\'tish'}</span>
            </button>
          </form>

          <div className="auth-switch">
            Allaqachon hisobingiz bormi? <Link to="/login">Tizimga kirish</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
