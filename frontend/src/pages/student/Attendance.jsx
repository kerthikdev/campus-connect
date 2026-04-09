import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function StudentAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/attendance')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const overallPct = data?.overview?.percentage ?? 84;
  const subjects = data?.subjects || [
    { name: 'Database Management', attended: 21, total: 24, percentage: 88 },
    { name: 'Data Structures & Algorithms', attended: 19, total: 25, percentage: 76 },
    { name: 'Operating Systems', attended: 22, total: 24, percentage: 92 },
    { name: 'Computer Networks', attended: 17, total: 22, percentage: 77 },
    { name: 'Algorithm Design', attended: 20, total: 22, percentage: 91 },
    { name: 'Discrete Mathematics', attended: 16, total: 22, percentage: 73 },
  ];

  const getColor = pct => pct >= 85 ? 'success' : pct >= 75 ? 'amber' : 'warning';
  const getBg = pct => pct >= 85 ? '#DCFCE7' : pct >= 75 ? '#FEF3C7' : '#FEE2E2';
  const getTextColor = pct => pct >= 85 ? '#15803D' : pct >= 75 ? '#92400E' : '#DC2626';

  const summaryCards = [
    { label: 'Overall Attendance', value: `${overallPct}%`, bg:'#EEF2FF', icon:'📊', color:'#2D5BFF' },
    { label: 'Classes Attended', value: data?.overview?.attended ?? 115, bg:'#DCFCE7', icon:'✅', color:'#16A34A' },
    { label: 'Classes Missed', value: data?.overview?.absent ?? 22, bg:'#FEE2E2', icon:'❌', color:'#DC2626' },
    { label: 'Total Classes', value: data?.overview?.total ?? 137, bg:'#EDE9FE', icon:'📚', color:'#8B5CF6' },
  ];

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400, color:'var(--text-muted)' }}>Loading attendance...</div>;

  return (
    <div className="screen">
      {/* Stats */}
      <div className="stats-row">
        {summaryCards.map(c => (
          <div key={c.label} className="stat-card" style={{ borderTop:`3px solid ${c.color}` }}>
            <div className="stat-card-icon" style={{ background: c.bg }}>
              <span style={{ fontSize:20 }}>{c.icon}</span>
            </div>
            <div className="stat-card-value">{c.value}</div>
            <div className="stat-card-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Policy alert */}
      {overallPct < 75 && (
        <div className="alert-banner alert-danger" style={{ marginBottom:20 }}>
          <span style={{ fontSize:20 }}>⚠️</span>
          <div>
            <div className="alert-text" style={{ color:'var(--warning)' }}>Below required 75% attendance threshold</div>
            <div className="alert-sub">Contact your academic advisor immediately</div>
          </div>
        </div>
      )}

      <div className="two-col-grid">
        {/* Subject-wise table */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-title">Subject-wise Attendance</div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Attended</th>
                <th>Total</th>
                <th>Percentage</th>
                <th>Status</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ fontWeight:600 }}>{s.name}</div>
                  </td>
                  <td style={{ fontWeight:600 }}>{s.attended}</td>
                  <td style={{ color:'var(--text-muted)' }}>{s.total}</td>
                  <td>
                    <span style={{ fontWeight:700, color: getTextColor(s.percentage) }}>
                      {s.percentage}%
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${getColor(s.percentage)}`}>
                      {s.percentage >= 85 ? 'Excellent' : s.percentage >= 75 ? 'Good' : '⚠️ Low'}
                    </span>
                  </td>
                  <td style={{ width:'180px' }}>
                    <div className="progress-bar">
                      <div className={`progress-fill ${getColor(s.percentage)}`} style={{ width:`${s.percentage}%` }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly records */}
      <div className="card">
        <div className="card-title">
          Attendance Policy
          <span className="badge badge-primary">75% Required</span>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
          {[
            { month: 'January 2026', pct: 88, attended: 22, total: 25 },
            { month: 'February 2026', pct: 80, attended: 20, total: 25 },
            { month: 'March 2026', pct: 84, attended: 21, total: 25 },
          ].map(m => (
            <div key={m.month} style={{
              background:'var(--bg)', borderRadius:12, padding:16,
              border:`2px solid ${m.pct >= 85 ? '#22C55E' : m.pct >= 75 ? '#F59E0B' : '#EF4444'}22`,
            }}>
              <div style={{ fontSize:13, fontWeight:700, color:'var(--text-primary)', marginBottom:8 }}>{m.month}</div>
              <div style={{ fontSize:28, fontWeight:900, color: getTextColor(m.pct), marginBottom:4 }}>{m.pct}%</div>
              <div style={{ fontSize:12, color:'var(--text-muted)' }}>{m.attended}/{m.total} classes</div>
              <div className="progress-bar" style={{ marginTop:10 }}>
                <div className={`progress-fill ${getColor(m.pct)}`} style={{ width:`${m.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
