import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function FacultyHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/faculty/profile'),
      api.get('/faculty/assignments'),
    ]).then(([p, a]) => {
      setProfile(p.data);
      setAssignments(a.data.slice(0, 5));
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const name = user?.name || 'Dr. Aris Thorne';
  const dept = profile?.department?.name || user?.department || 'Computer Science';

  const stats = [
    { icon:'👩‍🎓', label:'Total Students', value:profile?.totalStudents ?? 124, bg:'#EEF2FF', color:'#2D5BFF' },
    { icon:'📝', label:'Assignments', value:assignments.length, bg:'#FEF3C7', color:'#F59E0B' },
    { icon:'⏳', label:'Pending Review', value:assignments.filter(a=>a.pendingGrading).length || 3, bg:'#FEE2E2', color:'#DC2626' },
    { icon:'📊', label:'Avg. Attendance', value:'88%', bg:'#DCFCE7', color:'#22C55E' },
  ];

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400, color:'var(--text-muted)' }}>Loading...</div>;

  return (
    <div className="screen">
      {/* Hero */}
      <div className="hero-banner" style={{ background:'linear-gradient(135deg, #16A34A 0%, #22C55E 60%, #4ADE80 100%)' }}>
        <div className="hero-inner">
          <div>
            <div className="hero-greeting">Welcome back, Professor 👋</div>
            <div className="hero-name">{name.split(' ').slice(-1)[0]}</div>
            <div className="hero-sub">{dept} · Senior Professor</div>
          </div>
          <div className="hero-avatar" style={{ background:'rgba(255,255,255,0.2)' }}>
            {user?.avatar || name[0]}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop:`3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background:s.bg }}>
              <span style={{ fontSize:20 }}>{s.icon}</span>
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col-grid">
        {/* Today's schedule */}
        <div className="card">
          <div className="card-title">Today's Classes</div>
          {[
            { time:'09:00', end:'10:30', subject:'Data Structures', room:'Hall B2', students:42, color:'#22C55E' },
            { time:'11:00', end:'12:30', subject:'Algorithm Design', room:'Lab 302', students:38, color:'#2D5BFF' },
            { time:'14:00', end:'15:30', subject:'DBMS', room:'Hall A4', students:44, color:'#8B5CF6' },
          ].map((cls,i) => (
            <div key={i} className="class-schedule-item">
              <div className="schedule-time">
                <div className="schedule-time-start">{cls.time}</div>
                <div className="schedule-time-end">{cls.end}</div>
              </div>
              <div className="schedule-line">
                <div className="schedule-dot" style={{ borderColor:cls.color }} />
                {i < 2 && <div className="schedule-connector" />}
              </div>
              <div style={{ flex:1 }}>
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

        {/* Recent activity */}
        <div className="card">
          <div className="card-title">
            Recent Submissions
            <button className="card-action" onClick={() => navigate('/faculty/assignments')}>View all →</button>
          </div>
          {[
            { name:'Alex Johnson', course:'Data Structures', time:'2 min ago', submitted:true },
            { name:'Sarah Williams', course:'Algorithm Design', time:'1 hr ago', submitted:true },
            { name:'Michael Chen', course:'DBMS', time:'3 hrs ago', submitted:false },
          ].map((s, i) => (
            <div key={i} className="list-item">
              <div className="avatar avatar-md" style={{ background:'var(--primary-light)', color:'var(--primary)' }}>
                {s.name[0]}
              </div>
              <div className="list-item-content">
                <div className="list-item-title">{s.name}</div>
                <div className="list-item-sub">{s.course}</div>
              </div>
              <div className="list-item-right">
                <span className={`badge ${s.submitted ? 'badge-success' : 'badge-amber'}`}>
                  {s.submitted ? 'Submitted' : 'Pending'}
                </span>
                <span style={{ fontSize:11, color:'var(--text-muted)' }}>{s.time}</span>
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
            { icon:'📋', label:'Mark Attendance', path:'/faculty/attendance', bg:'#DCFCE7' },
            { icon:'📝', label:'New Assignment', path:'/faculty/assignments', bg:'#EEF2FF' },
            { icon:'📁', label:'Upload Materials', path:'/faculty/materials', bg:'#FEF3C7' },
            { icon:'📊', label:'View Reports', path:'/faculty', bg:'#EDE9FE' },
          ].map(q => (
            <div key={q.label} className="quick-action" onClick={() => navigate(q.path)}>
              <div className="quick-action-icon" style={{ background:q.bg }}>{q.icon}</div>
              <div className="quick-action-title">{q.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
