import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function StudentHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [dashRes, annRes] = await Promise.all([
          api.get('/students/dashboard'),
          api.get('/students/announcements'),
        ]);
        setDashboard(dashRes.data);
        setAnnouncements(annRes.data.slice(0, 3));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const emoji = hour < 12 ? '🌅' : hour < 17 ? '☀️' : '🌙';
  const name = user?.name || 'Student';

  const overallAttendance = dashboard?.overallAttendance;
  const subjects = dashboard?.subjects || [];
  const assignments = (dashboard?.assignments || []).filter(a => a.status === 'pending').slice(0, 5);
  const pendingCount = assignments.length;

  const stats = [
    { icon: '📊', label: 'Attendance', value: overallAttendance != null ? `${overallAttendance}%` : '—', sub: 'Overall this semester', color: '#EEF2FF', iconBg: '#2D5BFF' },
    { icon: '📝', label: 'Pending Tasks', value: pendingCount ?? '—', sub: 'Due this week', color: '#FEF3C7', iconBg: '#F59E0B' },
    { icon: '🎓', label: 'CGPA', value: dashboard?.student?.gpa ? Number(dashboard.student.gpa).toFixed(1) : (user?.gpa || '—'), sub: 'Current semester', color: '#DCFCE7', iconBg: '#22C55E' },
    { icon: '📚', label: 'Courses', value: subjects.length || '—', sub: 'Enrolled subjects', color: '#EDE9FE', iconBg: '#8B5CF6' },
  ];

  const quickAccess = [
    { icon: '📊', label: 'View Attendance', path: '/student/attendance', bg: '#EEF2FF' },
    { icon: '📝', label: 'Assignments', path: '/student/assignments', bg: '#FEF3C7' },
    { icon: '📚', label: 'Library', path: '/student/books', bg: '#DCFCE7' },
    { icon: '📢', label: 'Announcements', path: '/student/announcements', bg: '#EDE9FE' },
  ];

  const alertTypeMap = {
    exam:     { bg: '#FEE2E2', color: '#DC2626', icon: '📝' },
    event:    { bg: '#EDE9FE', color: '#6D28D9', icon: '🎉' },
    academic: { bg: '#DBEAFE', color: '#1D4ED8', icon: '📚' },
    general:  { bg: '#FEF3C7', color: '#D97706', icon: '📢' },
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>Loading dashboard...</div>
    </div>
  );

  return (
    <div className="screen">
      {/* Hero banner */}
      <div className="hero-banner" style={{ background: 'linear-gradient(135deg, #2D5BFF 0%, #4F75FF 60%, #6B93FF 100%)' }}>
        <div className="hero-inner">
          <div>
            <div className="hero-greeting">{greeting} {emoji}</div>
            <div className="hero-name">{name.split(' ')[0]}!</div>
            <div className="hero-sub">
              {user?.rollNo || dashboard?.student?.rollNo || '—'} · {dashboard?.student?.dept || user?.dept || 'Campus Connect'}
            </div>
          </div>
          <div className="hero-avatar" style={{ background: 'rgba(255,255,255,0.2)' }}>
            {user?.avatar || name[0]}
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="stats-row">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.iconBg}` }}>
            <div className="stat-card-icon" style={{ background: s.color }}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Access + Alerts */}
      <div className="two-col-grid">
        {/* Quick Access */}
        <div className="card">
          <div className="card-title">Quick Access</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {quickAccess.map(q => (
              <div
                key={q.label}
                onClick={() => navigate(q.path)}
                style={{
                  background: q.bg, borderRadius: 12, padding: '18px 14px',
                  cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ fontSize: 28, marginBottom: 8 }}>{q.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{q.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements / Alerts */}
        <div className="card">
          <div className="card-title">
            Important Alerts
            <button className="card-action" onClick={() => navigate('/student/announcements')}>View all →</button>
          </div>
          {announcements.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-text">No announcements</div>
              <div className="empty-state-sub">Check back later</div>
            </div>
          ) : announcements.map((a, i) => {
            const cat = alertTypeMap[a.category?.toLowerCase()] || alertTypeMap.general;
            return (
              <div key={a._id || i} className="alert-banner" style={{ background: cat.bg, marginBottom: 10, borderRadius: 10, padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}
                onClick={() => navigate('/student/announcements')}>
                <span style={{ fontSize: 20 }}>{cat.icon}</span>
                <div>
                  <div className="alert-text" style={{ color: cat.color }}>{a.title}</div>
                  <div className="alert-sub">{a.message?.slice(0, 60)}{a.message?.length > 60 ? '...' : ''}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Deadlines + Today's Subjects */}
      <div className="left-heavy-grid">
        {/* Upcoming Deadlines */}
        <div className="card">
          <div className="card-title">
            Upcoming Deadlines
            <button className="card-action" onClick={() => navigate('/student/assignments')}>See all →</button>
          </div>
          {assignments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <div className="empty-state-text">All caught up!</div>
              <div className="empty-state-sub">No pending assignments</div>
            </div>
          ) : (
            assignments.map((a, i) => (
              <div key={a._id || i} className="list-item">
                <div className="list-item-icon" style={{ background: 'var(--primary-light)' }}>
                  <span style={{ fontSize: 18 }}>📝</span>
                </div>
                <div className="list-item-content">
                  <div className="list-item-title">{a.title}</div>
                  <div className="list-item-sub">{a.subject} · {a.subjectCode}</div>
                </div>
                <div className="list-item-right">
                  <span className={`badge ${a.priority === 'urgent' || a.priority === 'high' ? 'badge-warning' : 'badge-amber'}`}>
                    {a.priority || 'medium'}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {a.daysLeft != null ? (a.daysLeft === 0 ? 'Due today' : `${a.daysLeft}d left`) : a.deadline || 'Soon'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Enrolled Subjects */}
        <div className="card">
          <div className="card-title">My Subjects</div>
          {subjects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📚</div>
              <div className="empty-state-text">No subjects enrolled</div>
              <div className="empty-state-sub">Contact your admin</div>
            </div>
          ) : (
            subjects.slice(0, 4).map((s, i) => {
              const colors = ['#2D5BFF', '#22C55E', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4'];
              const col = s.color || colors[i % colors.length];
              return (
                <div key={s._id || i} className="class-schedule-item">
                  <div className="schedule-line">
                    <div className="schedule-dot" style={{ borderColor: col }} />
                    {i < subjects.length - 1 && <div className="schedule-connector" />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="schedule-class-name">{s.name}</div>
                    <div className="schedule-class-room">
                      {s.code} · Attendance: <span style={{ fontWeight: 700, color: s.attendance >= 75 ? '#16A34A' : '#DC2626' }}>{s.attendance}%</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
