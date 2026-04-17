import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function FacultyHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/faculty/dashboard')
      .then(r => setDashboard(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const name = user?.name || dashboard?.faculty?.name || 'Professor';
  const dept = dashboard?.faculty?.dept || user?.dept || 'Computer Science';

  const stats = [
    { icon: '👩‍🎓', label: 'Total Students', value: dashboard?.totalStudents ?? '—', bg: '#EEF2FF', color: '#2D5BFF' },
    { icon: '📝', label: 'Assignments', value: dashboard?.courses ?? '—', bg: '#FEF3C7', color: '#F59E0B' },
    { icon: '⏳', label: 'Pending Review', value: dashboard?.pendingGrading ?? '—', bg: '#FEE2E2', color: '#DC2626' },
    { icon: '⚠️', label: 'Low Attendance', value: dashboard?.lowAttendance ?? '—', bg: '#DCFCE7', color: '#22C55E' },
  ];

  const schedule = dashboard?.schedule || [];
  const recentSubmissions = dashboard?.recentSubmissions || [];

  const scheduleColors = ['#2D5BFF', '#22C55E', '#8B5CF6', '#F59E0B'];

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>Loading...</div>;

  return (
    <div className="screen">
      {/* Hero */}
      <div className="hero-banner" style={{ background: 'linear-gradient(135deg, #16A34A 0%, #22C55E 60%, #4ADE80 100%)' }}>
        <div className="hero-inner">
          <div>
            <div className="hero-greeting">Welcome back, Professor 👋</div>
            <div className="hero-name">{name.split(' ').slice(-1)[0]}</div>
            <div className="hero-sub">{dept} · {dashboard?.faculty?.designation || 'Faculty'}</div>
          </div>
          <div className="hero-avatar" style={{ background: 'rgba(255,255,255,0.2)' }}>
            {user?.avatar || dashboard?.faculty?.avatar || name[0]}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col-grid">
        {/* Today's Schedule */}
        <div className="card">
          <div className="card-title">Today's Classes</div>
          {schedule.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <div className="empty-state-text">No classes today</div>
              <div className="empty-state-sub">Your schedule will appear here</div>
            </div>
          ) : schedule.map((cls, i) => (
            <div key={cls._id || i} className="class-schedule-item">
              <div className="schedule-time">
                <div className="schedule-time-start">{cls.time}</div>
                <div className="schedule-time-end">{cls.endTime}</div>
              </div>
              <div className="schedule-line">
                <div className="schedule-dot" style={{ borderColor: cls.color || scheduleColors[i % 4] }} />
                {i < schedule.length - 1 && <div className="schedule-connector" />}
              </div>
              <div style={{ flex: 1 }}>
                <div className="schedule-class-name">{cls.subject}</div>
                <div className="schedule-class-room">📍 {cls.room} · {cls.students} students</div>
              </div>
              <button
                className="btn btn-success btn-sm"
                onClick={() => navigate('/faculty/attendance')}
              >
                Mark Attendance
              </button>
            </div>
          ))}
        </div>

        {/* Recent Submissions */}
        <div className="card">
          <div className="card-title">
            Recent Submissions
            <button className="card-action" onClick={() => navigate('/faculty/assignments')}>View all →</button>
          </div>
          {recentSubmissions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-text">No recent submissions</div>
              <div className="empty-state-sub">Student submissions will appear here</div>
            </div>
          ) : recentSubmissions.map((s, i) => (
            <div key={s._id || i} className="list-item">
              <div className="avatar avatar-md" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                {s.studentAvatar || s.studentName?.[0] || '?'}
              </div>
              <div className="list-item-content">
                <div className="list-item-title">{s.studentName}</div>
                <div className="list-item-sub">{s.course || s.assignmentTitle}</div>
              </div>
              <div className="list-item-right">
                <span className={`badge ${s.status === 'graded' ? 'badge-success' : 'badge-amber'}`}>
                  {s.status === 'graded' ? 'Graded' : 'Submitted'}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {s.submittedAt ? new Date(s.submittedAt).toLocaleDateString() : '—'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card">
        <div className="card-title">Quick Actions</div>
        <div className="quick-actions">
          {[
            { icon: '📋', label: 'Mark Attendance', path: '/faculty/attendance', bg: '#DCFCE7' },
            { icon: '📝', label: 'New Assignment', path: '/faculty/assignments', bg: '#EEF2FF' },
            { icon: '📁', label: 'Upload Materials', path: '/faculty/materials', bg: '#FEF3C7' },
            { icon: '👤', label: 'My Profile', path: '/faculty/profile', bg: '#EDE9FE' },
          ].map(q => (
            <div key={q.label} className="quick-action" onClick={() => navigate(q.path)}>
              <div className="quick-action-icon" style={{ background: q.bg }}>{q.icon}</div>
              <div className="quick-action-title">{q.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
