import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  PlusSquare,
  BarChart3,
  Award,
  Users,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ShieldAlert,
  GraduationCap,
  Sparkles,
  FileEdit,
  MessageCircle,
  PenTool,
  Presentation,
  Newspaper,
  Mic
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLayout({ children }) {
  const { user, logout, isSuperadmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const initials = (user?.full_name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const closeSidebar = () => setSidebarOpen(false);
  const panelLabel = isSuperadmin ? 'Superadmin Panel' : 'Admin Panel';

  return (
    <div className="app-shell">
      <div className="mobile-topbar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon admin">
            <ShieldCheck size={19} />
          </div>
          <span>{panelLabel}</span>
        </div>
        <button className="icon-btn" onClick={() => setSidebarOpen((v) => !v)} aria-label="Menyu">
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon admin">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div>Test Platforma</div>
              <span className="admin-sidebar-badge">{panelLabel}</span>
            </div>
          </div>
          <button
            className="icon-btn"
            style={{ color: '#94a3b8', display: sidebarOpen ? 'inline-flex' : 'none' }}
            onClick={closeSidebar}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Boshqaruv</div>
          <NavLink to="/admin" end className="nav-link" onClick={closeSidebar}>
            <LayoutDashboard size={18} />
            <span>Boshqaruv paneli</span>
          </NavLink>
          <NavLink to="/admin/tests" end className="nav-link" onClick={closeSidebar}>
            <FileText size={18} />
            <span>Testlar boshqaruvi</span>
          </NavLink>
          <NavLink to="/admin/closed-tests" className="nav-link" onClick={closeSidebar}>
            <FileEdit size={18} />
            <span>Yopiq testlar</span>
          </NavLink>
          <NavLink to="/admin/tests/new" className="nav-link" onClick={closeSidebar}>
            <PlusSquare size={18} />
            <span>Yangi test yaratish</span>
          </NavLink>
          <NavLink to="/admin/results" className="nav-link" onClick={closeSidebar}>
            <BarChart3 size={18} />
            <span>Barcha natijalar</span>
          </NavLink>
          <NavLink to="/admin/certificates" className="nav-link" onClick={closeSidebar}>
            <Award size={18} />
            <span>Sertifikatlar</span>
          </NavLink>
          <NavLink to="/admin/security" className="nav-link" onClick={closeSidebar}>
            <ShieldAlert size={18} />
            <span>Xavfsizlik nazorati</span>
          </NavLink>
          <NavLink to="/admin/ai-chat" className="nav-link" onClick={closeSidebar}>
            <Sparkles size={18} />
            <span>AI Yordamchi</span>
          </NavLink>
          <NavLink to="/admin/handwriting" className="nav-link" onClick={closeSidebar}>
            <PenTool size={18} />
            <span>Qo'l yozma AI</span>
          </NavLink>
          <NavLink to="/admin/presentations" className="nav-link" onClick={closeSidebar}>
            <Presentation size={18} />
            <span>Taqdimot AI</span>
          </NavLink>
          <NavLink to="/admin/news" className="nav-link" onClick={closeSidebar}>
            <Newspaper size={18} />
            <span>Yangiliklar</span>
          </NavLink>
          <NavLink to="/admin/companion" className="nav-link" onClick={closeSidebar}>
            <Mic size={18} />
            <span>3D AI Suhbatdosh</span>
          </NavLink>
          <NavLink to="/admin/contact" className="nav-link" onClick={closeSidebar}>
            <MessageCircle size={18} />
            <span>Bog'lanish</span>
          </NavLink>

          {isSuperadmin && (
            <>
              <div className="sidebar-section-label">Superadmin</div>
              <NavLink to="/admin/users" className="nav-link" onClick={closeSidebar}>
                <Users size={18} />
                <span>Foydalanuvchilar</span>
              </NavLink>
            </>
          )}

          <div className="sidebar-section-label">O'tish</div>
          <Link to="/dashboard" className="nav-link" onClick={closeSidebar}>
            <GraduationCap size={18} />
            <span>O'quvchi ko'rinishi</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="user-mini-card">
            <div className="user-avatar" style={{ background: '#312e81', borderColor: '#6366f1' }}>
              {initials}
            </div>
            <div className="user-mini-info">
              <div className="user-mini-name">{user?.full_name}</div>
              <div className="user-mini-role">
                {isSuperadmin ? 'Superadmin' : 'Admin'} · @{user?.username}
              </div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Chiqish</span>
          </button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}
