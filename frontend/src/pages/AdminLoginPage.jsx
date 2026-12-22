import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  Lock,
  AlertCircle,
  LogIn,
  Eye,
  EyeOff,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLoginPage() {
  const { user, adminLogin } = useAuth();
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
      await adminLogin(identifier.trim(), password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Admin panelga kirishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-auth-wrapper">
      <div className="admin-auth-card">
        <div className="admin-auth-icon">
          <ShieldCheck size={28} />
        </div>
        <div className="admin-auth-badge">Yopiq boshqaruv bo'limi</div>
        <h1>Admin Panel — Xavfsiz kirish</h1>
        <p className="admin-auth-subtitle">
          Bu sahifa faqat <strong>Admin</strong> va <strong>Superadmin</strong> huquqiga ega
          mas'ul xodimlar uchun mo'ljallangan.
        </p>

        {user && user.role === 'student' && (
          <div
            className="alert alert-info"
            style={{
              textAlign: 'left',
              background: 'rgba(99, 102, 241, 0.16)',
              borderColor: 'rgba(129, 140, 248, 0.35)',
              color: '#e0e7ff'
            }}
          >
            <span>
              Siz hozir o'quvchi hisobida (<strong>@{user.username}</strong>) kirgansiz. Admin
              panelga o'tish uchun quyida admin login va parolini kiriting.
            </span>
          </div>
        )}

        {error && (
          <div className="alert alert-error" style={{ textAlign: 'left' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div className="form-group">
            <label htmlFor="admin-identifier" style={{ color: '#e2e8f0' }}>
              Admin login yoki Email
            </label>
            <div className="input-with-icon">
              <User size={17} />
              <input
                id="admin-identifier"
                type="text"
                className="input admin-dark-input"
                placeholder="Username yoki email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                autoFocus
                autoComplete="username"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="admin-password" style={{ color: '#e2e8f0' }}>
              Parol
            </label>
            <div className="input-with-icon">
              <Lock size={17} />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="input admin-dark-input has-toggle"
                placeholder="Parolingizni kiriting"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle-btn"
                style={{ color: '#94a3b8' }}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko\'rsatish'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? <span className="spinner spinner-sm" /> : <LogIn size={18} />}
            <span>{submitting ? 'Tekshirilmoqda...' : 'Admin panelga kirish'}</span>
          </button>
        </form>

        <div className="admin-auth-foot">
          <Link to="/login">
            <ArrowLeft size={15} />
            <span>O'quvchi kirish oynasiga o'tish</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
