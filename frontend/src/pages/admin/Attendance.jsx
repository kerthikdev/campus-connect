import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

function BarChart({ data, color = 'var(--primary)' }) {
  const max = Math.max(...(data || []).map(d => d.value || 0), 1);
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 140 }}>
      {(data || []).map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{d.value}</div>
          <div style={{
            flex: 1, width: '100%', borderRadius: '6px 6px 0 0',
            background: `linear-gradient(180deg, ${color}aa, ${color})`,
            height: `${(d.value / max) * 100}%`, minHeight: 8,
          }} />
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function AdminAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reminding, setReminding] = useState(null);

  useEffect(() => {
    api.get('/admin/attendance')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleRemind = async (student) => {
    setReminding(student._id);
    try {
      await api.post('/admin/send-reminder', {
        recipientId: student._id,
        recipientName: student.name,
        type: 'attendance',
      });
      showToast(`📬 Reminder sent to ${student.name}`);
    } catch {
      showToast(`❌ Failed to send reminder to ${student.name}`);
    } finally {
      setReminding(null);
    }
  };

  const depts = data?.departments || [];
  const atRisk = data?.atRiskStudents || [];
  const weekTrend = data?.weekTrend || [];
  const overallPct = data?.overallPct ?? 0;

  const summaryCards = [
    { icon: '📊', label: 'Overall Attendance', value: `${overallPct}%`, bg: '#EEF2FF', color: '#2D5BFF' },
    { icon: '✅', label: 'Departments Tracked', value: depts.length, bg: '#DCFCE7', color: '#22C55E' },
    { icon: '⚠️', label: 'At-Risk Students', value: atRisk.length, bg: '#FEE2E2', color: '#DC2626' },
    { icon: '❌', label: 'Critical Cases', value: atRisk.filter(s => (s.pct || 0) < 60).length, bg: '#FEF3C7', color: '#F59E0B' },
  ];

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>
      Loading attendance data...
    </div>
  );

  return (
    <div className="screen">
      {/* Summary */}
      <div className="stats-row">
        {summaryCards.map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}><span style={{ fontSize: 20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="left-heavy-grid">
        {/* Trend chart */}
        <div className="card">
          <div className="card-title">Weekly Attendance Trend</div>
          {weekTrend.length > 0 ? (
            <BarChart data={weekTrend} color="#2D5BFF" />
          ) : (
            <div className="empty-state" style={{ height: 140 }}>
              <div className="empty-state-icon">📊</div>
              <div className="empty-state-text">No trend data yet</div>
            </div>
          )}
        </div>

        {/* At-risk summary */}
        <div className="card">
          <div className="card-title">
            Urgent Warnings
            <span className="badge badge-warning">Action Required</span>
          </div>
          {atRisk.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <div className="empty-state-text">No at-risk students</div>
              <div className="empty-state-sub">All students meet attendance requirements</div>
            </div>
          ) : atRisk.slice(0, 3).map((s, i) => (
            <div key={s._id || i} className="list-item">
              <div className="avatar avatar-sm" style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}>{s.name?.[0] || '?'}</div>
              <div className="list-item-content">
                <div className="list-item-title">{s.name}</div>
                <div className="list-item-sub">{s.dept || s.major || 'General'} · {s.year || 'Student'}</div>
              </div>
              <div className="list-item-right">
                <span style={{ fontWeight: 700, color: 'var(--warning)', fontSize: 14 }}>{s.pct || s.attendancePct || '—'}%</span>
                <button
                  className="btn btn-sm"
                  style={{ background: 'var(--warning)', color: 'white' }}
                  disabled={reminding === s._id}
                  onClick={() => handleRemind(s)}
                >
                  {reminding === s._id ? '⏳...' : 'Remind'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Department table */}
      <div className="card">
        <div className="card-title">Department-wise Attendance</div>
        {depts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏛️</div>
            <div className="empty-state-text">No department data</div>
            <div className="empty-state-sub">Add departments from the Departments page</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Total Students</th>
                <th>Present Today</th>
                <th>Absent</th>
                <th>Percentage</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {depts.map((d, i) => {
                const pct = d.attendance ?? d.attendanceRate ?? 80;
                const total = d.totalStudents || d.students || 0;
                const present = Math.round(total * pct / 100);
                const icons = ['💻', '🔢', '💼', '⚛️', '🧪', '📖', '🏺', '🧠'];
                return (
                  <tr key={d._id || i}>
                    <td>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <span style={{ fontSize: 18 }}>{d.icon || icons[i % 8]}</span>
                        <div style={{ fontWeight: 600 }}>{d.name}</div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{total.toLocaleString()}</td>
                    <td style={{ fontWeight: 600, color: '#16A34A' }}>{present.toLocaleString()}</td>
                    <td style={{ color: '#DC2626' }}>{(total - present).toLocaleString()}</td>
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
