import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_CONFIG = {
  student: [
    { icon: '🏠', label: 'Home', path: '/student' },
    { icon: '📊', label: 'Attendance', path: '/student/attendance' },
    { icon: '📝', label: 'Assignments', path: '/student/assignments' },
    { icon: '📢', label: 'Announcements', path: '/student/announcements' },
    { icon: '📚', label: 'Library', path: '/student/books' },
    { icon: '👤', label: 'Profile', path: '/student/profile' },
  ],
  faculty: [
    { icon: '🏠', label: 'Dashboard', path: '/faculty' },
    { icon: '📋', label: 'Mark Attendance', path: '/faculty/attendance' },
    { icon: '📝', label: 'Assignments', path: '/faculty/assignments' },
    { icon: '📁', label: 'Materials', path: '/faculty/materials' },
    { icon: '👤', label: 'Profile', path: '/faculty/profile' },
  ],
  admin: [
    { icon: '🏠', label: 'Dashboard', path: '/admin' },
    { icon: '👩‍🎓', label: 'Manage Students', path: '/admin/students' },
    { icon: '👨‍🏫', label: 'Manage Faculty', path: '/admin/faculty-manage' },
    { icon: '📚', label: 'Courses', path: '/admin/courses' },
    { icon: '🏛️', label: 'Departments', path: '/admin/departments' },
    { icon: '📡', label: 'Faculty Pulse', path: '/admin/faculty-pulse' },
    { icon: '📊', label: 'Attendance', path: '/admin/attendance' },
    { icon: '📈', label: 'Reports', path: '/admin/reports' },
    { icon: '⚙️', label: 'Settings', path: '/admin/settings' },
  ],
};

const ROLE_COLORS = {
  student: { bg: '#EEF2FF', color: '#2D5BFF', label: 'Student' },
  faculty: { bg: '#DCFCE7', color: '#16A34A', label: 'Faculty' },
  admin: { bg: '#EDE9FE', color: '#6D28D9', label: 'Administrator' },
};

export default function Sidebar({ mobileOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const role = user?.role;
  const navItems = NAV_CONFIG[role] || [];
  const roleStyle = ROLE_COLORS[role] || ROLE_COLORS.student;

  const handleNav = (path) => {
    navigate(path);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
            zIndex: 99, backdropFilter: 'blur(2px)',
          }}
        />
      )}
      <div
        className={`sidebar${mobileOpen ? ' open' : ''}`}
        style={{ transform: mobileOpen ? 'translateX(0)' : undefined }}
      >
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <svg width="20" height="20" viewBox="0 0 36 36" fill="none">
              <path d="M10 24L18 10L26 24H10Z" fill="white" opacity="0.9"/>
              <circle cx="18" cy="27" r="4" fill="white"/>
            </svg>
          </div>
          <div>
            <div className="sidebar-logo-text">Campus Connect</div>
            <div className="sidebar-logo-sub">Academic Portal</div>
          </div>
        </div>

        {/* User card */}
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{user?.avatar || '?'}</div>
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div className="sidebar-user-name">{user?.name || 'User'}</div>
            <span style={{
              fontSize: 11, fontWeight: 600, padding: '2px 7px',
              borderRadius: 20, background: roleStyle.bg, color: roleStyle.color,
            }}>
              {roleStyle.label}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && item.path !== '/student' && item.path !== '/faculty' && item.path !== '/admin' && location.pathname.startsWith(item.path));
            const exactActive = location.pathname === item.path;
            const active = item.path.split('/').length === 2 ? exactActive : isActive;

            return (
              <div
                key={item.path}
                className={`sidebar-nav-item${active ? ' active' : ''}`}
                onClick={() => handleNav(item.path)}
              >
                <div className="sidebar-nav-icon">
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                </div>
                <span className="sidebar-nav-label">{item.label}</span>
              </div>
            );
          })}
        </nav>

        {/* Footer / Logout */}
        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={handleLogout}>
            <span style={{ fontSize: 18 }}>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
