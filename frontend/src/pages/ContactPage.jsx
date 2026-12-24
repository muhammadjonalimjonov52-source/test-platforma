import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  MapPin,
  Phone,
  Save,
  GraduationCap,
  ArrowLeft,
  MessageCircle,
  Settings2,
  Check
} from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';

export function TelegramIcon({ size = 22, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 240"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tgGradIcon" x1="120" y1="0" x2="120" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#37aee2" />
          <stop offset="1" stopColor="#1e96c8" />
        </linearGradient>
      </defs>
      <circle cx="120" cy="120" r="120" fill="url(#tgGradIcon)" />
      <path
        d="M179 72L157.4 174.1c-1.6 7.2-5.9 9-12 5.6l-33-24.3-15.9 15.3c-1.8 1.8-3.3 3.3-6.7 3.3l2.4-33.6 61.1-55.2c2.7-2.4-.6-3.7-4.1-1.3L73.7 131.6 41.1 121.4c-7.1-2.2-7.2-7.1 1.5-10.5l127.6-49.2c5.9-2.1 11.1 1.4 8.8 10.3z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function InstagramIcon({ size = 22, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 240"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="igGradIcon" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285aeb" />
        </radialGradient>
      </defs>
      <rect width="240" height="240" rx="56" fill="url(#igGradIcon)" />
      <rect
        x="48"
        y="48"
        width="144"
        height="144"
        rx="40"
        fill="none"
        stroke="#ffffff"
        strokeWidth="15"
      />
      <circle cx="120" cy="120" r="34" fill="none" stroke="#ffffff" strokeWidth="15" />
      <circle cx="164" cy="76" r="10.5" fill="#ffffff" />
    </svg>
  );
}

