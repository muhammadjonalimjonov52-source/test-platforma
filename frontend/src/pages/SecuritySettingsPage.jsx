import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  CopyX,
  EyeOff,
  MonitorOff,
  Save,
  CheckCheck,
  Eye,
  AlertTriangle,
  Camera
} from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime())
    ? dateStr
    : d.toLocaleString('uz-UZ', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
}

export default function SecuritySettingsPage() {
  const { notify } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [applyingAll, setApplyingAll] = useState(false);
  const [updatingTestId, setUpdatingTestId] = useState(null);
  const [error, setError] = useState('');

  const [globalForm, setGlobalForm] = useState({
    prevent_copy: true,
    screenshot_protection: true,
    camera_proctoring: true,
    max_tab_switches: 3
  });
  const [tests, setTests] = useState([]);
  const [stats, setStats] = useState({
    total_flagged: 0,
    warned_count: 0,
    penalized_count: 0,
    disqualified_count: 0
  });
  const [violations, setViolations] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/settings/security');
      setGlobalForm({
        prevent_copy: res.global.prevent_copy,
        screenshot_protection: res.global.screenshot_protection,
        camera_proctoring: res.global.camera_proctoring !== false,
        max_tab_switches: res.global.max_tab_switches
      });
      setTests(res.tests || []);
      setStats(res.stats || {});
      setViolations(res.recent_violations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveGlobal = async (applyToAll) => {
    if (applyToAll) setApplyingAll(true);
    else setSavingGlobal(true);
    setError('');
    try {
      const res = await api.put('/api/settings/security', {
        prevent_copy: globalForm.prevent_copy,
        screenshot_protection: globalForm.screenshot_protection,
        camera_proctoring: globalForm.camera_proctoring,
        max_tab_switches: Number(globalForm.max_tab_switches),
        apply_to_all_tests: applyToAll
      });
      setGlobalForm(res.global);
      setTests(res.tests || []);
      setStats(res.stats || {});
      setViolations(res.recent_violations || []);
      notify(
        applyToAll
          ? 'Xavfsizlik sozlamalari saqlandi va barcha testlarga qo\'llanildi!'
          : 'Standart xavfsizlik sozlamalari saqlandi!',
        'success'
      );
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setSavingGlobal(false);
      setApplyingAll(false);
    }
  };

  const patchTestSecurity = async (testId, patch) => {
    setUpdatingTestId(testId);
    try {
      const res = await api.patch(`/api/tests/${testId}/security`, patch);
      setTests((prev) =>
        prev.map((t) =>
          t.id === testId
            ? {
                ...t,
                prevent_copy: res.prevent_copy,
                screenshot_protection: res.screenshot_protection,
                camera_proctoring: res.camera_proctoring,
                max_tab_switches: res.max_tab_switches
              }
            : t
        )
      );
      notify('Test xavfsizlik sozlamasi yangilandi', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUpdatingTestId(null);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Xavfsizlik sozlamalari yuklanmoqda...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Xavfsizlik nazorati (Anti-Cheat)</h1>
          <p>
            Test topshirishda skrinshot, nusxa olish va brauzerda qo'shimcha oyna ochishni
            boshqarish paneli
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Global Controls */}
      <div className="card" style={{ marginBottom: 22 }}>
        <h2 className="card-title">
          <ShieldCheck size={19} color="#4f46e5" />
          <span>Umumiy xavfsizlik qoidalari</span>
        </h2>

        <div className="sec-control-grid">
          {/* Screenshot toggle */}
          <div
            className={`sec-control-card ${
              globalForm.screenshot_protection ? 'protected' : 'allowed'
            }`}
          >
            <div className="sec-control-head">
              <div className="sec-control-icon">
                <EyeOff size={20} />
              </div>
              <label className="toggle-switch" title="Skrinshot himoyasini yoqish/o'chirish">
                <input
                  type="checkbox"
                  checked={globalForm.screenshot_protection}
                  onChange={(e) =>
                    setGlobalForm((p) => ({ ...p, screenshot_protection: e.target.checked }))
                  }
                />
                <span className="toggle-slider" />
              </label>
            </div>
            <h3>Skrinshot (rasmga olish)</h3>
            <p>
              PrintScreen, snipping tugmalari, fokus yo'qolganda yoki chop etishda ekran qora fon
              bilan yopiladi va suv belgisi chiqadi.
            </p>
            <div className="sec-control-status">
              {globalForm.screenshot_protection ? (
                <span className="badge badge-red">Ruxsat yo'q (Qora ekran)</span>
              ) : (
                <span className="badge badge-green">Ruxsat bor</span>
              )}
            </div>
          </div>

          {/* Copy toggle */}
          <div
            className={`sec-control-card ${globalForm.prevent_copy ? 'protected' : 'allowed'}`}
          >
            <div className="sec-control-head">
              <div className="sec-control-icon">
                <CopyX size={20} />
              </div>
              <label className="toggle-switch" title="Nusxa olish cheklovini yoqish/o'chirish">
                <input
                  type="checkbox"
                  checked={globalForm.prevent_copy}
                  onChange={(e) =>
                    setGlobalForm((p) => ({ ...p, prevent_copy: e.target.checked }))
                  }
                />
                <span className="toggle-slider" />
              </label>
            </div>
            <h3>Nusxa olish (Copy / Paste)</h3>
            <p>
              Matn belgilash, nusxalash (Ctrl+C), o'ng tugma, rasmlarni sudrab olish va DevTools
              tugmalari bloklanadi.
            </p>
            <div className="sec-control-status">
              {globalForm.prevent_copy ? (
                <span className="badge badge-red">Ruxsat yo'q (Bloklangan)</span>
              ) : (
                <span className="badge badge-green">Ruxsat bor</span>
              )}
            </div>
          </div>

          {/* Tab switch limit */}
          <div
            className={`sec-control-card ${
              globalForm.max_tab_switches > 0 ? 'protected' : 'allowed'
            }`}
          >
            <div className="sec-control-head">
              <div className="sec-control-icon">
                <MonitorOff size={20} />
              </div>
              <label className="toggle-switch" title="Oyna nazoratini yoqish/o'chirish">
                <input
                  type="checkbox"
                  checked={globalForm.max_tab_switches > 0}
                  onChange={(e) =>
                    setGlobalForm((p) => ({
                      ...p,
                      max_tab_switches: e.target.checked ? 3 : 0
                    }))
                  }
                />
                <span className="toggle-slider" />
              </label>
            </div>
            <h3>Qo'shimcha brauzer oynasi / tab</h3>
            <p>
              Foydalanuvchi boshqa oyna yoki tab ochganda avtomatik nazorat va ogohlantirish
              tizimi.
            </p>
            <div className="sec-control-status" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {globalForm.max_tab_switches > 0 ? (
                <>
                  <span className="badge badge-amber">Nazorat faol</span>
                  <select
                    className="select"
                    style={{ width: 'auto', padding: '5px 10px', fontSize: 13 }}
                    value={globalForm.max_tab_switches}
                    onChange={(e) =>
                      setGlobalForm((p) => ({
                        ...p,
                        max_tab_switches: Number(e.target.value)
                      }))
                    }
                  >
                    <option value={2}>2 martada yakunlash</option>
                    <option value={3}>3 martada yakunlash</option>
                    <option value={4}>4 martada yakunlash</option>
                    <option value={5}>5 martada yakunlash</option>
                  </select>
                </>
              ) : (
                <span className="badge badge-green">O'chirilgan (Ruxsat bor)</span>
              )}
            </div>
          </div>

          {/* AI Camera Proctoring card */}
          <div
            className={`sec-control-card ${
              globalForm.camera_proctoring ? 'protected' : 'allowed'
            }`}
          >
            <div className="sec-control-head">
              <div className="sec-control-icon">
                <Camera size={20} />
              </div>
              <label className="toggle-switch" title="AI kamera nazoratini yoqish/o'chirish">
                <input
                  type="checkbox"
                  checked={globalForm.camera_proctoring}
                  onChange={(e) =>
                    setGlobalForm((p) => ({ ...p, camera_proctoring: e.target.checked }))
                  }
                />
                <span className="toggle-slider" />
              </label>
            </div>
            <h3>Kamera nazorati (AI Proktering)</h3>
            <p>
              Old kamera orqali yonidagi 2-odam, ekranni rasmga olayotgan boshqa telefon yoki
              kamera berkitilishi aniqlansa ekran qorayadi (3 martada avto-yakun).
            </p>
            <div className="sec-control-status">
              {globalForm.camera_proctoring ? (
                <span className="badge badge-red">Faol (3 martada yakunlash)</span>
              ) : (
                <span className="badge badge-green">O'chirilgan</span>
              )}
            </div>
          </div>
        </div>

        <div className="sec-rule-steps">
          <div className="sec-rule-step warn">
            <strong>1-marta oyna ochish:</strong>
            <span>Ogohlantirish oynasi chiqadi (ball kamaytirilmaydi).</span>
          </div>
          <div className="sec-rule-step penalty">
            <strong>2-marta oyna ochish:</strong>
            <span>Natija past ko'rsatkichli jarimaga tushiriladi, sertifikat berilmaydi.</span>
          </div>
          <div className="sec-rule-step stop">
            <strong>{globalForm.max_tab_switches > 0 ? globalForm.max_tab_switches : 3}-marta (chegara):</strong>
            <span>Test avtomatik yakunlanadi va past ko'rsatkich (≤20%) bilan belgilanadi.</span>
          </div>
        </div>

        <div className="alert alert-info" style={{ marginTop: 16, marginBottom: 0 }}>
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 13, lineHeight: 1.55 }}>
            <strong>Telefonlarda skrinshot himoyasi:</strong> 3 barmoq bilan surish, ko'p barmoqli
            jest (<code>touchcancel</code>), ovoz tugmalari, ekran bo'lish (Split-Screen), ilovadan chiqish va
            ekran qisqarishida <strong>0ms qora ekran</strong> ishga tushadi hamda har bir savol
            ustida F.I.O + <code>@username</code> + vaqt suv belgisi ko'rinadi.
            <br />
            <em>Eslatma:</em> Android va iOS brauzerlari xavfsizlik sabab jismoniy{' '}
            <strong>Power + Volume Down</strong> tugmalari bosilishini veb-saytga bildirmaydi —
            buni 100% OS darajasida bloklash uchun alohida Android APK (<code>FLAG_SECURE</code>)
            kerak bo'ladi.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={savingGlobal || applyingAll}
            onClick={() => saveGlobal(false)}
          >
            {savingGlobal ? <span className="spinner spinner-sm" /> : <Save size={16} />}
            <span>Standart qilib saqlash</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={savingGlobal || applyingAll}
            onClick={() => saveGlobal(true)}
          >
            {applyingAll ? <span className="spinner spinner-sm" /> : <CheckCheck size={16} />}
            <span>Barcha testlarga hozir qo'llash</span>
          </button>
        </div>
      </div>

      {/* Per-Test Instant Security Control */}
      <div className="card" style={{ marginBottom: 22 }}>
        <h2 className="card-title">Har bir test bo'yicha tezkor boshqaruv</h2>
        {tests.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 12px' }}>
            <p style={{ margin: 0 }}>Hozircha testlar mavjud emas.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Test nomi</th>
                  <th>Savollar</th>
                  <th>Skrinshot</th>
                  <th>Nusxa olish</th>
                  <th>Kamera (AI)</th>
                  <th>Oyna almashtirish chegarasi</th>
                </tr>
              </thead>
              <tbody>
                {tests.map((t) => {
                  const busy = updatingTestId === t.id;
                  return (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.title}</strong>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          {t.category} · {t.is_published ? 'Faol' : 'Qoralama'}
                        </div>
                      </td>
                      <td>{t.question_count} ta</td>
                      <td>
                        <button
                          type="button"
                          disabled={busy}
                          className={`sec-pill-btn ${t.screenshot_protection ? 'blocked' : 'allowed'}`}
                          onClick={() =>
                            patchTestSecurity(t.id, {
                              screenshot_protection: !t.screenshot_protection
                            })
                          }
                        >
                          {t.screenshot_protection ? "Ruxsat yo'q" : 'Ruxsat bor'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={busy}
                          className={`sec-pill-btn ${t.prevent_copy ? 'blocked' : 'allowed'}`}
                          onClick={() =>
                            patchTestSecurity(t.id, { prevent_copy: !t.prevent_copy })
                          }
                        >
                          {t.prevent_copy ? "Ruxsat yo'q" : 'Ruxsat bor'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          disabled={busy}
                          className={`sec-pill-btn ${t.camera_proctoring ? 'blocked' : 'allowed'}`}
                          onClick={() =>
                            patchTestSecurity(t.id, {
                              camera_proctoring: !t.camera_proctoring
                            })
                          }
                        >
                          {t.camera_proctoring ? 'Faol' : "O'chirilgan"}
                        </button>
                      </td>
                      <td>
                        <select
                          className="select"
                          disabled={busy}
                          style={{ width: 150, padding: '6px 10px', fontSize: 13 }}
                          value={t.max_tab_switches}
                          onChange={(e) =>
                            patchTestSecurity(t.id, {
                              max_tab_switches: Number(e.target.value)
                            })
                          }
                        >
                          <option value={0}>O'chirilgan</option>
                          <option value={2}>2 marta</option>
                          <option value={3}>3 marta</option>
                          <option value={4}>4 marta</option>
                          <option value={5}>5 marta</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Violation Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon slate">
            <ShieldAlert size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.total_flagged}</div>
            <div className="stat-label">Jami qayd etilgan holatlar</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.warned_count}</div>
            <div className="stat-label">Ogohlantirilgan (1-marta)</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">
            <MonitorOff size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.penalized_count}</div>
            <div className="stat-label">Jarima qo'llangan</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">
            <ShieldAlert size={22} />
          </div>
          <div>
            <div className="stat-value">{stats.disqualified_count}</div>
            <div className="stat-label">Avto-yakunlangan</div>
          </div>
        </div>
      </div>

      {/* Recent Violations Log */}
      <div className="card">
        <h2 className="card-title">So'nggi qoidabuzarliklar jurnali</h2>
        {violations.length === 0 ? (
          <div className="empty-state" style={{ padding: '26px 12px' }}>
            <ShieldCheck size={38} />
            <p style={{ margin: '6px 0 0' }}>Hozircha birorta ham qoidabuzarlik qayd etilmagan.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Foydalanuvchi</th>
                  <th>Test nomi</th>
                  <th>Oyna / Kamera</th>
                  <th>Holat</th>
                  <th>Natija (asl → yakuniy)</th>
                  <th>Sana</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {violations.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.user_name}</strong>
                      <div style={{ fontSize: 12, color: '#64748b' }}>@{v.user_username}</div>
                    </td>
                    <td>{v.test_title}</td>
                    <td>
                      <div>
                        Oyna: <strong>{v.tab_switches}</strong> · Kamera:{' '}
                        <strong>{v.camera_violations || 0}</strong>
                      </div>
                    </td>
                    <td>
                      {v.cheating_status === 'disqualified' ? (
                        <span className="badge badge-red">Chetlatildi</span>
                      ) : v.cheating_status === 'penalized' ? (
                        <span className="badge badge-red">Jarima</span>
                      ) : (
                        <span className="badge badge-amber">Ogohlantirish</span>
                      )}
                    </td>
                    <td>
                      {v.original_percentage}% → <strong>{v.percentage}%</strong>
                    </td>
                    <td style={{ fontSize: 13, color: '#64748b', whiteSpace: 'nowrap' }}>
                      {formatDate(v.submitted_at)}
                    </td>
                    <td>
                      <Link to={`/admin/results/${v.id}`} className="btn btn-secondary btn-sm">
                        <Eye size={14} /> Ko'rish
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
