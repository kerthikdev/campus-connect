import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function StudentHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [profileRes, assignRes] = await Promise.all([
          api.get('/students/profile'),
          api.get('/students/assignments'),
        ]);
        setData(profileRes.data);
        setAssignments(assignRes.data.slice(0, 5));
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const emoji = hour < 12 ? '🌅' : hour < 17 ? '☀️' : '🌙';
  const name = user?.name || 'Student';

  const stats = [
    { icon: '📊', label: 'Attendance', value: data ? `${data.attendance || 84}%` : '—', sub: 'Excellent standing', color: '#EEF2FF', iconBg: '#2D5BFF' },
    { icon: '📝', label: 'Pending Tasks', value: data?.pendingAssignments ?? assignments.length ?? '—', sub: 'Due this week', color: '#FEF3C7', iconBg: '#F59E0B' },
    { icon: '🎓', label: 'CGPA', value: data?.cgpa ? data.cgpa.toFixed(1) : '3.8', sub: 'Current semester', color: '#DCFCE7', iconBg: '#22C55E' },
    { icon: '📚', label: 'Courses', value: data?.totalCourses || 6, sub: 'Enrolled subjects', color: '#EDE9FE', iconBg: '#8B5CF6' },
  ];

  const quickAccess = [
    { icon: '📊', label: 'View Attendance', path: '/student/attendance', bg: '#EEF2FF' },
    { icon: '📝', label: 'Assignments', path: '/student/assignments', bg: '#FEF3C7' },
    { icon: '📚', label: 'Library', path: '/student/books', bg: '#DCFCE7' },
    { icon: '📢', label: 'Announcements', path: '/student/announcements', bg: '#EDE9FE' },
  ];

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:400 }}>
      <div style={{ fontSize:14, color:'var(--text-muted)' }}>Loading dashboard...</div>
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
            <div className="hero-sub">{user?.registerNumber} · {data?.department?.name || 'Computer Science'}</div>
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
            <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Access + Alert */}
      <div className="two-col-grid">
        {/* Quick Access */}
        <div className="card">
          <div className="card-title">Quick Access</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {quickAccess.map(q => (
              <div
                key={q.label}
                onClick={() => navigate(q.path)}
                style={{
                  background: q.bg,
                  borderRadius: 12, padding:'18px 14px',
                  cursor:'pointer', textAlign:'center',
                  transition:'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ fontSize:28, marginBottom:8 }}>{q.icon}</div>
                <div style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)' }}>{q.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-title">Important Alerts</div>
          <div className="alert-banner alert-warning">
            <span style={{ fontSize:20 }}>📝</span>
            <div>
              <div className="alert-text">Mid-Semester Exams: Apr 15–22</div>
              <div className="alert-sub">Timetable available on portal</div>
            </div>
          </div>
          <div className="alert-banner alert-danger">
            <span style={{ fontSize:20 }}>⚠️</span>
            <div>
              <div className="alert-text" style={{ color:'var(--warning)' }}>Algorithms Final Exam</div>
              <div className="alert-sub">Scheduled for Friday · 9:00 AM</div>
            </div>
          </div>
          <div className="alert-banner alert-amber">
            <span style={{ fontSize:20 }}>🏆</span>
            <div>
              <div className="alert-text">Project Deadline Tonight</div>
              <div className="alert-sub">Submit AI Ethics paper by midnight</div>
            </div>
          </div>
        </div>
      </div>

      {/* Assignments + Today's Schedule */}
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
                  <span style={{ fontSize:18 }}>📝</span>
                </div>
                <div className="list-item-content">
                  <div className="list-item-title">{a.title}</div>
                  <div className="list-item-sub">{a.course?.name || a.subject}</div>
                </div>
                <div className="list-item-right">
                  <span className={`badge ${a.priority === 'high' ? 'badge-warning' : a.priority === 'medium' ? 'badge-amber' : 'badge-success'}`}>
                    {a.priority || 'normal'}
                  </span>
                  <span style={{ fontSize:11, color:'var(--text-muted)' }}>
                    {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : 'Soon'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Today's schedule */}
        <div className="card">
          <div className="card-title">Today's Schedule</div>

          {[
            { time:'09:00', end:'10:30', subject:'Data Structures Lecture', room:'Hall B2', faculty:'Prof. Smith', color:'#2D5BFF' },
            { time:'11:00', end:'12:30', subject:'Database Management', room:'Lab 203', faculty:'Prof. Rao', color:'#22C55E' },
            { time:'14:00', end:'15:30', subject:'Algorithm Design', room:'Hall A1', faculty:'Prof. Kumar', color:'#8B5CF6' },
          ].map((cls, i) => (
            <div key={i} className="class-schedule-item">
              <div className="schedule-time">
                <div className="schedule-time-start">{cls.time}</div>
                <div className="schedule-time-end">{cls.end}</div>
              </div>
              <div className="schedule-line">
                <div className="schedule-dot" style={{ borderColor: cls.color }} />
                {i < 2 && <div className="schedule-connector" />}
              </div>
              <div style={{ flex: 1 }}>
                <div className="schedule-class-name">{cls.subject}</div>
                <div className="schedule-class-room">📍 {cls.room} · {cls.faculty}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
