import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

function BarChart({ data, color = 'var(--primary)' }) {
  const max = Math.max(...data.map(d => d.value || d), 1);
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', height: 120 }}>
      {data.map((d, i) => {
        const val = typeof d === 'object' ? d.value : d;
        const lbl = typeof d === 'object' ? d.label : i;
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{val}%</div>
            <div style={{
              flex: 1, width: '100%', borderRadius: '6px 6px 0 0',
              background: `linear-gradient(180deg, ${color}aa, ${color})`,
              height: `${(val / max) * 100}%`, minHeight: 8,
              transition: 'height 0.8s cubic-bezier(0.4,0,0.2,1)',
            }} />
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{lbl}</div>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const name = user?.name || stats?.admin?.name || 'Administrator';

  const statCards = [
    { icon: '👩‍🎓', label: 'Total Students', value: stats?.totalStudents ?? '—', change: '+5.3%', up: true, bg: '#EEF2FF', color: '#2D5BFF' },
    { icon: '👨‍🏫', label: 'Total Faculty', value: stats?.totalFaculty ?? '—', change: '+2.1%', up: true, bg: '#DCFCE7', color: '#16A34A' },
    { icon: '📊', label: 'Overall Attendance', value: stats?.overallAttendance != null ? `${stats.overallAttendance}%` : '—', change: '+1.5%', up: true, bg: '#FEF3C7', color: '#F59E0B' },
    { icon: '🏛️', label: 'Departments', value: stats?.departments ?? '—', change: '', up: true, bg: '#EDE9FE', color: '#8B5CF6' },
  ];

  const alertCards = [
    { value: stats?.atRiskStudents ?? '—', label: 'At-Risk Students', sub: 'Below 75% attendance', color: 'var(--warning)', bg: 'var(--warning-light)' },
    { value: stats?.pendingSubmissions ?? '—', label: 'Pending Submissions', sub: 'Awaiting review', color: 'var(--amber)', bg: 'var(--amber-light)' },
  ];

  const attendanceTrend = stats?.attendanceTrend || [
    { label: 'Mon', value: 85 }, { label: 'Tue', value: 92 }, { label: 'Wed', value: 78 },
    { label: 'Thu', value: 88 }, { label: 'Fri', value: 95 }, { label: 'Sat', value: 82 }, { label: 'Sun', value: 90 },
  ];

  const topDepts = stats?.topDepartments || [];

  const quickActions = [
    { icon: '👩‍🎓', label: 'Manage Students', sub: 'Add, edit & assign', bg: '#EEF2FF', color: '#2D5BFF', path: '/admin/students' },
    { icon: '👨‍🏫', label: 'Manage Faculty', sub: 'Add & assign teachers', bg: '#DCFCE7', color: '#22C55E', path: '/admin/faculty-manage' },
    { icon: '📈', label: 'View Reports', sub: 'Analytics & data', bg: '#FEF3C7', color: '#F59E0B', path: '/admin/reports' },
    { icon: '🏛️', label: 'Departments', sub: 'Manage departments', bg: '#EDE9FE', color: '#8B5CF6', path: '/admin/departments' },
  ];

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>Loading dashboard...</div>;

  return (
    <div className="screen">
      {/* Hero */}
      <div className="hero-banner" style={{ background: 'linear-gradient(135deg, #6D28D9 0%, #8B5CF6 60%, #A78BFA 100%)' }}>
        <div className="hero-inner">
          <div>
            <div className="hero-greeting">Administrator 🛡️</div>
            <div className="hero-name">{name}</div>
            <div className="hero-sub">{stats?.admin?.designation || 'Dean of Academic Affairs'} · Manage your institution</div>
          </div>
          <div className="hero-avatar" style={{ background: 'rgba(255,255,255,0.2)' }}>
            {user?.avatar || name[0]}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {statCards.map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            {s.change && (
              <div className={`stat-card-change ${s.up ? 'up' : 'down'}`}>
                {s.up ? '↑' : '↓'} {s.change}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Alert cards */}
      <div className="two-col-grid">
        {alertCards.map(a => (
          <div key={a.label} style={{
            background: a.bg, borderRadius: 16, padding: '20px 24px',
            border: `1px solid ${a.color}22`,
          }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: a.color, letterSpacing: '-0.03em' }}>{a.value}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>{a.label}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{a.sub}</div>
          </div>
        ))}
      </div>

      <div className="left-heavy-grid">
        {/* Attendance chart */}
        <div className="card">
          <div className="card-title">
            Attendance Trends (Last 7 days)
            <span className="badge badge-success">Live</span>
          </div>
          <BarChart data={attendanceTrend} color="#2D5BFF" />
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-title">Quick Actions</div>
          {quickActions.map((q, i) => (
            <div
              key={i}
              onClick={() => navigate(q.path)}
              style={{
                display: 'flex', gap: 12, alignItems: 'center',
                padding: '12px 14px', borderRadius: 12,
                background: q.bg, cursor: 'pointer', transition: 'all 0.15s',
                marginBottom: 10,
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
            >
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                {q.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{q.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{q.sub}</div>
              </div>
              <div style={{ marginLeft: 'auto', color: q.color, fontSize: 18 }}>→</div>
            </div>
          ))}
        </div>
      </div>

      {/* Department table */}
      <div className="card">
        <div className="card-title">
          Top Departments
          <button className="card-action" onClick={() => navigate('/admin/departments')}>View all →</button>
        </div>
        {topDepts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏛️</div>
            <div className="empty-state-text">No departments found</div>
            <div className="empty-state-sub">Add departments from the Departments page</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Dean</th>
                <th>Students</th>
                <th>Faculty</th>
                <th>Attendance</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {topDepts.map((d, i) => {
                const colors = ['#2D5BFF', '#22C55E', '#8B5CF6', '#F59E0B'];
                const col = d.color || colors[i % 4];
                const pct = d.attendance ?? d.attendanceRate ?? 80;
                return (
                  <tr key={d._id || i}>
                    <td>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: col }} />
                        <div style={{ fontWeight: 600 }}>{d.name}</div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{d.dean || '—'}</td>
                    <td style={{ fontWeight: 600 }}>{d.totalStudents?.toLocaleString() || d.students || '—'}</td>
                    <td style={{ fontWeight: 600 }}>{d.totalFaculty || d.faculty || '—'}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: pct >= 85 ? '#16A34A' : pct >= 75 ? '#D97706' : '#DC2626' }}>
                        {pct}%
                      </span>
                    </td>
                    <td style={{ width: 160 }}>
                      <div className="progress-bar">
                        <div className={`progress-fill ${pct >= 85 ? 'success' : pct >= 75 ? 'amber' : 'warning'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
