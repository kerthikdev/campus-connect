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

  const overallPct = data?.overview?.percentage ?? 0;
  const subjects = data?.subjects || [];

  const getColor = pct => pct >= 85 ? 'success' : pct >= 75 ? 'amber' : 'warning';
  const getBg = pct => pct >= 85 ? '#DCFCE7' : pct >= 75 ? '#FEF3C7' : '#FEE2E2';
  const getTextColor = pct => pct >= 85 ? '#15803D' : pct >= 75 ? '#92400E' : '#DC2626';

  const summaryCards = [
    { label: 'Overall Attendance', value: `${overallPct}%`, bg: '#EEF2FF', icon: '📊', color: '#2D5BFF' },
    { label: 'Classes Attended', value: data?.overview?.attended ?? 0, bg: '#DCFCE7', icon: '✅', color: '#16A34A' },
    { label: 'Classes Missed', value: data?.overview?.absent ?? 0, bg: '#FEE2E2', icon: '❌', color: '#DC2626' },
    { label: 'Total Classes', value: data?.overview?.total ?? 0, bg: '#EDE9FE', icon: '📚', color: '#8B5CF6' },
  ];

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>Loading attendance...</div>;

  return (
    <div className="screen">
      {/* Stats */}
      <div className="stats-row">
        {summaryCards.map(c => (
          <div key={c.label} className="stat-card" style={{ borderTop: `3px solid ${c.color}` }}>
            <div className="stat-card-icon" style={{ background: c.bg }}>
              <span style={{ fontSize: 20 }}>{c.icon}</span>
            </div>
            <div className="stat-card-value">{c.value}</div>
            <div className="stat-card-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Policy alert */}
      {overallPct > 0 && overallPct < 75 && (
        <div className="alert-banner alert-danger" style={{ marginBottom: 20 }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <div className="alert-text" style={{ color: 'var(--warning)' }}>Below required 75% attendance threshold</div>
            <div className="alert-sub">Contact your academic advisor immediately</div>
          </div>
        </div>
      )}

      {/* Subject-wise table */}
      <div className="card">
        <div className="card-title">Subject-wise Attendance</div>
        {subjects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <div className="empty-state-text">No attendance data yet</div>
            <div className="empty-state-sub">Attendance will appear once faculty marks it</div>
          </div>
        ) : (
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
                <tr key={s._id || i}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    {s.code && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.code}</div>}
                  </td>
                  <td style={{ fontWeight: 600 }}>{s.attended ?? 0}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{s.total ?? 0}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: getTextColor(s.attendance ?? 0) }}>
                      {s.attendance ?? 0}%
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${getColor(s.attendance ?? 0)}`}>
                      {(s.attendance ?? 0) >= 85 ? 'Excellent' : (s.attendance ?? 0) >= 75 ? 'Good' : '⚠️ Low'}
                    </span>
                  </td>
                  <td style={{ width: '180px' }}>
                    <div className="progress-bar">
                      <div className={`progress-fill ${getColor(s.attendance ?? 0)}`} style={{ width: `${s.attendance ?? 0}%` }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Attendance Policy info card */}
      <div className="card">
        <div className="card-title">
          Attendance Policy
          <span className="badge badge-primary">75% Required</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
          {[
            { label: 'Excellent', min: 85, desc: 'Above 85% — Best standing', color: '#22C55E', bg: '#DCFCE7' },
            { label: 'Good', min: 75, desc: '75–84% — Meets requirement', color: '#F59E0B', bg: '#FEF3C7' },
            { label: 'Low', min: 0, desc: 'Below 75% — At risk', color: '#EF4444', bg: '#FEE2E2' },
          ].map(tier => (
            <div key={tier.label} style={{
              background: tier.bg, borderRadius: 12, padding: 16,
              border: `2px solid ${tier.color}22`,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: tier.color, marginBottom: 6 }}>{tier.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{tier.desc}</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: tier.color, marginTop: 8 }}>{tier.min}{tier.min > 0 ? '%+' : '%'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
