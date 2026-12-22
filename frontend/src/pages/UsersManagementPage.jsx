import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  UserPlus,
  Trash2,
  KeyRound,
  Shield,
  Ban,
  CheckCircle2,
  X
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

const ROLE_BADGE = {
  superadmin: { label: 'Superadmin', cls: 'badge-purple' },
  admin: { label: 'Admin', cls: 'badge-indigo' },
  student: { label: 'O\'quvchi', cls: 'badge-slate' }
};

export default function UsersManagementPage() {
  const { user: currentUser } = useAuth();
  const { notify } = useToast();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    role: 'student'
  });

  // Reset password modal
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (roleFilter) params.set('role', roleFilter);
      const data = await api.get(`/api/users?${params.toString()}`);
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/api/users', newUser);
      notify('Yangi foydalanuvchi yaratildi', 'success');
      setShowCreate(false);
      setNewUser({ full_name: '', username: '', email: '', password: '', role: 'student' });
      loadUsers();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (target, nextRole) => {
    try {
      const res = await api.patch(`/api/users/${target.id}`, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.user : u)));
      notify(`${target.full_name} roli yangilandi`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleToggleActive = async (target) => {
    try {
      const res = await api.patch(`/api/users/${target.id}`, { is_active: !target.is_active });
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.user : u)));
      notify(
        res.user.is_active ? 'Foydalanuvchi faollashtirildi' : 'Foydalanuvchi bloklandi',
        'success'
      );
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetting(true);
    try {
      await api.patch(`/api/users/${resetTarget.id}`, { password: newPassword });
      notify(`${resetTarget.full_name} paroli yangilandi`, 'success');
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleDelete = async (target) => {
    if (!window.confirm(`"${target.full_name}" (@${target.username}) hisobini o'chirasizmi?`)) {
      return;
    }
    try {
      await api.delete(`/api/users/${target.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      notify('Foydalanuvchi o\'chirildi', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Foydalanuvchilar boshqaruvi</h1>
          <p>Superadmin paneli — barcha hisoblarni ko'rish, rollar berish va boshqarish</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <UserPlus size={17} />
          <span>Yangi foydalanuvchi</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box input-with-icon">
          <Search size={17} />
          <input
            type="text"
            className="input"
            placeholder="Ism, username yoki email bo'yicha qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 180 }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">Barcha rollar</option>
          <option value="superadmin">Superadmin</option>
          <option value="admin">Admin</option>
          <option value="student">O'quvchi</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <span>Foydalanuvchilar yuklanmoqda...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <Shield size={42} />
            <h3>Foydalanuvchilar topilmadi</h3>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Foydalanuvchi</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Holat</th>
                  <th>Urinishlar</th>
                  <th>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = Number(u.id) === Number(currentUser?.id);
                  const rb = ROLE_BADGE[u.role] || ROLE_BADGE.student;
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>
                          {u.full_name} {isSelf && <span className="badge badge-amber">Siz</span>}
                        </strong>
                        <div style={{ fontSize: 12.5, color: '#64748b' }}>@{u.username}</div>
                      </td>
                      <td style={{ fontSize: 13.5 }}>{u.email}</td>
                      <td>
                        <select
                          className="select"
                          style={{ width: 140, padding: '6px 8px', fontSize: 13 }}
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                        >
                          <option value="student">O'quvchi</option>
                          <option value="admin">Admin</option>
                          <option value="superadmin">Superadmin</option>
                        </select>
                      </td>
                      <td>
                        {u.is_active ? (
                          <span className="badge badge-green">Faol</span>
                        ) : (
                          <span className="badge badge-red">Bloklangan</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${rb.cls}`}>{u.attempt_count} ta</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setResetTarget(u);
                              setNewPassword('');
                            }}
                            title="Parolni almashtirish"
                          >
                            <KeyRound size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isSelf}
                            onClick={() => handleToggleActive(u)}
                            title={u.is_active ? 'Bloklash' : 'Faollashtirish'}
                          >
                            {u.is_active ? <Ban size={14} /> : <CheckCircle2 size={14} />}
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost-danger btn-sm"
                            disabled={isSelf}
                            onClick={() => handleDelete(u)}
                            title="O'chirish"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Yangi foydalanuvchi yaratish</h3>
              <button className="icon-btn" onClick={() => setShowCreate(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="form-group">
                <label>To'liq ism</label>
                <input
                  type="text"
                  className="input"
                  required
                  value={newUser.full_name}
                  onChange={(e) => setNewUser((p) => ({ ...p, full_name: e.target.value }))}
                />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    className="input"
                    required
                    value={newUser.username}
                    onChange={(e) => setNewUser((p) => ({ ...p, username: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Rol</label>
                  <select
                    className="select"
                    value={newUser.role}
                    onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                  >
                    <option value="student">O'quvchi</option>
                    <option value="admin">Admin</option>
                    <option value="superadmin">Superadmin</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  className="input"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Parol (kamida 6 ta belgi)</label>
                <input
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={newUser.password}
                  onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreate(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? <span className="spinner spinner-sm" /> : <UserPlus size={16} />}
                  <span>Yaratish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resetTarget && (
        <div className="modal-overlay" onClick={() => setResetTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Parolni yangilash</h3>
              <button className="icon-btn" onClick={() => setResetTarget(null)}>
                <X size={20} />
              </button>
            </div>
            <p style={{ marginTop: 0, fontSize: 14, color: '#475569' }}>
              <strong>{resetTarget.full_name}</strong> (@{resetTarget.username}) uchun yangi parol
              belgilang:
            </p>
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label>Yangi parol</label>
                <input
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  placeholder="Kamida 6 ta belgi"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setResetTarget(null)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary" disabled={resetting}>
                  {resetting ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
