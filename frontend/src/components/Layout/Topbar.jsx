import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { showToast } from '../UI';

const PAGE_TITLES = {
  '/student': { title: 'Dashboard', sub: 'Welcome back!' },
  '/student/attendance': { title: 'My Attendance', sub: 'Track your class attendance' },
  '/student/assignments': { title: 'Assignments', sub: 'View and submit tasks' },
  '/student/announcements': { title: 'Announcements', sub: 'Campus notices & alerts' },
  '/student/books': { title: 'Library', sub: 'Digital book collection' },
  '/student/profile': { title: 'My Profile', sub: 'Account settings' },
  '/faculty': { title: 'Dashboard', sub: 'Teaching overview' },
  '/faculty/attendance': { title: 'Mark Attendance', sub: 'Record class attendance' },
  '/faculty/assignments': { title: 'Assignments', sub: 'Create and manage tasks' },
  '/faculty/materials': { title: 'Course Materials', sub: 'Upload & share resources' },
  '/faculty/profile': { title: 'My Profile', sub: 'Account settings' },
  '/admin': { title: 'Admin Dashboard', sub: 'Institutional overview' },
  '/admin/students': { title: 'Manage Students', sub: 'Add, assign, and manage students' },
  '/admin/faculty-manage': { title: 'Manage Faculty', sub: 'Add and manage faculty members' },
  '/admin/courses': { title: 'Courses', sub: 'Manage courses, enroll students, assign faculty' },
  '/admin/departments': { title: 'Departments', sub: 'Manage all departments' },
  '/admin/faculty-pulse': { title: 'Faculty Pulse', sub: 'Monitor faculty activity' },
  '/admin/attendance': { title: 'Attendance Overview', sub: 'Institution-wide report' },
  '/admin/reports': { title: 'Reports & Analytics', sub: 'Performance metrics' },
  '/admin/settings': { title: 'Settings', sub: 'Platform configuration' },
};

export default function Topbar({ onMenuToggle }) {
  const location = useLocation();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const pageInfo = PAGE_TITLES[location.pathname] || { title: 'Campus Connect', sub: '' };

  return (
    <header className="topbar">
      <div className="topbar-left">
        {/* Hamburger (mobile) */}
        <button
          className="topbar-icon-btn"
          onClick={onMenuToggle}
          style={{ display: 'none' }}
          id="mobile-menu-btn"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <div>
          <div className="topbar-title">{pageInfo.title}</div>
          {pageInfo.sub && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 1 }}>{pageInfo.sub}</div>}
        </div>
      </div>

      {/* Search */}
      <div className="topbar-search" style={{ margin: '0 24px', flex: 1, maxWidth: 320 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search anything..."
        />
      </div>

      <div className="topbar-right">
        {/* Notifications */}
        <button className="topbar-icon-btn" onClick={() => showToast('No new notifications')} title="Notifications">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <div className="topbar-notif-dot" />
        </button>

        {/* Help */}
        <button className="topbar-icon-btn" onClick={() => showToast('Need help? Contact admin@campus.edu')} title="Help">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </button>

        {/* User avatar */}
        <div
          className="topbar-avatar"
          title={user?.name}
          onClick={() => showToast(`Logged in as ${user?.name}`)}
        >
          {user?.avatar || '?'}
        </div>
      </div>
    </header>
  );
}
