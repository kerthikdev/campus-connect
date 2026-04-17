import { useState, useEffect } from 'react';
import { showToast } from '../../components/UI';
import api from '../../api/axios';

function BarChart({ data, color = 'var(--primary)' }) {
  const max = Math.max(...(data || []).map(d => d.value || 0), 1);
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 120 }}>
      {(data || []).map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{d.value}</div>
          <div style={{
            flex: 1, width: '100%', borderRadius: '6px 6px 0 0',
            background: `linear-gradient(180deg, ${color}aa, ${color})`,
            height: `${(d.value / max) * 100}%`, minHeight: 6,
          }} />
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function AdminReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(null);

  useEffect(() => {
    api.get('/admin/reports')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async (title) => {
    setExporting(title);
    await new Promise(r => setTimeout(r, 1200));
    showToast(`📥 Downloading "${title}"...`);
    setExporting(null);
  };

  const reports = [
    { title: 'Annual Attendance Report', desc: 'Complete attendance summary for current year', icon: '📊', ready: true },
    { title: 'Faculty Performance Report', desc: 'Teaching effectiveness metrics', icon: '👨‍🏫', ready: true },
    { title: 'Student Progress Report', desc: 'Academic performance analysis', icon: '🎓', ready: true },
    { title: 'Department Analysis', desc: 'Cross-department comparative study', icon: '🏛️', ready: false },
  ];

  const statCards = [
    { icon: '📈', label: 'Total Students', value: data?.totalStudents != null ? data.totalStudents.toLocaleString() : '—', change: 'Enrolled', bg: '#EEF2FF', color: '#2D5BFF' },
    { icon: '🔄', label: 'Retention Rate', value: data?.retentionRate != null ? `${data.retentionRate}%` : '—', change: '↑ Target 95%', bg: '#DCFCE7', color: '#22C55E' },
    { icon: '📉', label: 'Dropout Risk', value: data?.dropoutRisk != null ? `${data.dropoutRisk}%` : '—', change: '↓ Needs attention', bg: '#FEE2E2', color: '#DC2626' },
    { icon: '🏆', label: 'Weekly Avg Attendance', value: data?.weeklyAvgAttendance != null ? `${data.weeklyAvgAttendance}%` : '—', change: '↑ This month', bg: '#FEF3C7', color: '#F59E0B' },
  ];

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>
      Loading reports...
    </div>
  );

  return (
    <div className="screen">
      {/* Key metrics */}
      <div className="stats-row">
        {statCards.map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}><span style={{ fontSize: 20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s.change}</div>
          </div>
        ))}
      </div>

      <div className="two-col-grid">
        {/* Enrollment chart */}
        <div className="card">
          <div className="card-title">Enrollment Growth (2025)</div>
          {data?.enrollmentGrowth?.length > 0 ? (
            <BarChart data={data.enrollmentGrowth} color="#2D5BFF" />
          ) : (
            <div className="empty-state" style={{ height: 120 }}>
              <div className="empty-state-icon">📈</div>
              <div className="empty-state-text">No enrollment data</div>
            </div>
          )}
        </div>

        {/* Performance chart */}
        <div className="card">
          <div className="card-title">Dept Performance (%)</div>
          {data?.performanceData?.length > 0 ? (
            <BarChart data={data.performanceData} color="#22C55E" />
          ) : (
            <div className="empty-state" style={{ height: 120 }}>
              <div className="empty-state-icon">📊</div>
              <div className="empty-state-text">No performance data</div>
            </div>
          )}
        </div>
      </div>

      {/* Reports */}
      <div className="card">
        <div className="card-title">Downloadable Reports</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {reports.map((r, i) => (
            <div key={i} className="list-item" style={{ padding: '16px', background: 'var(--bg)', borderRadius: 14, border: '1px solid var(--border-light)' }}>
              <div style={{
                width: 46, height: 46, background: 'var(--primary-light)',
                borderRadius: 12, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 22, flexShrink: 0,
              }}>
                {r.icon}
              </div>
              <div className="list-item-content">
                <div className="list-item-title">{r.title}</div>
                <div className="list-item-sub">{r.desc}</div>
              </div>
              <div>
                {r.ready ? (
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={exporting === r.title}
                    onClick={() => handleExport(r.title)}
                  >
                    {exporting === r.title ? '⏳...' : 'Export PDF'}
                  </button>
                ) : (
                  <span className="badge badge-amber">Processing</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