function VerifiedBadge({ size = 18 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-label="Tasdiqlangan profil"
    >
      <path
        fill="#0095f6"
        d="M12 1.75l2.63 2.01 3.31-.12 1.07 3.14 2.75 1.85-1.15 3.11 1.15 3.11-2.75 1.85-1.07 3.14-3.31-.12L12 22.25l-2.63-2.01-3.31.12-1.07-3.14-2.75-1.85 1.15-3.11-1.15-3.11 2.75-1.85 1.07-3.14 3.31.12L12 1.75z"
      />
      <path
        d="M8.5 12.2l2.3 2.3 4.8-5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DEFAULT_CONTACT = {
  name: 'Muhammadjon',
  role: 'Test Platforma muallifi · Videographer',
  location: 'Andijon • Namangan',
  bio: 'Oddiy lahzalar — unutilmas kadrlarda. Platforma bo‘yicha savol, taklif va hamkorlik uchun quyidagi rasmiy sahifalarim orqali bog‘lanishingiz mumkin.',
  telegram_label: 'Muhammadjon',
  telegram_username: 'mukhammed_official',
  telegram_url: 'https://t.me/mukhammed_official',
  instagram_username: 'mukhammed_official',
  instagram_url: 'https://instagram.com/mukhammed_official',
  phone: ''
};

export default function ContactPage({ inAdmin = false, standalone = false }) {
  const { notify } = useToast();
  const [contact, setContact] = useState(DEFAULT_CONTACT);
  const [form, setForm] = useState(DEFAULT_CONTACT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/settings/contact');
        if (res.ok) {
          const data = await res.json();
          if (active && data?.contact) {
            setContact(data.contact);
            setForm(data.contact);
          }
        }
      } catch {
        // fall back to default contact cards
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/api/settings/contact', form);
      setContact(res.contact);
      setForm(res.contact);
      notify("Bog'lanish ma'lumotlari saqlandi!", 'success');
    } catch (err) {
      notify(err.message || "Saqlashda xatolik yuz berdi", 'error');
    } finally {
      setSaving(false);
    }
  };

  const innerContent = (
    <div className={standalone ? 'contact-standalone-inner' : ''}>
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageCircle size={26} color="#4f46e5" />
            <span>Bog'lanish</span>
          </h1>
          <p>
            Savol, taklif, hamkorlik yoki texnik yordam uchun muallif bilan to'g'ridan-to'g'ri
            Telegram va Instagram orqali bog'laning
          </p>
        </div>
        {standalone && (
          <Link to="/login" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Tizimga kirish</span>
          </Link>
        )}
      </div>

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <span>Profil ma'lumotlari yuklanmoqda...</span>
        </div>
      ) : (
        <>
          <div className="contact-profiles-grid">
            {/* Telegram Profile Card */}
            <article className="contact-profile-card telegram">
              <div className="contact-card-banner telegram">
                <div className="contact-banner-label">
                  <TelegramIcon size={20} />
                  <span>Telegram</span>
                </div>
              </div>

              <div className="contact-card-body">
                <div className="contact-avatar-wrap telegram">
                  <img
                    src="/contact/telegram-avatar.png"
                    alt={`${contact.telegram_label} — Telegram profil`}
                    className="contact-avatar-img"
                  />
                  <span className="contact-online-dot" title="Onlayn" />
                  <span className="contact-avatar-badge">
                    <TelegramIcon size={28} />
                  </span>
                </div>

                <div className="contact-profile-head">
                  <h2>{contact.telegram_label}</h2>
                  <span className="contact-status-text telegram">Onlayn · в сети</span>
                </div>

                <div className="contact-handle-pill telegram">
                  @{contact.telegram_username}
                </div>

                <p className="contact-card-bio">
                  {contact.bio ||
                    "Platforma bo'yicha savol, yangi test qo'shish yoki texnik yordam uchun Telegram orqali yozishingiz mumkin."}
                </p>

                <div className="contact-platform-footer">
                  <div className="contact-platform-tag telegram">
                    <TelegramIcon size={22} />
                    <span>Telegram profil</span>
                  </div>
                  <a
                    href={contact.telegram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-cta-btn telegram"
                  >
                    <TelegramIcon size={19} />
                    <span>Telegramda yozish</span>
                    <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            </article>

            {/* Instagram Profile Card */}
            <article className="contact-profile-card instagram">
              <div className="contact-card-banner instagram">
                <div className="contact-banner-label">
                  <InstagramIcon size={20} />
                  <span>Instagram</span>
                </div>
              </div>

              <div className="contact-card-body">
                <div className="contact-avatar-wrap instagram">
                  <div className="contact-story-ring">
                    <img
                      src="/contact/instagram-avatar.jpg"
                      alt={`${contact.instagram_username} — Instagram profil`}
                      className="contact-avatar-img"
                    />
                  </div>
                  <span className="contact-avatar-badge">
                    <InstagramIcon size={28} />
                  </span>
                </div>

                <div className="contact-profile-head">
                  <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span>{contact.instagram_username}</span>
                    <VerifiedBadge size={19} />
                  </h2>
                  <span className="contact-status-text instagram">{contact.role}</span>
                </div>

                {contact.location && (
                  <div className="contact-location-row">
                    <MapPin size={14} />
                    <span>{contact.location}</span>
                  </div>
                )}

                <div className="contact-ig-stats">
                  <div>
                    <strong>40</strong>
                    <span>post</span>
                  </div>
                  <div>
                    <strong>1,535</strong>
                    <span>obunachi</span>
                  </div>
                  <div>
                    <strong>215</strong>
                    <span>obuna</span>
                  </div>
                </div>

                <p className="contact-card-bio">
                  Oddiy lahzalar — unutilmas kadrlarda. 🎬 Mobilografiya | Videografiya.
                </p>

                <div className="contact-platform-footer">
                  <div className="contact-platform-tag instagram">
                    <InstagramIcon size={22} />
                    <span>Instagram profil</span>
                  </div>
                  <a
                    href={contact.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-cta-btn instagram"
                  >
                    <InstagramIcon size={19} />
                    <span>Instagramga o'tish</span>
                    <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            </article>
          </div>

          {contact.phone && (
            <div className="card contact-phone-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="contact-phone-icon">
                  <Phone size={20} />
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: 15 }}>Telefon orqali aloqa</strong>
                  <span style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>
                    {contact.phone}
                  </span>
                </div>
              </div>
              <a
                href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                className="btn btn-primary"
              >
                <Phone size={16} />
                <span>Qo'ng'iroq qilish</span>
              </a>
            </div>
          )}

          {inAdmin && (
            <div className="card" style={{ marginTop: 24 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 16
                }}
              >
                <Settings2 size={20} color="#4f46e5" />
                <div>
                  <h2 style={{ margin: 0, fontSize: 17 }}>Bog'lanish ma'lumotlarini tahrirlash</h2>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
                    O'zgartirgan Telegram va Instagram havolalaringiz barcha o'quvchilarga darhol
                    ko'rinadi
                  </p>
                </div>
              </div>

              <form onSubmit={handleSave}>
                <div className="contact-admin-grid">
                  <div className="form-group">
                    <label>Telegram profil nomi</label>
                    <input
                      type="text"
                      className="input"
                      value={form.telegram_label}
                      onChange={(e) => setForm({ ...form, telegram_label: e.target.value })}
                      placeholder="Muhammadjon"
                    />
                  </div>
                  <div className="form-group">
                    <label>Telegram username (@ siz)</label>
                    <input
                      type="text"
                      className="input"
                      value={form.telegram_username}
                      onChange={(e) => setForm({ ...form, telegram_username: e.target.value })}
                      placeholder="mukhammed_official"
                    />
                  </div>
                  <div className="form-group">
                    <label>Telegram havola (URL)</label>
                    <input
                      type="text"
                      className="input"
                      value={form.telegram_url}
                      onChange={(e) => setForm({ ...form, telegram_url: e.target.value })}
                      placeholder="https://t.me/mukhammed_official"
                    />
                  </div>

                  <div className="form-group">
                    <label>Instagram username (@ siz)</label>
                    <input
                      type="text"
                      className="input"
                      value={form.instagram_username}
                      onChange={(e) => setForm({ ...form, instagram_username: e.target.value })}
                      placeholder="mukhammed_official"
                    />
                  </div>
                  <div className="form-group">
                    <label>Instagram havola (URL)</label>
                    <input
                      type="text"
                      className="input"
                      value={form.instagram_url}
                      onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                      placeholder="https://instagram.com/mukhammed_official"
                    />
                  </div>
                  <div className="form-group">
                    <label>Telefon raqami (ixtiyoriy)</label>
                    <input
                      type="text"
                      className="input"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+998 90 123 45 67"
                    />
                  </div>

                  <div className="form-group">
                    <label>Kasb / lavozim (Instagram tagida)</label>
                    <input
                      type="text"
                      className="input"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Hudud / manzil</label>
                    <input
                      type="text"
                      className="input"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Qisqa ma'lumot (bio)</label>
                  <textarea
                    className="input"
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? <Check size={16} /> : <Save size={16} />}
                    <span>{saving ? 'Saqlanmoqda...' : "O'zgarishlarni saqlash"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (standalone) {
    return (
      <div className="contact-standalone-page">
        <header className="contact-standalone-topbar">
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon">
              <GraduationCap size={20} />
            </div>
            <span style={{ color: '#0f172a', fontWeight: 700 }}>Test Platforma</span>
          </div>
          <Link to="/login" className="btn btn-outline btn-sm">
            Kirish sahifasi
          </Link>
        </header>
        {innerContent}
      </div>
    );
  }

  return innerContent;
}
