import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Award,
  ShieldCheck,
  LogOut,
  Menu,
  X,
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

const ROLE_LABELS = {
  superadmin: 'Superadmin',
  admin: 'Admin',
  student: 'O\'quvchi'
};

export default function Layout({ children }) {
  const { user, logout, isManager } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <div className="mobile-topbar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <GraduationCap size={19} />
          </div>
          <span>Test Platforma</span>
        </div>
        <button className="icon-btn" onClick={() => setSidebarOpen((v) => !v)} aria-label="Menyu">
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon">
              <GraduationCap size={20} />
            </div>
            <span>Test Platforma</span>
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
          <div className="sidebar-section-label">O'quvchi paneli</div>
          <NavLink to="/dashboard" className="nav-link" onClick={closeSidebar}>
            <LayoutDashboard size={18} />
            <span>Bosh sahifa</span>
          </NavLink>
          <NavLink to="/tests" end className="nav-link" onClick={closeSidebar}>
            <FileText size={18} />
            <span>Testlar</span>
          </NavLink>
          <NavLink to="/closed-tests" className="nav-link" onClick={closeSidebar}>
            <FileEdit size={18} />
            <span>Yopiq testlar</span>
          </NavLink>
          <NavLink to="/my-results" className="nav-link" onClick={closeSidebar}>
            <Award size={18} />
            <span>Mening natijalarim</span>
          </NavLink>
          <NavLink to="/certificates" className="nav-link" onClick={closeSidebar}>
            <ShieldCheck size={18} />
            <span>Sertifikatlarim</span>
          </NavLink>
          <NavLink to="/ai-chat" className="nav-link" onClick={closeSidebar}>
            <Sparkles size={18} />
            <span>AI Yordamchi</span>
          </NavLink>
          <NavLink to="/handwriting" className="nav-link" onClick={closeSidebar}>
            <PenTool size={18} />
            <span>Qo'l yozma AI</span>
          </NavLink>
          <NavLink to="/presentations" className="nav-link" onClick={closeSidebar}>
            <Presentation size={18} />
            <span>Taqdimot AI</span>
          </NavLink>
          <NavLink to="/news" className="nav-link" onClick={closeSidebar}>
            <Newspaper size={18} />
            <span>Yangiliklar</span>
          </NavLink>
          <NavLink to="/companion" className="nav-link" onClick={closeSidebar}>
            <Mic size={18} />
            <span>3D AI Suhbatdosh</span>
          </NavLink>
          <NavLink to="/contact" className="nav-link" onClick={closeSidebar}>
            <MessageCircle size={18} />
            <span>Bog'lanish</span>
          </NavLink>

          {isManager && (
            <>
              <div className="sidebar-section-label">Boshqaruv</div>
              <Link to="/admin" className="nav-link" onClick={closeSidebar}>
                <ShieldCheck size={18} />
                <span>Admin panelga o'tish</span>
              </Link>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-mini-card">
            <div className="user-avatar">{initials}</div>
            <div className="user-mini-info">
              <div className="user-mini-name">{user?.full_name}</div>
              <div className="user-mini-role">
                {ROLE_LABELS[user?.role] || user?.role} · @{user?.username}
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
